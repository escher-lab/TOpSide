//! Safe, typed registry access. Every write is resolved from the catalog first, and
//! each value is captured before it changes so a failed apply can put it back.

use crate::catalog::{RegistryData, RegistryHive, RegistryValue, RegistryValueType, Tweak};
use serde::{Deserialize, Serialize};
use std::io::ErrorKind;
use winreg::enums::{
    HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE, KEY_READ, KEY_WRITE, REG_DWORD, REG_EXPAND_SZ, REG_SZ,
};
use winreg::{RegKey, RegValue};

#[derive(Debug, Clone, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct ValueState {
    pub hive: RegistryHive,
    pub path: String,
    pub name: String,
    #[serde(rename = "type")]
    pub value_type: RegistryValueType,
    pub current: Option<RegistryData>,
    pub on: RegistryData,
    pub off: RegistryData,
    pub exists: bool,
}

#[derive(Debug, Clone, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct TweakState {
    pub id: String,
    pub enabled: Option<bool>,
    pub mixed: bool,
    pub values: Vec<ValueState>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct PreviewChange {
    pub hive: RegistryHive,
    pub path: String,
    pub name: String,
    #[serde(rename = "type")]
    pub value_type: RegistryValueType,
    pub from: Option<RegistryData>,
    pub to: Option<RegistryData>,
    pub delete_value: bool,
    pub delete_key: bool,
}

#[derive(Debug, Clone, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct TweakPreview {
    pub id: String,
    pub enabled: bool,
    pub changes: Vec<PreviewChange>,
}

fn hive_key(hive: RegistryHive) -> RegKey {
    match hive {
        RegistryHive::HKCU => RegKey::predef(HKEY_CURRENT_USER),
        RegistryHive::HKLM => RegKey::predef(HKEY_LOCAL_MACHINE),
    }
}

fn hive_label(hive: RegistryHive) -> &'static str {
    match hive {
        RegistryHive::HKCU => "HKCU",
        RegistryHive::HKLM => "HKLM",
    }
}

fn location(spec: &RegistryValue) -> String {
    format!(
        "{}\\{}{}",
        hive_label(spec.hive),
        spec.path,
        if spec.name.is_empty() {
            " (default value)".to_string()
        } else {
            format!("\\{}", spec.name)
        }
    )
}

fn read_value(spec: &RegistryValue) -> Result<Option<RegistryData>, String> {
    let root = hive_key(spec.hive);
    let key = match root.open_subkey_with_flags(&spec.path, KEY_READ) {
        Ok(key) => key,
        Err(error) if error.kind() == ErrorKind::NotFound => return Ok(None),
        Err(error) => {
            return Err(format!(
                "Could not open {}: {error}",
                location(spec)
            ))
        }
    };

    match key.get_raw_value(&spec.name) {
        Ok(raw) => decode(&raw).map(Some),
        Err(error) if error.kind() == ErrorKind::NotFound => Ok(None),
        Err(error) => Err(format!(
            "Could not read {}: {error}",
            location(spec)
        )),
    }
}

fn decode(raw: &RegValue) -> Result<RegistryData, String> {
    if raw.vtype == REG_DWORD {
        if raw.bytes.len() < 4 {
            return Err("A DWORD value has fewer than four bytes".into());
        }
        let mut bytes = [0u8; 4];
        bytes.copy_from_slice(&raw.bytes[..4]);
        return Ok(RegistryData::Number(u32::from_le_bytes(bytes)));
    }
    if raw.vtype == REG_SZ || raw.vtype == REG_EXPAND_SZ {
        let units: Vec<u16> = raw
            .bytes
            .chunks_exact(2)
            .map(|pair| u16::from_le_bytes([pair[0], pair[1]]))
            .collect();
        let text = String::from_utf16_lossy(&units);
        return Ok(RegistryData::Text(text.trim_end_matches('\0').to_string()));
    }
    Err(format!(
        "Unsupported registry value type {:?}",
        raw.vtype
    ))
}

fn encode<'a>(spec: &RegistryValue, data: &'a RegistryData) -> Result<RegValue<'a>, String> {
    match (spec.value_type, data) {
        (RegistryValueType::Dword, RegistryData::Number(number)) => Ok(RegValue {
            bytes: number.to_le_bytes().to_vec().into(),
            vtype: REG_DWORD,
        }),
        (RegistryValueType::String, RegistryData::Text(text)) => {
            let mut bytes = Vec::with_capacity(text.len() * 2 + 2);
            for unit in text.encode_utf16() {
                bytes.extend_from_slice(&unit.to_le_bytes());
            }
            bytes.extend_from_slice(&[0, 0]);
            Ok(RegValue {
                bytes: bytes.into(),
                vtype: REG_SZ,
            })
        }
        _ => Err(format!(
            "The value for {} does not match its declared type",
            location(spec)
        )),
    }
}

fn write_value(spec: &RegistryValue, data: &RegistryData) -> Result<(), String> {
    let raw = encode(spec, data)?;
    let root = hive_key(spec.hive);
    let (key, _) = root.create_subkey(&spec.path).map_err(|error| {
        format!(
            "Could not open {} for writing: {error}. Run W1ndOwS as administrator if this is a machine-wide setting.",
            location(spec)
        )
    })?;
    key.set_raw_value(&spec.name, &raw).map_err(|error| {
        format!(
            "Could not write {}. {error}",
            location(spec)
        )
    })
}

fn delete_value(spec: &RegistryValue) -> Result<(), String> {
    let root = hive_key(spec.hive);
    let key = match root.open_subkey_with_flags(&spec.path, KEY_READ | KEY_WRITE) {
        Ok(key) => key,
        Err(error) if error.kind() == ErrorKind::NotFound => return Ok(()),
        Err(error) => {
            return Err(format!(
                "Could not open {} to remove its value: {error}",
                location(spec)
            ))
        }
    };
    match key.delete_value(&spec.name) {
        Ok(()) => Ok(()),
        Err(error) if error.kind() == ErrorKind::NotFound => Ok(()),
        Err(error) => Err(format!(
            "Could not remove {}. {error}",
            location(spec)
        )),
    }
}

fn split_key_path(path: &str) -> (&str, &str) {
    match path.rsplit_once('\\') {
        Some((parent, leaf)) => (parent, leaf),
        None => ("", path),
    }
}

fn delete_key(spec: &RegistryValue) -> Result<(), String> {
    let root = hive_key(spec.hive);
    let (parent_path, leaf) = split_key_path(&spec.path);
    let parent = root
        .open_subkey_with_flags(parent_path, KEY_READ | KEY_WRITE)
        .map_err(|error| {
            format!(
                "Could not open the parent of {} to remove it: {error}",
                location(spec)
            )
        })?;
    match parent.delete_subkey(leaf) {
        Ok(()) => Ok(()),
        Err(error) if error.kind() == ErrorKind::NotFound => Ok(()),
        Err(error) => Err(format!(
            "Could not remove {}. {error}",
            location(spec)
        )),
    }
}

fn is_off(spec: &RegistryValue, current: &Option<RegistryData>, default_enabled: bool) -> Option<bool> {
    match current {
        Some(value) if value == &spec.on => Some(true),
        Some(value) if value == &spec.off => Some(false),
        Some(_) => None,
        None if spec.delete_when_off || spec.delete_key_when_off => Some(false),
        None => Some(default_enabled),
    }
}

pub fn read(tweak: &Tweak) -> Result<TweakState, String> {
    let mut values = Vec::new();
    let mut states: Vec<Option<bool>> = Vec::new();

    for spec in tweak.registry_values() {
        let current = read_value(spec)?;
        states.push(is_off(spec, &current, tweak.default_enabled));
        values.push(ValueState {
            hive: spec.hive,
            path: spec.path.clone(),
            name: spec.name.clone(),
            value_type: spec.value_type,
            exists: current.is_some(),
            current,
            on: spec.on.clone(),
            off: spec.off.clone(),
        });
    }

    let mixed = states.is_empty()
        || states
            .iter()
            .any(|state| state.is_none() || *state != states[0]);
    let enabled = if mixed { None } else { states.first().copied().flatten() };

    Ok(TweakState {
        id: tweak.id.clone(),
        enabled,
        mixed,
        values,
    })
}

fn target_value(spec: &RegistryValue, enabled: bool) -> Option<RegistryData> {
    if enabled {
        Some(spec.on.clone())
    } else if spec.delete_when_off || spec.delete_key_when_off {
        None
    } else {
        Some(spec.off.clone())
    }
}

fn change_for(spec: &RegistryValue, current: Option<RegistryData>, enabled: bool) -> PreviewChange {
    let to = target_value(spec, enabled);
    PreviewChange {
        hive: spec.hive,
        path: spec.path.clone(),
        name: spec.name.clone(),
        value_type: spec.value_type,
        from: current,
        delete_value: !enabled && spec.delete_when_off && !spec.delete_key_when_off,
        delete_key: !enabled && spec.delete_key_when_off,
        to,
    }
}

pub fn preview(tweak: &Tweak, enabled: bool) -> Result<TweakPreview, String> {
    let state = read(tweak)?;
    let changes = tweak
        .registry_values()
        .iter()
        .map(|spec| {
            let current = state
                .values
                .iter()
                .find(|value| value.path == spec.path && value.name == spec.name)
                .and_then(|value| value.current.clone());
            change_for(spec, current, enabled)
        })
        .collect();
    Ok(TweakPreview {
        id: tweak.id.clone(),
        enabled,
        changes,
    })
}

fn apply_change(spec: &RegistryValue, enabled: bool) -> Result<(), String> {
    if enabled {
        return write_value(spec, &spec.on);
    }
    if spec.delete_key_when_off {
        return delete_key(spec);
    }
    if spec.delete_when_off {
        return delete_value(spec);
    }
    write_value(spec, &spec.off)
}

fn restore_change(spec: &RegistryValue, change: &PreviewChange) -> Result<(), String> {
    match &change.from {
        Some(previous) => write_value(spec, previous),
        None if spec.delete_key_when_off => delete_key(spec),
        None => delete_value(spec),
    }
}

/// Writes the `to` side of a recorded change, used to roll back a failed restore.
fn apply_recorded(spec: &RegistryValue, change: &PreviewChange) -> Result<(), String> {
    match &change.to {
        Some(value) => write_value(spec, value),
        None if spec.delete_key_when_off => delete_key(spec),
        None => delete_value(spec),
    }
}

/// Applies all values for a tweak. If any write fails, every value already written is
/// restored before the error is returned.
pub fn apply_checked(tweak: &Tweak, enabled: bool) -> Result<TweakPreview, String> {
    if tweak.needs_elevation() {
        return Err(
            "This tweak needs administrator approval for a machine-wide registry key. \
             Close W1ndOwS, run it as administrator, and try again."
                .into(),
        );
    }

    let preview = preview(tweak, enabled)?;
    let specs = tweak.registry_values();
    let mut applied: Vec<(&RegistryValue, &PreviewChange)> = Vec::new();

    for (spec, change) in specs.iter().zip(preview.changes.iter()) {
        if let Err(error) = apply_change(spec, enabled) {
            let mut rollback_failed = false;
            for (previous_spec, previous_change) in applied.iter().rev() {
                if restore_change(previous_spec, previous_change).is_err() {
                    rollback_failed = true;
                }
            }
            return Err(if rollback_failed {
                format!(
                    "{error} Some earlier values could not be restored. Use Windows System Restore if a setting looks wrong."
                )
            } else {
                format!("{error} No values were left changed.")
            });
        }
        applied.push((spec, change));
    }

    Ok(preview)
}

/// Puts back the values captured in a preview. If a write fails, the values already
/// restored are returned to the state the preview described.
pub fn restore_changes(tweak: &Tweak, changes: &[PreviewChange]) -> Result<(), String> {
    if tweak.needs_elevation() {
        return Err(
            "This tweak needs administrator approval for a machine-wide registry key. \
             Close W1ndOwS, run it as administrator, and try again."
                .into(),
        );
    }

    let mut restored: Vec<(&RegistryValue, &PreviewChange)> = Vec::new();
    for spec in tweak.registry_values() {
        let Some(change) = changes
            .iter()
            .find(|change| change.path == spec.path && change.name == spec.name)
        else {
            continue;
        };
        if let Err(error) = restore_change(spec, change) {
            let mut rollback_failed = false;
            for (previous_spec, previous_change) in restored.iter().rev() {
                if apply_recorded(previous_spec, previous_change).is_err() {
                    rollback_failed = true;
                }
            }
            return Err(if rollback_failed {
                format!(
                    "{error} Some values could not be put back. Use Windows System Restore if a setting looks wrong."
                )
            } else {
                format!("{error} No values were changed.")
            });
        }
        restored.push((spec, change));
    }
    Ok(())
}

/// Writes the `to` side of a recorded change. Used when an undo succeeds but its
/// history entry cannot be updated, so the registry returns to its pre-undo state.
pub fn restore_applied(tweak: &Tweak, changes: &[PreviewChange]) -> Result<(), String> {
    if tweak.needs_elevation() {
        return Err(
            "This tweak needs administrator approval for a machine-wide registry key. \
             Close W1ndOwS, run it as administrator, and try again."
                .into(),
        );
    }

    let mut first_error = None;
    for spec in tweak.registry_values() {
        let Some(change) = changes
            .iter()
            .find(|change| change.path == spec.path && change.name == spec.name)
        else {
            continue;
        };
        if let Err(error) = apply_recorded(spec, change) {
            first_error.get_or_insert(error);
        }
    }
    match first_error {
        Some(error) => Err(error),
        None => Ok(()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::catalog::Action;

    fn spec(delete_key_when_off: bool) -> RegistryValue {
        RegistryValue {
            hive: RegistryHive::HKCU,
            path: "Software\\W1ndOwS\\Test".into(),
            name: if delete_key_when_off { "".into() } else { "Value".into() },
            value_type: RegistryValueType::Dword,
            on: RegistryData::Number(1),
            off: RegistryData::Number(0),
            delete_when_off: false,
            delete_key_when_off,
        }
    }

    #[test]
    fn missing_values_follow_the_windows_default() {
        let value = spec(false);
        assert_eq!(is_off(&value, &None, true), Some(true));
        assert_eq!(is_off(&value, &None, false), Some(false));
    }

    #[test]
    fn a_value_that_was_deleted_reads_as_off() {
        let value = spec(true);
        assert_eq!(is_off(&value, &None, true), Some(false));
    }

    #[test]
    fn an_unknown_value_is_mixed() {
        let value = spec(false);
        assert_eq!(is_off(&value, &Some(RegistryData::Number(9)), false), None);
    }

    #[test]
    fn turning_a_key_based_tweak_off_deletes_its_key() {
        let value = spec(true);
        let change = change_for(&value, None, false);
        assert!(change.delete_key);
        assert_eq!(change.to, None);
        assert!(!change.delete_value);
    }

    #[test]
    fn turning_a_plain_value_off_writes_the_off_value() {
        let value = spec(false);
        let change = change_for(&value, Some(RegistryData::Number(1)), false);
        assert!(!change.delete_key);
        assert_eq!(change.to, Some(RegistryData::Number(0)));
    }

    #[test]
    fn apply_and_restore_puts_a_custom_value_back() {
        let path = format!("Software\\W1ndOwS\\Test-{}", std::process::id());
        let value = RegistryValue {
            hive: RegistryHive::HKCU,
            path,
            name: "Value".into(),
            value_type: RegistryValueType::Dword,
            on: RegistryData::Number(1),
            off: RegistryData::Number(0),
            delete_when_off: false,
            delete_key_when_off: false,
        };
        let tweak = Tweak {
            id: "test.restore".into(),
            title: "Restore test".into(),
            requires_elevation: false,
            default_enabled: false,
            action: Action::Registry {
                values: vec![value.clone()],
            },
        };

        let _ = delete_key(&value);
        write_value(&value, &RegistryData::Number(7)).unwrap();
        let preview = apply_checked(&tweak, true).unwrap();
        assert_eq!(read_value(&value).unwrap(), Some(RegistryData::Number(1)));

        restore_changes(&tweak, &preview.changes).unwrap();
        assert_eq!(read_value(&value).unwrap(), Some(RegistryData::Number(7)));

        let _ = delete_key(&value);
    }
}
