#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod backup;
mod exit;
mod registry;
mod updater;
mod workspace;

use aiao_rxdb_tauri::commands::{self, DesktopHost};
use std::collections::BTreeMap;
use std::path::PathBuf;
use tauri::{Manager, State};
use workspace::Workspace;

const MAIN_WINDOW: &str = "main";

struct WorkspaceState(Result<Workspace, String>);

impl WorkspaceState {
    fn open(app: &tauri::App) -> Self {
        let workspace = app
            .path()
            .app_local_data_dir()
            .map_err(|error| error.to_string())
            .and_then(|path| Workspace::open(path).map_err(|error| error.to_string()));
        Self(workspace)
    }

    fn get(&self) -> Result<&Workspace, String> {
        self.0.as_ref().map_err(Clone::clone)
    }
}

#[tauri::command]
fn desktop_workspace_path(state: State<'_, WorkspaceState>) -> Result<String, String> {
    Ok(state.get()?.root.to_string_lossy().into_owned())
}

async fn workspace_io<T: Send + 'static>(
    app: tauri::AppHandle,
    work: impl FnOnce(&Workspace, &tauri::AppHandle) -> std::io::Result<T> + Send + 'static,
) -> Result<T, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let state = app.state::<WorkspaceState>();
        work(state.get()?, &app).map_err(|error| error.to_string())
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
async fn desktop_workspace_metadata(
    app: tauri::AppHandle,
) -> Result<BTreeMap<String, String>, String> {
    app.state::<exit::ExitGate>().arm();
    workspace_io(app, |workspace, _| workspace.registry.read()).await
}

#[tauri::command]
async fn desktop_update_workspace_metadata(
    key: String,
    value: Option<String>,
    app: tauri::AppHandle,
) -> Result<(), String> {
    workspace_io(app, move |workspace, _| {
        workspace.registry.set(&key, value.as_deref())
    })
    .await
}

#[tauri::command]
async fn desktop_probe_upgrade(
    generation: Option<String>,
    app: tauri::AppHandle,
) -> Result<serde_json::Value, String> {
    workspace_io(app, move |workspace, _| {
        workspace.probe_upgrade(generation.as_deref())
    })
    .await
}

#[tauri::command]
async fn desktop_stage_upgrade(
    expected: Option<String>,
    generation: String,
    app: tauri::AppHandle,
) -> Result<(), String> {
    workspace_io(app, move |workspace, _| {
        workspace.stage_upgrade(expected.as_deref(), &generation)
    })
    .await
}

#[tauri::command]
async fn desktop_discard_generation(
    generation: String,
    app: tauri::AppHandle,
) -> Result<(), String> {
    workspace_io(app, move |workspace, _| {
        workspace.registry.require_discard_intent(&generation)?;
        workspace::discard_generation(&workspace.root, &generation)
    })
    .await
}

#[tauri::command]
async fn desktop_erase_workspace(app: tauri::AppHandle) -> Result<(), String> {
    workspace_io(app, |workspace, app| {
        workspace.registry.require_erase_intent()?;
        app.state::<DesktopHost>().close_all();
        workspace::erase(&workspace.root)?;
        workspace.registry.set(registry::RETAINED_WORKSPACE, None)
    })
    .await
}

#[cfg(any(target_os = "macos", windows))]
async fn backup_destination(window: &tauri::WebviewWindow) -> Result<Option<PathBuf>, String> {
    Ok(rfd::AsyncFileDialog::new()
        .set_parent(window)
        .set_file_name("desktop.aiao-backup")
        .add_filter("Aiao Desktop Backup", &["aiao-backup"])
        .save_file()
        .await
        .map(|file| file.path().to_path_buf()))
}

#[cfg(not(any(target_os = "macos", windows)))]
async fn backup_destination(_: &tauri::WebviewWindow) -> Result<Option<PathBuf>, String> {
    Err("Native desktop packaging is only supported on macOS and Windows".into())
}

#[tauri::command]
async fn desktop_save_backup(window: tauri::WebviewWindow) -> Result<bool, String> {
    let app = window.app_handle();
    let archive = workspace_io(app.clone(), |workspace, _| {
        backup::StagedBackup::open(&workspace.root)
    })
    .await?;
    let Some(path) = backup_destination(&window).await? else {
        return Ok(false);
    };
    workspace_io(app.clone(), move |workspace, _| {
        archive.save_to(&path, &workspace.root)
    })
    .await?;
    Ok(true)
}

fn main() {
    let context = tauri::generate_context!();
    let builder = tauri::Builder::default()
        .manage(exit::ExitGate::default())
        .manage(updater::UpdateOffers::default());
    let builder = if context.config().plugins.0.contains_key("updater") {
        builder.plugin(tauri_plugin_updater::Builder::new().build())
    } else {
        builder
    };
    #[cfg(target_os = "macos")]
    let builder = builder.menu(exit::mac_menu).on_menu_event(|app, event| {
        if event.id() == exit::QUIT_ITEM {
            app.exit(0);
        }
    });
    builder
        .setup(|app| {
            let state = WorkspaceState::open(app);
            if let Ok(workspace) = state.get() {
                app.manage(DesktopHost::new(
                    app.handle(),
                    workspace.root.clone(),
                    &[MAIN_WINDOW],
                ));
            }
            app.manage(state);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::rxdb_desktop_request,
            desktop_workspace_path,
            desktop_workspace_metadata,
            desktop_update_workspace_metadata,
            desktop_probe_upgrade,
            desktop_stage_upgrade,
            desktop_discard_generation,
            desktop_erase_workspace,
            desktop_save_backup,
            updater::desktop_check_update,
            updater::desktop_save_update,
            exit::desktop_request_exit,
            exit::desktop_exit_pending,
            exit::desktop_resolve_exit,
        ])
        .on_window_event(|window, event| match event {
            tauri::WindowEvent::CloseRequested { api, .. } if window.label() == MAIN_WINDOW => {
                exit::protect(window.app_handle(), || api.prevent_close());
            }
            tauri::WindowEvent::Destroyed => {
                if let Some(host) = window.try_state::<DesktopHost>() {
                    host.close_window(window.label());
                }
            }
            _ => {}
        })
        .build(context)
        .expect("start Aiao Desktop")
        .run(|app, event| match event {
            tauri::RunEvent::ExitRequested { api, .. }
                if app.get_webview_window(MAIN_WINDOW).is_some() =>
            {
                exit::protect(app, || api.prevent_exit());
            }
            tauri::RunEvent::Exit => {
                if let Some(host) = app.try_state::<DesktopHost>() {
                    host.close_all();
                }
            }
            _ => {}
        });
}
