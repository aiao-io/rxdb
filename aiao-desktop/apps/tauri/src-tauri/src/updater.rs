use serde::Serialize;
use sha2::{Digest, Sha256};
use std::io::{self, Write};
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::Duration;
use tauri::{AppHandle, Manager, Url, WebviewWindow};
use tauri_plugin_updater::{Config, Update, UpdaterExt};
use tempfile::NamedTempFile;

const CHECK_TIMEOUT: Duration = Duration::from_secs(15);
const DOWNLOAD_TIMEOUT: Duration = Duration::from_secs(300);
const INSTALLER_EXTENSION: &str = if cfg!(target_os = "macos") {
    "dmg"
} else {
    "exe"
};

#[derive(Default)]
pub(crate) struct UpdateOffers(Mutex<(u32, Option<Update>)>);

impl UpdateOffers {
    fn begin(&self) -> u32 {
        let mut current = self.0.lock().unwrap();
        *current = (current.0.wrapping_add(1), None);
        current.0
    }

    fn record(&self, id: u32, offer: Update) -> Result<(), String> {
        let mut current = self.0.lock().unwrap();
        if current.0 != id {
            return Err("This update check has been superseded. Check for updates again.".into());
        }
        current.1 = Some(offer);
        Ok(())
    }

    fn get(&self, id: u32) -> Result<Update, String> {
        let current = self.0.lock().unwrap();
        current
            .1
            .as_ref()
            .filter(|_| id == current.0)
            .cloned()
            .ok_or_else(|| "This update is no longer selected. Check for updates again.".into())
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct UpdateCheck {
    current_version: String,
    source: Option<String>,
    status: UpdateStatus,
}

#[derive(Serialize)]
#[serde(tag = "state", rename_all = "kebab-case")]
enum UpdateStatus {
    Unconfigured,
    UpToDate,
    Failed {
        reason: String,
    },
    Available {
        id: u32,
        version: String,
        installer: String,
    },
}

#[derive(Serialize)]
pub(crate) struct SavedInstaller {
    path: PathBuf,
    sha256: String,
}

fn secure_url(url: &Url) -> bool {
    url.scheme() == "https"
        && url.host_str().is_some()
        && url.username().is_empty()
        && url.password().is_none()
        && url.fragment().is_none()
}

fn release_source(config: Config) -> Result<Url, String> {
    let [source] = config.endpoints.as_slice() else {
        return Err("The installation must include one update source.".into());
    };
    if !secure_url(source)
        || config.pubkey.is_empty()
        || !config.require_signed_version
        || config.allow_downgrades
        || config.dangerous_accept_invalid_certs
        || config.dangerous_accept_invalid_hostnames
        || config.dangerous_insecure_transport_protocol
    {
        return Err("The installation has an invalid update configuration.".into());
    }
    Ok(source.clone())
}

async fn check_release(app: &AppHandle, id: u32) -> Result<UpdateStatus, String> {
    let updater = app
        .updater_builder()
        .timeout(CHECK_TIMEOUT)
        .configure_client(|client| client.https_only(true))
        .build()
        .map_err(|error| error.to_string())?;
    let Some(mut offer) = updater.check().await.map_err(|error| error.to_string())? else {
        return Ok(UpdateStatus::UpToDate);
    };
    if !secure_url(&offer.download_url) || !has_extension(Path::new(offer.download_url.path())) {
        return Err(
            "The update source returned an invalid installer URL for this platform.".into(),
        );
    }
    offer.timeout = Some(DOWNLOAD_TIMEOUT);
    let status = UpdateStatus::Available {
        id,
        version: offer.version.clone(),
        installer: offer.download_url.to_string(),
    };
    app.state::<UpdateOffers>().record(id, offer)?;
    Ok(status)
}

#[tauri::command]
pub(crate) async fn desktop_check_update(app: AppHandle) -> UpdateCheck {
    let mut check = UpdateCheck {
        current_version: app.package_info().version.to_string(),
        source: None,
        status: UpdateStatus::Unconfigured,
    };
    let Some(config) = app.config().plugins.0.get("updater") else {
        return check;
    };
    let id = app.state::<UpdateOffers>().begin();
    check.status = match serde_json::from_value(config.clone())
        .map_err(|error| error.to_string())
        .and_then(release_source)
    {
        Ok(source) => {
            check.source = Some(source.to_string());
            check_release(&app, id)
                .await
                .unwrap_or_else(|reason| UpdateStatus::Failed { reason })
        }
        Err(reason) => UpdateStatus::Failed { reason },
    };
    check
}

#[cfg(any(target_os = "macos", windows))]
async fn select_destination(
    window: &WebviewWindow,
    version: &str,
) -> Result<Option<PathBuf>, String> {
    Ok(rfd::AsyncFileDialog::new()
        .set_parent(window)
        .set_file_name(format!(
            "Aiao-Desktop-{version}-{}.{}",
            std::env::consts::ARCH,
            INSTALLER_EXTENSION
        ))
        .add_filter("Aiao Desktop Installer", &[INSTALLER_EXTENSION])
        .save_file()
        .await
        .map(|file| file.path().to_path_buf()))
}

#[cfg(not(any(target_os = "macos", windows)))]
async fn select_destination(_: &WebviewWindow, _: &str) -> Result<Option<PathBuf>, String> {
    Err("Native installers are available for macOS and Windows.".into())
}

fn has_extension(path: &Path) -> bool {
    path.extension()
        .is_some_and(|extension| extension.eq_ignore_ascii_case(INSTALLER_EXTENSION))
}

fn destination(path: &Path, app_data: &Path) -> io::Result<PathBuf> {
    let invalid = || {
        io::Error::new(
            io::ErrorKind::InvalidInput,
            "Choose an installer file outside the app data folder",
        )
    };
    let name = path
        .file_name()
        .filter(|_| has_extension(path))
        .ok_or_else(invalid)?;
    let parent = path.parent().ok_or_else(invalid)?.canonicalize()?;
    if parent.starts_with(app_data) {
        return Err(invalid());
    }
    Ok(parent.join(name))
}

fn write_installer(path: PathBuf, bytes: &[u8]) -> io::Result<SavedInstaller> {
    let mut file = NamedTempFile::new_in(path.parent().expect("validated installer destination"))?;
    file.write_all(bytes)?;
    file.as_file().sync_all()?;
    file.persist_noclobber(&path).map_err(|error| error.error)?;
    Ok(SavedInstaller {
        path,
        sha256: format!("{:x}", Sha256::digest(bytes)),
    })
}

#[tauri::command]
pub(crate) async fn desktop_save_update(
    id: u32,
    window: WebviewWindow,
) -> Result<Option<SavedInstaller>, String> {
    let app = window.app_handle();
    let offer = app.state::<UpdateOffers>().get(id)?;
    let Some(selected) = select_destination(&window, &offer.version).await? else {
        return Ok(None);
    };
    let path = crate::workspace_io(app.clone(), move |workspace, _| {
        destination(
            &selected,
            workspace.root.parent().expect("app data directory"),
        )
    })
    .await?;
    let bytes = offer
        .download(|_, _| {}, || {})
        .await
        .map_err(|error| error.to_string())?;
    app.state::<UpdateOffers>().get(id)?;
    tauri::async_runtime::spawn_blocking(move || {
        write_installer(path, &bytes)
            .map(Some)
            .map_err(|error| error.to_string())
    })
    .await
    .map_err(|error| error.to_string())?
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn requires_a_single_secure_source_that_binds_the_signed_version() {
        let mut config = Config {
            endpoints: vec![Url::parse("https://example.test/desktop/latest.json").unwrap()],
            pubkey: "fixture".into(),
            require_signed_version: true,
            ..Config::default()
        };
        assert!(release_source(config.clone()).is_ok());
        assert!(secure_url(
            &Url::parse("https://example.test/latest.json?label=%23").unwrap()
        ));
        for url in [
            "http://example.test/latest.json",
            "https://user@example.test/latest.json",
            "https://example.test/latest.json#x",
            "https://example.test/latest.json#",
        ] {
            assert!(!secure_url(&Url::parse(url).unwrap()));
        }
        config.allow_downgrades = true;
        assert!(release_source(config.clone()).is_err());
        config.allow_downgrades = false;
        config.require_signed_version = false;
        assert!(release_source(config).is_err());
    }

    #[test]
    fn rejects_tampered_bytes_and_a_metadata_version_that_does_not_match_the_signature() {
        let key = include_str!("updater/fixtures/updater.pub").trim();
        let signature = include_str!("updater/fixtures/fixture.sig").trim();
        let mut context = tauri::test::mock_context(tauri::test::noop_assets());
        context.config_mut().plugins.0.insert(
            "updater".into(),
            serde_json::json!({
                "endpoints": ["https://example.test/desktop/latest.json"],
                "pubkey": key,
                "requireSignedVersion": true
            }),
        );
        let app = tauri::test::mock_builder()
            .plugin(tauri_plugin_updater::Builder::new().build())
            .build(context)
            .unwrap();
        let temp = tempfile::tempdir().unwrap();
        let updater = app
            .updater_builder()
            .executable_path(
                temp.path()
                    .join("Aiao Desktop.app/Contents/MacOS/aiao-desktop"),
            )
            .build()
            .unwrap();
        let installer_url = format!("https://example.test/desktop/fixture.{INSTALLER_EXTENSION}");
        let metadata = |version| serde_json::json!({ "version": version, "url": installer_url, "signature": signature });
        let original = b"ADESK manual update signature fixture\n";
        let offer = updater.restore_update(metadata("0.2.0")).unwrap().unwrap();
        assert!(offer.verify(original).is_ok());
        assert!(offer.verify(b"tampered").is_err());
        assert!(updater
            .restore_update(metadata("0.3.0"))
            .unwrap()
            .unwrap()
            .verify(original)
            .is_err());
        let offers = UpdateOffers::default();
        let id = offers.begin();
        offers.record(id, offer.clone()).unwrap();
        assert_eq!(offers.get(id).unwrap().version, "0.2.0");
        let newer = offers.begin();
        assert!(offers.get(id).is_err());
        assert!(offers.record(id, offer.clone()).is_err());
        assert!(offers.record(newer, offer).is_ok());
    }

    #[test]
    fn saves_the_installer_and_reports_its_digest_without_overwriting_existing_files() {
        let temp = tempfile::tempdir().unwrap();
        let root = temp.path().canonicalize().unwrap();
        let app_data = root.join("app-data");
        std::fs::create_dir(&app_data).unwrap();
        let filename = format!("Aiao-Desktop.{INSTALLER_EXTENSION}");
        let target = destination(&root.join(&filename), &app_data).unwrap();
        assert!(destination(&app_data.join(filename), &app_data).is_err());
        assert!(destination(&root.join("application.txt"), &app_data).is_err());
        let saved = write_installer(target.clone(), b"abc").unwrap();
        assert_eq!(saved.path, target);
        assert_eq!(
            saved.sha256,
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
        assert!(write_installer(target.clone(), b"different").is_err());
        assert_eq!(std::fs::read(target).unwrap(), b"abc");
    }
}
