use rusqlite::{params, Connection, OpenFlags};
use serde_json::Value;
use std::collections::BTreeMap;
use std::fs;
use std::io::{self, ErrorKind};
use std::path::Path;
use std::sync::{Mutex, MutexGuard};

const DATABASE: &str = "workspace-state.sqlite";
const LOCATION: &str = "aiao-desktop:data-location";
const RESTORE: &str = "aiao-desktop:restore-pending";
const ERASE: &str = "aiao-desktop:erase-pending";
pub const RETAINED_WORKSPACE: &str = "aiao-desktop:retained-workspace";
const RETAINED_MARKER: &str = r#"{"version":1}"#;

pub struct Registry(Mutex<Connection>);

impl Registry {
    pub fn open(root: &Path, data_dirs: &[&str]) -> io::Result<Self> {
        let path = root.join(DATABASE);
        match fs::symlink_metadata(&path) {
            Ok(entry) if entry.is_file() => {}
            Err(error) if error.kind() == ErrorKind::NotFound => {
                for directory in data_dirs {
                    if fs::read_dir(root.join(directory))?
                        .next()
                        .transpose()?
                        .is_some()
                    {
                        return Err(invalid("Native workspace metadata is missing; keep the current data directory intact and restore the metadata before reopening."));
                    }
                }
            }
            _ => return Err(invalid("Cannot open native workspace metadata.")),
        }
        let db = Connection::open_with_flags(
            path,
            OpenFlags::SQLITE_OPEN_READ_WRITE
                | OpenFlags::SQLITE_OPEN_CREATE
                | OpenFlags::SQLITE_OPEN_NOFOLLOW,
        )
        .map_err(sql_error)?;
        db.execute_batch(
            "PRAGMA journal_mode=DELETE; PRAGMA synchronous=EXTRA; PRAGMA fullfsync=ON;
            CREATE TABLE IF NOT EXISTS workspace_metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS retained_for_reinstall (id INTEGER PRIMARY KEY CHECK (id = 1));",
        )
        .map_err(sql_error)?;
        let registry = Self(Mutex::new(db));
        registry.read()?;
        Ok(registry)
    }

    pub fn read(&self) -> io::Result<BTreeMap<String, String>> {
        let db = self.connection()?;
        let mut query = db
            .prepare("SELECT key, value FROM workspace_metadata")
            .map_err(sql_error)?;
        let rows = query
            .query_map([], |row| {
                Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?))
            })
            .map_err(sql_error)?;
        let mut result = BTreeMap::new();
        for row in rows {
            let (key, value) = row.map_err(sql_error)?;
            validate(&key, &value)?;
            result.insert(key, value);
        }
        if db
            .query_row(
                "SELECT EXISTS (SELECT 1 FROM retained_for_reinstall)",
                [],
                |row| row.get(0),
            )
            .map_err(sql_error)?
        {
            result.insert(RETAINED_WORKSPACE.into(), RETAINED_MARKER.into());
        }
        Ok(result)
    }

    pub fn set(&self, key: &str, value: Option<&str>) -> io::Result<()> {
        let db = self.connection()?;
        if key == RETAINED_WORKSPACE {
            let sql = match value {
                Some(RETAINED_MARKER) => "INSERT OR IGNORE INTO retained_for_reinstall VALUES (1)",
                None => "DELETE FROM retained_for_reinstall",
                Some(_) => return Err(invalid("Invalid retained workspace marker.")),
            };
            db.execute(sql, []).map_err(sql_error)?;
            return Ok(());
        }
        match value {
            Some(value) => {
                validate(key, value)?;
                db.execute(
                    "INSERT INTO workspace_metadata VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
                    params![key, value],
                )
            }
            None if matches!(key, RESTORE | ERASE) => {
                db.execute("DELETE FROM workspace_metadata WHERE key=?1", [key])
            }
            None => return Err(invalid("Cannot remove this native workspace record.")),
        }
        .map_err(sql_error)?;
        Ok(())
    }

    pub fn require_discard_intent(&self, generation: &str) -> io::Result<()> {
        let records = self.read()?;
        require_temporary_generation(&records, generation).map(|_| ())
    }

    pub fn require_stage_intent(&self, expected: Option<&str>, generation: &str) -> io::Result<()> {
        let records = self.read()?;
        let active = require_temporary_generation(&records, generation)?;
        if records.contains_key(ERASE) || active.as_deref() != expected {
            return Err(invalid(
                "The active native workspace changed before the upgrade.",
            ));
        }
        Ok(())
    }

    pub fn require_erase_intent(&self) -> io::Result<()> {
        if self.read()?.contains_key(ERASE) {
            return Ok(());
        }
        Err(invalid("No explicit native workspace erase is pending."))
    }

    fn connection(&self) -> io::Result<MutexGuard<'_, Connection>> {
        self.0
            .lock()
            .map_err(|_| io::Error::other("Native workspace metadata is unavailable."))
    }
}

fn require_temporary_generation(
    records: &BTreeMap<String, String>,
    generation: &str,
) -> io::Result<Option<String>> {
    let restore = records
        .get(RESTORE)
        .map(|raw| validate(RESTORE, raw))
        .transpose()?;
    let location = records
        .get(LOCATION)
        .map(|raw| validate(LOCATION, raw))
        .transpose()?;
    let matches_restore = restore.is_some_and(|record| record["generation"] == generation);
    let is_retained = location
        .as_ref()
        .is_some_and(|record| record["active"] == generation || record["previous"] == generation);
    if matches_restore && !is_retained {
        return Ok(location.and_then(|record| record["active"].as_str().map(str::to_owned)));
    }
    Err(invalid(
        "The requested generation is not a pending native workspace target.",
    ))
}

pub fn is_generation(value: &str) -> bool {
    value.len() == 12
        && value
            .bytes()
            .all(|byte| byte.is_ascii_digit() || (b'a'..=b'f').contains(&byte))
}

fn validate(key: &str, raw: &str) -> io::Result<Value> {
    let bad = || invalid("Native workspace metadata is invalid or uses an unsupported version.");
    if raw.len() > 256 {
        return Err(bad());
    }
    let value: Value = serde_json::from_str(raw).map_err(|_| bad())?;
    let record = value.as_object().ok_or_else(bad)?;
    if value["version"].as_u64() != Some(1) {
        return Err(bad());
    }
    let generation_or_default = |name| {
        record
            .get(name)
            .is_some_and(|entry| entry.is_null() || entry.as_str().is_some_and(is_generation))
    };
    let valid = match key {
        LOCATION => {
            record.len() == 3
                && generation_or_default("active")
                && generation_or_default("previous")
        }
        RESTORE | ERASE => {
            record.len() == 2 && value["generation"].as_str().is_some_and(is_generation)
        }
        _ => false,
    };
    if valid {
        Ok(value)
    } else {
        Err(bad())
    }
}

fn invalid(message: &str) -> io::Error {
    io::Error::new(ErrorKind::InvalidData, message)
}

fn sql_error(error: rusqlite::Error) -> io::Error {
    io::Error::other(format!("Native workspace metadata: {error}"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn failed_resume_keeps_the_marker_and_selection_until_retry() {
        let fixture = tempfile::tempdir().unwrap();
        let root = fixture.path().canonicalize().unwrap();
        let registry = Registry::open(&root, &[]).unwrap();
        let selection = r#"{"version":1,"active":"aabbccddeeff","previous":"001122334455"}"#;
        registry.set(LOCATION, Some(selection)).unwrap();
        registry
            .set(RETAINED_WORKSPACE, Some(RETAINED_MARKER))
            .unwrap();

        let fault = Connection::open(root.join(DATABASE)).unwrap();
        fault
            .execute_batch(
                "CREATE TRIGGER deny_resume BEFORE DELETE ON retained_for_reinstall
                 BEGIN SELECT RAISE(ABORT, 'Registry write refused'); END;",
            )
            .unwrap();
        let error = registry.set(RETAINED_WORKSPACE, None).unwrap_err();
        assert!(error.to_string().contains("Registry write refused"));
        assert_eq!(
            registry.read().unwrap(),
            BTreeMap::from([
                (LOCATION.into(), selection.into()),
                (RETAINED_WORKSPACE.into(), RETAINED_MARKER.into()),
            ])
        );

        fault.execute_batch("DROP TRIGGER deny_resume").unwrap();
        registry.set(RETAINED_WORKSPACE, None).unwrap();
        assert_eq!(
            registry.read().unwrap(),
            BTreeMap::from([(LOCATION.into(), selection.into())])
        );
    }

    #[test]
    fn retained_marker_survives_restart_and_keeps_legacy_metadata_readable() {
        let fixture = tempfile::tempdir().unwrap();
        let root = fixture.path().canonicalize().unwrap();
        let registry = Registry::open(&root, &[]).unwrap();
        let selection = r#"{"version":1,"active":"aabbccddeeff","previous":null}"#;
        registry.set(LOCATION, Some(selection)).unwrap();
        assert!(registry.set(RETAINED_WORKSPACE, Some("invalid")).is_err());
        for _ in 0..2 {
            registry
                .set(RETAINED_WORKSPACE, Some(RETAINED_MARKER))
                .unwrap();
        }
        drop(registry);

        let legacy = Connection::open(root.join(DATABASE)).unwrap();
        let count: usize = legacy
            .query_row("SELECT count(*) FROM workspace_metadata", [], |row| {
                row.get(0)
            })
            .unwrap();
        assert_eq!(count, 1);
        drop(legacy);

        let registry = Registry::open(&root, &[]).unwrap();
        assert_eq!(
            registry.read().unwrap()[RETAINED_WORKSPACE],
            RETAINED_MARKER
        );
        registry.set(RETAINED_WORKSPACE, None).unwrap();
        assert_eq!(
            registry.read().unwrap(),
            BTreeMap::from([(LOCATION.into(), selection.into())])
        );
    }
}
