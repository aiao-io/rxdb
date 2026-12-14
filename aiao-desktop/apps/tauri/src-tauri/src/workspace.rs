use crate::backup;
use crate::registry::{is_generation, Registry};
use std::fs::{self, File, Metadata, OpenOptions, TryLockError};
use std::io::{self, ErrorKind};
use std::path::{Path, PathBuf};

mod upgrade;

/// 原生库与文件体的目录名。必须与宿主 crate 的 `DATABASE_DIRECTORY` / `STORAGE_DIRECTORY` 逐字相同：
/// `DesktopHost` 拿同一个工作区根开库，名字一漂，产品看到的目录与宿主写的目录就是两套。
/// `directory_names_match_the_desktop_host_crate` 钉着这一条。
const DATABASES: &str = "rx-data";
const FILES: &str = "rx-files";

pub struct Workspace {
    pub root: PathBuf,
    pub registry: Registry,
    _lease: File,
}

impl Workspace {
    pub fn open(app_data: PathBuf) -> io::Result<Self> {
        fs::create_dir_all(&app_data)?;
        let root = app_data.canonicalize()?.join("workspace");
        ensure_directory(&root)?;
        let lease_path = root.join(".workspace-lock");
        if metadata(&lease_path)?
            .is_some_and(|entry| !entry.is_file() || entry.file_type().is_symlink())
        {
            return Err(io::Error::new(
                ErrorKind::InvalidData,
                "Invalid desktop workspace lock",
            ));
        }
        let lease = OpenOptions::new()
            .read(true)
            .write(true)
            .create(true)
            .truncate(false)
            .open(lease_path)?;
        lease.try_lock().map_err(|error| match error {
            TryLockError::WouldBlock => io::Error::new(
                ErrorKind::WouldBlock,
                "Another Aiao Desktop instance is using this workspace",
            ),
            TryLockError::Error(error) => error,
        })?;
        // 改名前的目录布局先升级成现名（规则与旧名都在宿主 crate 的 `paths.rs`，与 `DesktopHost::new` 同一份），
        // 必须在拿到租约之后：另一个实例还开着工作区时不动它的目录；也必须在下面建目录之前，否则现名先被建成空目录。
        aiao_rx_tauri::paths::upgrade_legacy_directories(&root).map_err(|error| io::Error::other(error.to_string()))?;
        ensure_directory(&root.join(DATABASES))?;
        ensure_directory(&root.join(FILES))?;
        remove_directory(&backup::stage_directory(&root))?;
        let registry = Registry::open(&root, &[DATABASES, FILES])?;
        Ok(Self {
            root,
            registry,
            _lease: lease,
        })
    }
}

fn metadata(path: &Path) -> io::Result<Option<Metadata>> {
    match fs::symlink_metadata(path) {
        Ok(entry) => Ok(Some(entry)),
        Err(error) if error.kind() == ErrorKind::NotFound => Ok(None),
        Err(error) => Err(error),
    }
}

fn ensure_directory(path: &Path) -> io::Result<()> {
    if existing_directory(path)? {
        return Ok(());
    }
    match fs::create_dir(path) {
        Ok(()) => Ok(()),
        Err(error) if error.kind() == ErrorKind::AlreadyExists => {
            if existing_directory(path)? {
                Ok(())
            } else {
                Err(error)
            }
        }
        Err(error) => Err(error),
    }
}

fn existing_directory(path: &Path) -> io::Result<bool> {
    match metadata(path)? {
        Some(entry) if entry.is_dir() => Ok(true),
        None => Ok(false),
        _ => Err(io::Error::new(
            ErrorKind::InvalidData,
            "A desktop storage directory is not a real directory",
        )),
    }
}

fn remove_directory(path: &Path) -> io::Result<()> {
    match metadata(path)? {
        Some(entry) if entry.is_dir() && !entry.file_type().is_symlink() => {
            fs::remove_dir_all(path)
        }
        None => Ok(()),
        _ => Err(io::Error::new(
            ErrorKind::InvalidData,
            "Refusing to remove an invalid desktop storage directory",
        )),
    }
}

fn remove_file(path: &Path) -> io::Result<()> {
    match metadata(path)? {
        Some(entry) if entry.is_file() && !entry.file_type().is_symlink() => fs::remove_file(path),
        None => Ok(()),
        _ => Err(io::Error::new(
            ErrorKind::InvalidData,
            "Refusing to remove an invalid desktop database file",
        )),
    }
}

pub fn discard_generation(root: &Path, generation: &str) -> io::Result<()> {
    if !is_generation(generation) {
        return Err(io::Error::new(
            ErrorKind::InvalidInput,
            "Invalid desktop restore generation",
        ));
    }
    let databases = root.join(DATABASES);
    let files = root.join(FILES);
    let has_databases = existing_directory(&databases)?;
    let has_files = existing_directory(&files)?;
    if has_databases {
        let database = format!("aiao-desktop-{generation}.sqlite");
        for suffix in ["-journal", "-wal", "-shm", ""] {
            remove_file(&databases.join(format!("{database}{suffix}")))?;
        }
    }
    if has_files {
        remove_directory(&files.join(format!("aiao-desktop-files-{generation}")))?;
    }
    Ok(())
}

pub fn erase(root: &Path) -> io::Result<()> {
    remove_directory(&root.join(DATABASES))?;
    remove_directory(&root.join(FILES))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::{AtomicUsize, Ordering};
    use std::time::{SystemTime, UNIX_EPOCH};

    static FIXTURE_ID: AtomicUsize = AtomicUsize::new(0);

    struct Fixture(PathBuf);
    impl Fixture {
        fn new() -> Self {
            let now = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap()
                .as_nanos();
            let id = FIXTURE_ID.fetch_add(1, Ordering::Relaxed);
            Self(std::env::temp_dir().join(format!(
                "aiao-desktop-test-{}-{now}-{id}",
                std::process::id()
            )))
        }
    }
    impl Drop for Fixture {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    #[test]
    fn restart_keeps_native_pointer_and_intent_without_webview_state() {
        let fixture = Fixture::new();
        let workspace = Workspace::open(fixture.0.clone()).unwrap();
        let new_location = r#"{"version":1,"active":"aabbccddeeff","previous":null}"#;
        let restore_intent = r#"{"version":1,"generation":"001122334455"}"#;
        assert!(workspace.registry.read().unwrap().is_empty());
        workspace
            .registry
            .set("aiao-desktop:data-location", Some(new_location))
            .unwrap();
        workspace
            .registry
            .set("aiao-desktop:restore-pending", Some(restore_intent))
            .unwrap();
        assert!(workspace
            .registry
            .set(
                "aiao-desktop:data-location",
                Some(r#"{"version":1,"active":"../wrong","previous":null}"#)
            )
            .is_err());
        assert!(workspace
            .registry
            .set("aiao-desktop:data-location", None)
            .is_err());
        assert!(workspace
            .registry
            .set("another-app:setting", Some(restore_intent))
            .is_err());
        drop(workspace);

        let reopened = Workspace::open(fixture.0.clone()).unwrap();
        let result = reopened.registry.read().unwrap();
        assert_eq!(
            result.get("aiao-desktop:data-location").unwrap(),
            new_location
        );
        assert_eq!(
            result.get("aiao-desktop:restore-pending").unwrap(),
            restore_intent
        );
        reopened
            .registry
            .set("aiao-desktop:restore-pending", None)
            .unwrap();
        assert!(!reopened
            .registry
            .read()
            .unwrap()
            .contains_key("aiao-desktop:restore-pending"));
    }

    #[test]
    fn cannot_invent_a_default_generation_when_native_metadata_is_missing() {
        let fixture = Fixture::new();
        let workspace = Workspace::open(fixture.0.clone()).unwrap();
        let root = workspace.root.clone();
        fs::write(
            root.join(DATABASES)
                .join("aiao-desktop-aabbccddeeff.sqlite"),
            "retained",
        )
        .unwrap();
        drop(workspace);
        fs::remove_file(root.join("workspace-state.sqlite")).unwrap();
        assert!(
            matches!(Workspace::open(fixture.0.clone()), Err(error) if error.kind() == ErrorKind::InvalidData)
        );
        assert!(!root.join("workspace-state.sqlite").exists());
    }

    /// 改名前的产品版本把库与文件体放在旧名目录里；刻意保留旧名，它们是升级的输入。
    const OLD_DATABASES: &str = "rxdb-data";
    const OLD_FILES: &str = "rxdb-files";

    #[test]
    fn directory_names_match_the_desktop_host_crate() {
        assert_eq!(DATABASES, aiao_rx_tauri::paths::DATABASE_DIRECTORY);
        assert_eq!(FILES, aiao_rx_tauri::paths::STORAGE_DIRECTORY);
    }

    /// 旧版本写下的工作区（目录是旧名）重开即升级成现名，库与文件体一个字节都不动。
    #[test]
    fn reopening_a_workspace_written_before_the_rename_upgrades_its_directories() {
        let fixture = Fixture::new();
        let workspace = Workspace::open(fixture.0.clone()).unwrap();
        let root = workspace.root.clone();
        fs::write(root.join(DATABASES).join("aiao-desktop.sqlite"), "database").unwrap();
        fs::write(root.join(FILES).join("body"), "file body").unwrap();
        drop(workspace);
        fs::rename(root.join(DATABASES), root.join(OLD_DATABASES)).unwrap();
        fs::rename(root.join(FILES), root.join(OLD_FILES)).unwrap();

        let reopened = Workspace::open(fixture.0.clone()).unwrap();

        assert_eq!(
            fs::read_to_string(reopened.root.join(DATABASES).join("aiao-desktop.sqlite")).unwrap(),
            "database"
        );
        assert_eq!(fs::read_to_string(reopened.root.join(FILES).join("body")).unwrap(), "file body");
        assert!(!reopened.root.join(OLD_DATABASES).exists());
        assert!(!reopened.root.join(OLD_FILES).exists());
    }

    /// 新旧两代都有数据时不择一：工作区打不开，两边原样留给人工。
    #[test]
    fn refuses_to_open_a_workspace_holding_both_generations() {
        let fixture = Fixture::new();
        let workspace = Workspace::open(fixture.0.clone()).unwrap();
        let root = workspace.root.clone();
        drop(workspace);
        fs::create_dir(root.join(OLD_DATABASES)).unwrap();
        fs::write(root.join(OLD_DATABASES).join("aiao-desktop.sqlite"), "old").unwrap();
        fs::write(root.join(DATABASES).join("aiao-desktop.sqlite"), "new").unwrap();

        assert!(Workspace::open(fixture.0.clone()).is_err());
        assert_eq!(
            fs::read_to_string(root.join(OLD_DATABASES).join("aiao-desktop.sqlite")).unwrap(),
            "old"
        );
        assert_eq!(fs::read_to_string(root.join(DATABASES).join("aiao-desktop.sqlite")).unwrap(), "new");
    }

    #[test]
    fn only_one_running_instance_can_open_the_workspace() {
        let fixture = Fixture::new();
        let first = Workspace::open(fixture.0.clone()).unwrap();
        assert!(
            matches!(Workspace::open(fixture.0.clone()), Err(error) if error.kind() == ErrorKind::WouldBlock)
        );
        drop(first);
        assert!(Workspace::open(fixture.0.clone()).is_ok());
    }

    #[test]
    fn native_probe_reads_the_schema_record_without_creating_missing_databases() {
        let fixture = Fixture::new();
        let workspace = Workspace::open(fixture.0.clone()).unwrap();
        let source = workspace.root.join(DATABASES).join("aiao-desktop.sqlite");
        assert_eq!(
            workspace.probe_upgrade(None).unwrap(),
            serde_json::json!({ "hasPreferenceTable": false })
        );
        assert!(!source.exists());
        assert!(workspace.probe_upgrade(Some("../bad")).is_err());
        assert_eq!(
            workspace.probe_upgrade(Some("001122334455")).unwrap(),
            serde_json::json!({ "hasPreferenceTable": false })
        );
        let database = rusqlite::Connection::open(source).unwrap();
        database
            .execute_batch("CREATE TABLE \"desktop$system_preference\" (key TEXT, value TEXT)")
            .unwrap();
        assert_eq!(
            workspace.probe_upgrade(None).unwrap(),
            serde_json::json!({ "hasPreferenceTable": true })
        );
        database
            .execute(
                "INSERT INTO \"desktop$system_preference\" VALUES ('schema:desktop', ?1)",
                [r#"{"version":2026111301,"build":"","upgradedAt":1}"#],
            )
            .unwrap();
        assert_eq!(
            workspace.probe_upgrade(None).unwrap()["recordValue"]["version"],
            2026111301
        );
    }

    #[test]
    fn an_upgrade_snapshot_reads_wal_data_and_copies_bodies_to_a_new_generation() {
        let fixture = Fixture::new();
        let workspace = Workspace::open(fixture.0.clone()).unwrap();
        let databases = workspace.root.join(DATABASES);
        let source = databases.join("aiao-desktop.sqlite");
        let active = rusqlite::Connection::open(&source).unwrap();
        active.execute_batch("PRAGMA journal_mode=WAL; PRAGMA wal_autocheckpoint=0; CREATE TABLE doc(body TEXT); INSERT INTO doc VALUES ('retained');").unwrap();
        assert!(databases.join("aiao-desktop.sqlite-wal").exists());
        let bodies = workspace.root.join(FILES);
        let source_body = bodies.join("aiao-desktop-files/blobs/original");
        fs::create_dir_all(source_body.parent().unwrap()).unwrap();
        fs::write(&source_body, "local file body").unwrap();

        let target = "001122334455";
        assert!(workspace.stage_upgrade(None, target).is_err());
        workspace
            .registry
            .set(
                "aiao-desktop:restore-pending",
                Some(r#"{"version":1,"generation":"001122334455"}"#),
            )
            .unwrap();
        assert!(workspace
            .stage_upgrade(Some("aabbccddeeff"), target)
            .is_err());
        workspace.stage_upgrade(None, target).unwrap();
        assert_eq!(workspace.registry.read().unwrap().len(), 1);
        let copied =
            rusqlite::Connection::open(databases.join("aiao-desktop-001122334455.sqlite")).unwrap();
        assert_eq!(
            copied
                .query_row("SELECT body FROM doc", [], |row| row.get::<_, String>(0))
                .unwrap(),
            "retained"
        );
        copied
            .execute("UPDATE doc SET body='migrated'", [])
            .unwrap();
        assert_eq!(
            active
                .query_row("SELECT body FROM doc", [], |row| row.get::<_, String>(0))
                .unwrap(),
            "retained"
        );
        let copied_body = bodies.join("aiao-desktop-files-001122334455/blobs/original");
        assert_eq!(fs::read_to_string(&copied_body).unwrap(), "local file body");
        fs::write(copied_body, "changed copy").unwrap();
        assert_eq!(fs::read_to_string(source_body).unwrap(), "local file body");
    }

    #[test]
    fn a_failed_snapshot_can_be_discarded_without_removing_the_active_generation() {
        let fixture = Fixture::new();
        let workspace = Workspace::open(fixture.0.clone()).unwrap();
        let source = workspace
            .root
            .join(DATABASES)
            .join("aiao-desktop-aabbccddeeff.sqlite");
        fs::write(&source, "corrupt database").unwrap();
        let location = r#"{"version":1,"active":"aabbccddeeff","previous":null}"#;
        workspace
            .registry
            .set("aiao-desktop:data-location", Some(location))
            .unwrap();
        workspace
            .registry
            .set(
                "aiao-desktop:restore-pending",
                Some(r#"{"version":1,"generation":"001122334455"}"#),
            )
            .unwrap();
        assert!(workspace
            .stage_upgrade(Some("aabbccddeeff"), "001122334455")
            .is_err());
        workspace
            .registry
            .require_discard_intent("001122334455")
            .unwrap();
        discard_generation(&workspace.root, "001122334455").unwrap();
        assert_eq!(
            workspace.registry.read().unwrap()["aiao-desktop:data-location"],
            location
        );
        assert_eq!(fs::read_to_string(source).unwrap(), "corrupt database");
    }

    #[test]
    fn discarding_an_interrupted_restore_only_removes_its_database_and_files() {
        let fixture = Fixture::new();
        let workspace = Workspace::open(fixture.0.clone()).unwrap();
        let databases = workspace.root.join(DATABASES);
        let candidate = "aiao-desktop-aabbccddeeff.sqlite";
        fs::write(databases.join(candidate), "partial").unwrap();
        fs::write(databases.join(format!("{candidate}-wal")), "partial WAL").unwrap();
        fs::write(databases.join("aiao-desktop.sqlite"), "original").unwrap();
        let target = workspace
            .root
            .join(FILES)
            .join("aiao-desktop-files-aabbccddeeff");
        fs::create_dir(&target).unwrap();
        fs::write(target.join("file.txt"), "incomplete").unwrap();
        for invalid in ["../other", "", "AABBCCDDEEFF", "../abcd12345"] {
            assert!(discard_generation(&workspace.root, invalid).is_err());
        }
        discard_generation(&workspace.root, "aabbccddeeff").unwrap();
        assert!(!target.exists());
        assert!(!databases.join(candidate).exists());
        assert!(!databases.join(format!("{candidate}-wal")).exists());
        assert_eq!(
            fs::read_to_string(databases.join("aiao-desktop.sqlite")).unwrap(),
            "original"
        );
        assert!(discard_generation(&workspace.root, "aabbccddeeff").is_ok());
    }

    #[test]
    fn erase_preserves_exported_backups_and_the_lease() {
        let fixture = Fixture::new();
        let workspace = Workspace::open(fixture.0.clone()).unwrap();
        let backup = fixture.0.join("user.aiao-backup");
        fs::write(&backup, "exported").unwrap();
        fs::write(
            workspace.root.join(DATABASES).join("aiao-desktop.sqlite"),
            "original",
        )
        .unwrap();
        erase(&workspace.root).unwrap();
        assert!(!workspace.root.join(DATABASES).exists());
        assert!(!workspace.root.join(FILES).exists());
        assert_eq!(fs::read_to_string(backup).unwrap(), "exported");
        assert!(
            matches!(Workspace::open(fixture.0.clone()), Err(error) if error.kind() == ErrorKind::WouldBlock)
        );
    }

    #[cfg(unix)]
    #[test]
    fn damaged_storage_must_not_follow_relocated_directories() {
        let fixture = Fixture::new();
        let workspace = Workspace::open(fixture.0.clone()).unwrap();
        let external = fixture.0.join("other");
        fs::create_dir(&external).unwrap();
        fs::write(external.join("important"), "keep").unwrap();
        fs::remove_dir(workspace.root.join(FILES)).unwrap();
        std::os::unix::fs::symlink(&external, workspace.root.join(FILES)).unwrap();
        assert!(discard_generation(&workspace.root, "aabbccddeeff").is_err());
        assert!(erase(&workspace.root).is_err());
        drop(workspace);
        assert!(Workspace::open(fixture.0.clone()).is_err());
        assert_eq!(
            fs::read_to_string(external.join("important")).unwrap(),
            "keep"
        );
    }
}
