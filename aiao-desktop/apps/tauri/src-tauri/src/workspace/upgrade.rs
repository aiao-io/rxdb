use rusqlite::backup::{Backup, StepResult};
use rusqlite::{Connection, OpenFlags, OptionalExtension};
use serde_json::{json, Value};
use std::fs::{self, File, OpenOptions};
use std::io;
use std::path::Path;

use super::{existing_directory, is_generation, metadata, Workspace, DATABASES, FILES};

impl Workspace {
    pub fn probe_upgrade(&self, generation: Option<&str>) -> io::Result<Value> {
        if generation.is_some_and(|value| !is_generation(value)) {
            return Err(io::Error::other("Invalid native workspace generation."));
        }
        let suffix = generation_suffix(generation);
        let path = self
            .root
            .join(DATABASES)
            .join(format!("aiao-desktop{suffix}.sqlite"));
        let Some(entry) = metadata(&path)? else {
            return Ok(json!({ "hasPreferenceTable": false }));
        };
        if !entry.is_file() {
            return Err(io::Error::other("Invalid native workspace database."));
        }
        let database = read_only_database(&path)?;
        let has_preferences: bool = database.query_row(
            "SELECT EXISTS (SELECT 1 FROM sqlite_master WHERE type='table' AND name='desktop$system_preference')",
            [],
            |row| row.get(0),
        ).map_err(io::Error::other)?;
        if !has_preferences {
            return Ok(json!({ "hasPreferenceTable": false }));
        }
        let record: Option<Option<String>> = database.query_row(
            "SELECT value FROM \"desktop$system_preference\" WHERE key='schema:desktop' LIMIT 1",
            [],
            |row| row.get(0),
        ).optional().map_err(io::Error::other)?;
        Ok(match record {
            None => json!({ "hasPreferenceTable": true }),
            Some(raw) => json!({ "hasPreferenceTable": true, "recordValue": parse_record(raw) }),
        })
    }

    pub fn stage_upgrade(&self, expected: Option<&str>, generation: &str) -> io::Result<()> {
        self.registry.require_stage_intent(expected, generation)?;
        let source = generation_suffix(expected);
        let databases = self.root.join(DATABASES);
        let files = self.root.join(FILES);
        let source_database = databases.join(format!("aiao-desktop{source}.sqlite"));
        let target_database = databases.join(format!("aiao-desktop-{generation}.sqlite"));
        let source_files = files.join(format!("aiao-desktop-files{source}"));
        let target_files = files.join(format!("aiao-desktop-files-{generation}"));
        if !metadata(&source_database)?.is_some_and(|entry| entry.is_file())
            || !existing_directory(&source_files)?
        {
            return Err(io::Error::other(
                "The native workspace snapshot source is incomplete.",
            ));
        }
        snapshot_database(&source_database, &target_database)?;
        copy_files(&source_files, &target_files)
    }
}

fn generation_suffix(generation: Option<&str>) -> String {
    generation.map_or_else(String::new, |value| format!("-{value}"))
}

fn parse_record(raw: Option<String>) -> Value {
    raw.map_or(Value::Null, |value| {
        serde_json::from_str(&value).unwrap_or(Value::String(value))
    })
}

fn read_only_database(path: &Path) -> io::Result<Connection> {
    Connection::open_with_flags(
        path,
        OpenFlags::SQLITE_OPEN_READ_ONLY | OpenFlags::SQLITE_OPEN_NOFOLLOW,
    )
    .map_err(io::Error::other)
}

fn snapshot_database(source: &Path, target: &Path) -> io::Result<()> {
    let source = read_only_database(source)?;
    let file = OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(target)?;
    let mut target = Connection::open_with_flags(
        target,
        OpenFlags::SQLITE_OPEN_READ_WRITE | OpenFlags::SQLITE_OPEN_NOFOLLOW,
    )
    .map_err(io::Error::other)?;
    let step = Backup::new(&source, &mut target)
        .and_then(|backup| backup.step(-1))
        .map_err(io::Error::other)?;
    if step != StepResult::Done {
        return Err(io::Error::other(
            "Could not finish the native workspace snapshot.",
        ));
    }
    let check: String = target
        .query_row("PRAGMA quick_check", [], |row| row.get(0))
        .map_err(io::Error::other)?;
    if check != "ok" {
        return Err(io::Error::new(io::ErrorKind::InvalidData, check));
    }
    target
        .close()
        .map_err(|(_, error)| io::Error::other(error))?;
    file.sync_all()
}

fn copy_files(source: &Path, target: &Path) -> io::Result<()> {
    let mut pending = vec![(source.to_path_buf(), target.to_path_buf())];
    while let Some((source, target)) = pending.pop() {
        fs::create_dir(&target)?;
        for entry in fs::read_dir(source)? {
            let entry = entry?;
            let path = target.join(entry.file_name());
            let kind = entry.file_type()?;
            if kind.is_dir() {
                pending.push((entry.path(), path));
            } else if kind.is_file() {
                copy_file(&entry.path(), &path)?;
            } else {
                return Err(io::Error::other(
                    "Unexpected entry in native workspace files.",
                ));
            }
        }
    }
    Ok(())
}

fn copy_file(source: &Path, target: &Path) -> io::Result<()> {
    let mut source = File::open(source)?;
    let mut target = OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(target)?;
    io::copy(&mut source, &mut target)?;
    target.sync_all()
}
