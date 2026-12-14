//! Read-only system insights. Each PowerShell script is a constant in this file and
//! returns JSON built with `ConvertTo-Json`, so the Rust side never parses console prose
//! except for winget's documented table.

use crate::commands::{self, UpdateInfo};
use serde::{Deserialize, Serialize};
use serde_json::Value;

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct OsInfo {
    pub caption: String,
    pub version: String,
    pub build: String,
    pub last_boot: String,
    pub free_memory_bytes: u64,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct CpuInfo {
    pub name: String,
    pub cores: u32,
    pub logical_processors: u32,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct DiskInfo {
    pub name: String,
    pub label: String,
    pub total_bytes: u64,
    pub free_bytes: u64,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct GpuInfo {
    pub name: String,
    pub driver_version: String,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct SystemSummary {
    pub os: OsInfo,
    pub cpu: CpuInfo,
    pub memory_bytes: u64,
    pub manufacturer: String,
    pub model: String,
    pub disks: Vec<DiskInfo>,
    pub graphics: Vec<GpuInfo>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct StartupApp {
    pub name: String,
    pub command: String,
    pub location: String,
    pub user: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateCheck {
    pub status: String,
    pub updates: Vec<UpdateInfo>,
    pub message: String,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct EventEntry {
    pub time: String,
    pub level: String,
    pub source: String,
    pub message: String,
}

const SYSTEM_SCRIPT: &str = r#"
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$os = Get-CimInstance Win32_OperatingSystem
$cs = Get-CimInstance Win32_ComputerSystem
$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
$gpus = @(Get-CimInstance Win32_VideoController -ErrorAction SilentlyContinue |
  Where-Object { -not [string]::IsNullOrWhiteSpace($_.Name) } |
  ForEach-Object {
    [pscustomobject]@{
      name = [string]$_.Name
      driverVersion = [string]$_.DriverVersion
    }
  })
$disks = @(Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" -ErrorAction SilentlyContinue)
[pscustomobject]@{
  os = [pscustomobject]@{
    caption = [string]$os.Caption
    version = [string]$os.Version
    build = [string]$os.BuildNumber
    lastBoot = $os.LastBootUpTime.ToString('o')
    freeMemoryBytes = [int64]$os.FreePhysicalMemory * 1024
  }
  cpu = [pscustomobject]@{
    name = [string]$cpu.Name
    cores = [int]$cpu.NumberOfCores
    logicalProcessors = [int]$cpu.NumberOfLogicalProcessors
  }
  memoryBytes = [int64]$cs.TotalPhysicalMemory
  manufacturer = [string]$cs.Manufacturer
  model = [string]$cs.Model
  disks = @($disks | ForEach-Object {
    [pscustomobject]@{
      name = [string]$_.DeviceID
      label = [string]$_.VolumeName
      totalBytes = [int64]$_.Size
      freeBytes = [int64]$_.FreeSpace
    }
  })
  graphics = @($gpus)
} | ConvertTo-Json -Depth 6 -Compress
"#;

const STARTUP_SCRIPT: &str = r#"
$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$items = @(Get-CimInstance Win32_StartupCommand | ForEach-Object {
  [pscustomobject]@{
    name = [string]$_.Name
    command = [string]$_.Command
    location = [string]$_.Location
    user = [string]$_.User
  }
})
ConvertTo-Json -InputObject $items -Depth 4 -Compress
"#;

const EVENTS_SCRIPT: &str = r#"
$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$events = @(Get-WinEvent -FilterHashtable @{ LogName = 'System'; Level = 1, 2, 3 } -MaxEvents 6 |
  ForEach-Object {
    [pscustomobject]@{
      time = $_.TimeCreated.ToString('o')
      level = [string]$_.LevelDisplayName
      source = [string]$_.ProviderName
      message = ([string]$_.Message).Replace("`r", " ").Replace("`n", " ")
    }
  })
ConvertTo-Json -InputObject $events -Depth 4 -Compress
"#;

fn clean(text: &str) -> &str {
    text.trim().trim_start_matches('\u{feff}')
}

fn parse_list<T: for<'de> Deserialize<'de>>(text: &str) -> Vec<T> {
    let value: Value = match serde_json::from_str(clean(text)) {
        Ok(value) => value,
        Err(_) => return Vec::new(),
    };
    match value {
        Value::Array(items) => items
            .into_iter()
            .filter_map(|item| serde_json::from_value(item).ok())
            .collect(),
        Value::Null => Vec::new(),
        other => serde_json::from_value(other).ok().into_iter().collect(),
    }
}

pub fn system_summary() -> Result<SystemSummary, String> {
    let raw = commands::powershell(SYSTEM_SCRIPT)?;
    serde_json::from_str(clean(&raw)).map_err(|error| {
        format!("Windows returned system information TOpSide could not read: {error}")
    })
}

pub fn startup_apps() -> Result<Vec<StartupApp>, String> {
    let raw = commands::powershell(STARTUP_SCRIPT)?;
    let mut apps = parse_list::<StartupApp>(&raw);
    apps.retain(|app| !app.name.trim().is_empty());
    apps.sort_by_key(|app| app.name.to_lowercase());
    Ok(apps)
}

pub fn recent_events() -> Result<Vec<EventEntry>, String> {
    let raw = commands::powershell(EVENTS_SCRIPT)?;
    let mut events = parse_list::<EventEntry>(&raw);
    for event in &mut events {
        let cleaned: String = event
            .message
            .split_whitespace()
            .collect::<Vec<_>>()
            .join(" ");
        event.message = if cleaned.chars().count() > 320 {
            let mut short: String = cleaned.chars().take(317).collect();
            short.push_str("...");
            short
        } else {
            cleaned
        };
    }
    Ok(events)
}

pub fn check_updates() -> UpdateCheck {
    match commands::winget_upgrade() {
        Err(message) => UpdateCheck {
            status: "unavailable".into(),
            updates: Vec::new(),
            message,
        },
        Ok(run) => {
            let updates = commands::parse_winget_upgrades(&run.output);
            if !updates.is_empty() {
                let count = updates.len();
                return UpdateCheck {
                    status: "ok".into(),
                    updates,
                    message: format!(
                        "{count} app{} can be updated.",
                        if count == 1 { "" } else { "s" }
                    ),
                };
            }

            let lower = run.output.to_lowercase();
            if lower.contains("no installed package found")
                || lower.contains("no applicable upgrade")
                || lower.contains("no updated package")
            {
                return UpdateCheck {
                    status: "ok".into(),
                    updates: Vec::new(),
                    message: "Every app winget can check is up to date.".into(),
                };
            }

            if run.success {
                UpdateCheck {
                    status: "ok".into(),
                    updates: Vec::new(),
                    message: "Every app winget can check is up to date.".into(),
                }
            } else {
                let detail = run
                    .output
                    .lines()
                    .find(|line| !line.trim().is_empty())
                    .unwrap_or("winget returned an error.")
                    .trim()
                    .to_string();
                UpdateCheck {
                    status: "error".into(),
                    updates: Vec::new(),
                    message: detail,
                }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_missing_value_does_not_break_a_summary() {
        let summary: SystemSummary = serde_json::from_str(r#"{"os":{"caption":"Windows 11"}}"#)
            .expect("partial summary");
        assert_eq!(summary.os.caption, "Windows 11");
        assert_eq!(summary.memory_bytes, 0);
        assert!(summary.disks.is_empty());
        assert!(summary.graphics.is_empty());
    }

    #[test]
    fn every_graphics_adapter_is_kept() {
        let raw = r#"{"graphics":[
            {"name":"AMD Radeon(TM) 610M","driverVersion":"32.0.21030.2001"},
            {"name":"NVIDIA GeForce RTX 4070","driverVersion":"32.0.15.7283"}
        ]}"#;
        let summary: SystemSummary = serde_json::from_str(raw).expect("two adapters");

        assert_eq!(summary.graphics.len(), 2);
        assert_eq!(summary.graphics[0].name, "AMD Radeon(TM) 610M");
        assert_eq!(summary.graphics[1].driver_version, "32.0.15.7283");
    }

    #[test]
    fn a_single_startup_app_is_read_as_a_list() {
        let raw = r#"{"name":"OneDrive","command":"OneDrive.exe","location":"Run","user":"Ian"}"#;
        let apps = parse_list::<StartupApp>(raw);
        assert_eq!(apps.len(), 1);
        assert_eq!(apps[0].name, "OneDrive");
    }

    #[test]
    fn a_utf8_bom_is_ignored() {
        let raw = "\u{feff}[]";
        assert!(parse_list::<StartupApp>(raw).is_empty());
    }

    #[test]
    fn an_empty_event_list_is_read_as_a_list() {
        assert!(parse_list::<EventEntry>("[]").is_empty());
    }
}
