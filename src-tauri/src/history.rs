//! A local, append-only record of every change made through W1ndOwS. The record holds
//! the exact before and after values, so an undo restores what was there rather than
//! guessing at a Windows default.

use crate::registry::PreviewChange;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use std::time::{SystemTime, UNIX_EPOCH};

const MAX_ENTRIES: usize = 200;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct HistoryEntry {
    pub id: u64,
    pub tweak_id: String,
    pub title: String,
    pub enabled: bool,
    pub at: u64,
    pub changes: Vec<PreviewChange>,
    pub reverted: bool,
}

pub struct History {
    entries: Vec<HistoryEntry>,
    next_id: u64,
    path: PathBuf,
}

impl History {
    pub fn load() -> Self {
        let path = history_path();
        let entries = fs::read_to_string(&path)
            .ok()
            .and_then(|text| serde_json::from_str::<Vec<HistoryEntry>>(&text).ok())
            .unwrap_or_default();
        let next_id = entries.iter().map(|entry| entry.id).max().unwrap_or(0) + 1;
        Self {
            entries,
            next_id,
            path,
        }
    }

    pub fn entries(&self) -> Vec<HistoryEntry> {
        self.entries.clone()
    }

    pub fn find(&self, id: u64) -> Option<HistoryEntry> {
        self.entries.iter().find(|entry| entry.id == id).cloned()
    }

    /// True when a later change to the same setting is still applied. Undoing this
    /// entry first would overwrite that later change without recording it.
    pub fn has_newer_applied(&self, tweak_id: &str, id: u64) -> bool {
        self.entries
            .iter()
            .any(|entry| entry.tweak_id == tweak_id && !entry.reverted && entry.id > id)
    }

    pub fn record(
        &mut self,
        tweak_id: &str,
        title: &str,
        enabled: bool,
        changes: Vec<PreviewChange>,
    ) -> Result<HistoryEntry, String> {
        let entry = HistoryEntry {
            id: self.next_id,
            tweak_id: tweak_id.to_string(),
            title: title.to_string(),
            enabled,
            at: now_ms(),
            changes,
            reverted: false,
        };
        self.next_id += 1;
        self.entries.insert(0, entry.clone());
        self.entries.truncate(MAX_ENTRIES);
        if let Err(error) = self.save() {
            self.entries.retain(|candidate| candidate.id != entry.id);
            self.next_id = entry.id;
            return Err(format!(
                "The change was applied, but W1ndOwS could not save its undo history: {error}. The change was put back."
            ));
        }
        Ok(entry)
    }

    pub fn mark_reverted(&mut self, id: u64) -> Result<HistoryEntry, String> {
        let Some(entry) = self.entries.iter_mut().find(|entry| entry.id == id) else {
            return Err("That history entry no longer exists.".into());
        };
        if entry.reverted {
            return Err("That change was already undone.".into());
        }
        entry.reverted = true;
        let updated = entry.clone();
        if let Err(error) = self.save() {
            if let Some(entry) = self.entries.iter_mut().find(|entry| entry.id == id) {
                entry.reverted = false;
            }
            return Err(format!(
                "W1ndOwS could not update its undo history: {error}."
            ));
        }
        Ok(updated)
    }

    fn save(&self) -> Result<(), String> {
        if let Some(parent) = self.path.parent() {
            fs::create_dir_all(parent).map_err(|error| error.to_string())?;
        }
        let text = serde_json::to_string_pretty(&self.entries).map_err(|error| error.to_string())?;
        fs::write(&self.path, text).map_err(|error| error.to_string())
    }
}

fn history_path() -> PathBuf {
    let base = std::env::var_os("LOCALAPPDATA")
        .map(PathBuf::from)
        .or_else(|| std::env::var_os("USERPROFILE").map(PathBuf::from))
        .unwrap_or_else(std::env::temp_dir);
    base.join("W1ndOwS").join("history.json")
}

fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_millis() as u64)
        .unwrap_or(0)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::catalog::{RegistryData, RegistryHive, RegistryValueType};

    fn change() -> PreviewChange {
        PreviewChange {
            hive: RegistryHive::HKCU,
            path: "Software\\W1ndOwS\\Test".into(),
            name: "Value".into(),
            value_type: RegistryValueType::Dword,
            from: Some(RegistryData::Number(0)),
            to: Some(RegistryData::Number(1)),
            delete_value: false,
            delete_key: false,
        }
    }

    #[test]
    fn a_recorded_entry_can_be_found_and_reverted() {
        let directory = tempfile::tempdir().expect("temporary directory");
        let mut history = History {
            entries: Vec::new(),
            next_id: 1,
            path: directory.path().join("history.json"),
        };

        let entry = history
            .record("explorer.test", "Test tweak", true, vec![change()])
            .expect("record");
        assert_eq!(entry.id, 1);
        assert_eq!(history.entries().len(), 1);
        assert_eq!(history.find(1).map(|found| found.title), Some("Test tweak".into()));

        let reverted = history.mark_reverted(1).expect("mark reverted");
        assert!(reverted.reverted);
        assert!(history.mark_reverted(1).is_err());
    }

    #[test]
    fn an_older_entry_waits_for_a_newer_one_to_be_undone() {
        let directory = tempfile::tempdir().expect("temporary directory");
        let mut history = History {
            entries: Vec::new(),
            next_id: 1,
            path: directory.path().join("history.json"),
        };
        let first = history
            .record("explorer.test", "Test tweak", true, Vec::new())
            .expect("record");
        assert!(!history.has_newer_applied("explorer.test", first.id));

        let second = history
            .record("explorer.test", "Test tweak", false, Vec::new())
            .expect("record");
        assert!(history.has_newer_applied("explorer.test", first.id));
        assert!(!history.has_newer_applied("explorer.test", second.id));
        assert!(!history.has_newer_applied("privacy.other", first.id));

        history.mark_reverted(second.id).expect("mark reverted");
        assert!(!history.has_newer_applied("explorer.test", first.id));
    }

    #[test]
    fn history_stays_newest_first_and_is_capped() {
        let directory = tempfile::tempdir().expect("temporary directory");
        let mut history = History {
            entries: Vec::new(),
            next_id: 1,
            path: directory.path().join("history.json"),
        };
        for index in 0..(MAX_ENTRIES + 5) {
            history
                .record(
                    &format!("explorer.test-{index}"),
                    "Test tweak",
                    true,
                    Vec::new(),
                )
                .expect("record");
        }
        assert_eq!(history.entries().len(), MAX_ENTRIES);
        assert_eq!(history.entries()[0].id, (MAX_ENTRIES + 5) as u64);
    }
}
