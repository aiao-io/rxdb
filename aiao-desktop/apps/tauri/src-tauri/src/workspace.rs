use std::fs::{self, File, Metadata, OpenOptions, TryLockError};
use std::io::{self, ErrorKind};
use std::path::{Path, PathBuf};

const DATABASES: &str = "rxdb-data";
const FILES: &str = "rxdb-files";

pub struct Workspace {
    pub root: PathBuf,
    _lease: File,
}

impl Workspace {
    pub fn open(app_data: PathBuf) -> io::Result<Self> {
        fs::create_dir_all(&app_data)?;
        let root = app_data.canonicalize()?.join("workspace");
        require_directory(&root)?;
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
        require_directory(&root.join(DATABASES))?;
        require_directory(&root.join(FILES))?;
        Ok(Self {
            root,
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

fn require_directory(path: &Path) -> io::Result<()> {
    match metadata(path)? {
        Some(entry) if entry.is_dir() && !entry.file_type().is_symlink() => Ok(()),
        None => fs::create_dir(path),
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
    if generation.len() != 12
        || !generation
            .bytes()
            .all(|byte| byte.is_ascii_digit() || (b'a'..=b'f').contains(&byte))
    {
        return Err(io::Error::new(
            ErrorKind::InvalidInput,
            "Invalid desktop restore generation",
        ));
    }
    let databases = root.join(DATABASES);
    let files = root.join(FILES);
    require_directory(&databases)?;
    require_directory(&files)?;
    let database = format!("aiao-desktop-{generation}.sqlite");
    for suffix in ["-journal", "-wal", "-shm", ""] {
        remove_file(&databases.join(format!("{database}{suffix}")))?;
    }
    remove_directory(&files.join(format!("aiao-desktop-files-{generation}")))
}

pub fn erase(root: &Path) -> io::Result<()> {
    remove_directory(&root.join(DATABASES))?;
    remove_directory(&root.join(FILES))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{SystemTime, UNIX_EPOCH};

    struct Fixture(PathBuf);
    impl Fixture {
        fn new() -> Self {
            let now = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap()
                .as_nanos();
            Self(
                std::env::temp_dir()
                    .join(format!("aiao-desktop-test-{}-{now}", std::process::id())),
            )
        }
    }
    impl Drop for Fixture {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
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
