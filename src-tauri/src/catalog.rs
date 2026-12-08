//! The tweak catalog is the single source of truth for every setting TOpSide can
//! inspect or change. The frontend and this backend both load this one file, and the
//! backend resolves an id to a declarative registry action here. A caller never sends
//! a command, a registry path or a value.

use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::OnceLock;

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum RegistryHive {
    HKCU,
    HKLM,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum RegistryValueType {
    Dword,
    String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(untagged)]
pub enum RegistryData {
    Number(u32),
    Text(String),
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RegistryValue {
    pub hive: RegistryHive,
    pub path: String,
    pub name: String,
    #[serde(rename = "type")]
    pub value_type: RegistryValueType,
    pub on: RegistryData,
    pub off: RegistryData,
    pub delete_when_off: bool,
    pub delete_key_when_off: bool,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum Action {
    Registry { values: Vec<RegistryValue> },
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Tweak {
    pub id: String,
    pub title: String,
    pub requires_elevation: bool,
    pub default_enabled: bool,
    pub action: Action,
}

impl Tweak {
    pub fn registry_values(&self) -> &[RegistryValue] {
        match &self.action {
            Action::Registry { values } => values,
        }
    }

    pub fn needs_elevation(&self) -> bool {
        self.requires_elevation
            || self
                .registry_values()
                .iter()
                .any(|value| value.hive == RegistryHive::HKLM)
    }
}

#[derive(Debug, Clone, Deserialize)]
pub struct Catalog {
    /// Read by the catalog test; the interface never shows a version number.
    #[allow(dead_code)]
    pub version: u32,
    pub tweaks: Vec<Tweak>,
}

struct CatalogIndex {
    catalog: Catalog,
    by_id: HashMap<String, usize>,
}

static INDEX: OnceLock<CatalogIndex> = OnceLock::new();

fn index() -> &'static CatalogIndex {
    INDEX.get_or_init(|| {
        let catalog: Catalog = serde_json::from_str(include_str!("../../catalog/tweaks-catalog.json"))
            .expect("catalog/tweaks-catalog.json must match the catalog schema");
        let mut by_id = HashMap::new();
        for (position, tweak) in catalog.tweaks.iter().enumerate() {
            assert!(
                by_id.insert(tweak.id.clone(), position).is_none(),
                "catalog contains the duplicate tweak id {}",
                tweak.id
            );
        }
        CatalogIndex { catalog, by_id }
    })
}

#[cfg(test)]
pub fn catalog() -> &'static Catalog {
    &index().catalog
}

pub fn tweak(id: &str) -> Option<&'static Tweak> {
    index()
        .by_id
        .get(id)
        .map(|position| &index().catalog.tweaks[*position])
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_tweak_parses_and_has_a_unique_id() {
        let catalog = catalog();
        assert_eq!(catalog.version, 1);
        assert!(!catalog.tweaks.is_empty());
        for tweak in &catalog.tweaks {
            assert!(tweak.id.contains('.'), "{} has no dotted id", tweak.id);
            assert!(!tweak.registry_values().is_empty(), "{} has no action", tweak.id);
        }
    }

    #[test]
    fn elevation_is_declared_exactly_when_a_machine_wide_key_is_used() {
        for tweak in &catalog().tweaks {
            let touches_hklm = tweak
                .registry_values()
                .iter()
                .any(|value| value.hive == RegistryHive::HKLM);
            assert_eq!(
                tweak.requires_elevation, touches_hklm,
                "{} must set requiresElevation to match its hive",
                tweak.id
            );
        }
    }

    #[test]
    fn ids_resolve_to_the_same_tweak() {
        for entry in &catalog().tweaks {
            assert_eq!(tweak(entry.id.as_str()).map(|found| &found.id), Some(&entry.id));
        }
        assert!(tweak("privacy.does-not-exist").is_none());
    }
}
