use aiao_rxdb_tauri::router::storage_root;
use std::fs::{self, File};
use std::io::{self, ErrorKind, Read, Seek, SeekFrom};
use std::path::{Path, PathBuf};
use tempfile::NamedTempFile;

const HEADER: &[u8; 22] = b"AIAO-DESKTOP-BACKUP/1\n";
const MAX_BYTES: u64 = 256 * 1024 * 1024;

pub struct StagedBackup {
    file: File,
    bytes: u64,
}

pub fn stage_directory(root: &Path) -> PathBuf {
    storage_root(root).join("aiao-desktop-backup-export")
}

impl StagedBackup {
    pub fn open(root: &Path) -> io::Result<Self> {
        let path = stage_directory(root).join("archive");
        if !fs::symlink_metadata(&path)?.is_file() || path.canonicalize()? != path {
            return Err(io::Error::new(
                ErrorKind::InvalidData,
                "Invalid staged backup file",
            ));
        }
        let mut file = File::open(path)?;
        let bytes = file.metadata()?.len();
        let min_bytes = HEADER.len() as u64 + 4 + 32;
        if !(min_bytes..=MAX_BYTES).contains(&bytes) {
            return Err(io::Error::new(
                ErrorKind::InvalidData,
                "Invalid backup size",
            ));
        }
        let mut header = [0; HEADER.len()];
        file.read_exact(&mut header)?;
        if &header != HEADER {
            return Err(io::Error::new(
                ErrorKind::InvalidData,
                "Invalid backup format",
            ));
        }
        file.seek(SeekFrom::Start(0))?;
        Ok(Self { file, bytes })
    }

    pub fn save_to(self, selected: &Path, workspace: &Path) -> io::Result<()> {
        let invalid = || {
            io::Error::new(
                ErrorKind::InvalidInput,
                "Choose an .aiao-backup file outside the app data folder",
            )
        };
        let name = selected.file_name().ok_or_else(invalid)?;
        if !selected
            .extension()
            .is_some_and(|extension| extension.eq_ignore_ascii_case("aiao-backup"))
        {
            return Err(invalid());
        }
        let parent = selected.parent().ok_or_else(invalid)?.canonicalize()?;
        if parent.starts_with(workspace.parent().ok_or_else(invalid)?) {
            return Err(invalid());
        }
        let destination = parent.join(name);
        match fs::symlink_metadata(&destination) {
            Ok(entry) if entry.is_file() => (),
            Err(error) if error.kind() == ErrorKind::NotFound => (),
            Ok(_) => return Err(invalid()),
            Err(error) => return Err(error),
        }
        let mut copy = NamedTempFile::new_in(parent)?;
        if io::copy(&mut self.file.take(self.bytes + 1), &mut copy)? != self.bytes {
            return Err(io::Error::new(
                ErrorKind::InvalidData,
                "The staged backup changed before it could be saved",
            ));
        }
        copy.as_file().sync_all()?;
        copy.persist(destination).map_err(|error| error.error)?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const ARCHIVE: &[u8] =
        b"AIAO-DESKTOP-BACKUP/1\nsynthetic archive bytes for the destination save tests";

    fn fixture() -> (tempfile::TempDir, PathBuf) {
        let directory = tempfile::tempdir().unwrap();
        let data = directory.path().canonicalize().unwrap().join("app-data");
        let workspace = data.join("workspace");
        let stage = stage_directory(&workspace);
        fs::create_dir_all(&stage).unwrap();
        fs::write(stage.join("archive"), ARCHIVE).unwrap();
        (directory, workspace)
    }

    #[test]
    fn saves_exact_archive_to_selected_destination() {
        let (directory, workspace) = fixture();
        let target = directory.path().join("work.aiao-backup");
        fs::write(&target, b"previous backup").unwrap();
        StagedBackup::open(&workspace)
            .unwrap()
            .save_to(&target, &workspace)
            .unwrap();
        assert_eq!(fs::read(target).unwrap(), ARCHIVE);
    }

    #[test]
    fn refuses_app_data_non_backup_names_and_invalid_staged_content() {
        let (directory, workspace) = fixture();
        for target in [
            workspace.join("invalid.aiao-backup"),
            workspace.parent().unwrap().join("invalid.aiao-backup"),
            directory.path().join("not-a-backup.txt"),
        ] {
            assert!(StagedBackup::open(&workspace)
                .unwrap()
                .save_to(&target, &workspace)
                .is_err());
            assert!(!target.exists());
        }
        fs::write(stage_directory(&workspace).join("archive"), [0; 80]).unwrap();
        assert!(StagedBackup::open(&workspace).is_err());
    }

    #[test]
    fn incomplete_copy_does_not_replace_the_previous_backup() {
        let (directory, workspace) = fixture();
        let target = directory.path().join("work.aiao-backup");
        fs::write(&target, b"previous backup").unwrap();
        let mut archive = StagedBackup::open(&workspace).unwrap();
        archive.bytes += 1;
        assert!(archive.save_to(&target, &workspace).is_err());
        assert_eq!(fs::read(target).unwrap(), b"previous backup");
        assert_eq!(fs::read_dir(directory.path()).unwrap().count(), 2);
    }
}
