mod catalog;
mod commands;
mod diagnostics;
mod history;
mod registry;

use history::{History, HistoryEntry};
use serde::Serialize;
use std::sync::Mutex;
use tauri::State;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct ApplyResult {
    tweak_id: String,
    enabled: bool,
    changes: Vec<registry::PreviewChange>,
    history_id: u64,
}

struct AppState {
    history: Mutex<History>,
}

fn tweak_or_error(id: &str) -> Result<&'static catalog::Tweak, String> {
    catalog::tweak(id).ok_or_else(|| format!("Unknown tweak id: {id}"))
}

#[tauri::command]
fn get_system_summary() -> Result<diagnostics::SystemSummary, String> {
    diagnostics::system_summary()
}

#[tauri::command]
fn get_startup_apps() -> Result<Vec<diagnostics::StartupApp>, String> {
    diagnostics::startup_apps()
}

#[tauri::command]
fn get_recent_events() -> Result<Vec<diagnostics::EventEntry>, String> {
    diagnostics::recent_events()
}

#[tauri::command]
fn check_app_updates() -> diagnostics::UpdateCheck {
    diagnostics::check_updates()
}

#[tauri::command]
fn read_tweaks(ids: Vec<String>) -> Result<Vec<registry::TweakState>, String> {
    if ids.len() > 100 {
        return Err("Too many tweak ids in one request.".into());
    }
    let mut states = Vec::with_capacity(ids.len());
    for id in ids {
        states.push(registry::read(tweak_or_error(&id)?)?);
    }
    Ok(states)
}

#[tauri::command]
fn preview_tweak(id: String, enabled: bool) -> Result<registry::TweakPreview, String> {
    registry::preview(tweak_or_error(&id)?, enabled)
}

#[tauri::command]
fn apply_tweak(
    id: String,
    enabled: bool,
    state: State<'_, AppState>,
) -> Result<ApplyResult, String> {
    let tweak = tweak_or_error(&id)?;
    let preview = registry::apply_checked(tweak, enabled)?;

    let recorded = {
        let mut history = state
            .history
            .lock()
            .map_err(|_| "The local history is unavailable.".to_string())?;
        history.record(&tweak.id, &tweak.title, enabled, preview.changes.clone())
    };

    match recorded {
        Ok(entry) => Ok(ApplyResult {
            tweak_id: tweak.id.clone(),
            enabled,
            changes: preview.changes,
            history_id: entry.id,
        }),
        Err(error) => {
            let _ = registry::restore_changes(tweak, &preview.changes);
            Err(error)
        }
    }
}

#[tauri::command]
fn revert_tweak(history_id: u64, state: State<'_, AppState>) -> Result<ApplyResult, String> {
    let entry: HistoryEntry = {
        let history = state
            .history
            .lock()
            .map_err(|_| "The local history is unavailable.".to_string())?;
        history
            .find(history_id)
            .ok_or_else(|| "That history entry no longer exists.".to_string())?
    };
    if entry.reverted {
        return Err("That change was already undone.".into());
    }

    let tweak = tweak_or_error(&entry.tweak_id)?;

    let newer_change = {
        let history = state
            .history
            .lock()
            .map_err(|_| "The local history is unavailable.".to_string())?;
        history.has_newer_applied(&entry.tweak_id, entry.id)
    };
    if newer_change {
        return Err("Undo the newer change to this setting first.".into());
    }

    registry::restore_changes(tweak, &entry.changes)?;

    let marked = {
        let mut history = state
            .history
            .lock()
            .map_err(|_| "The local history is unavailable.".to_string())?;
        history.mark_reverted(history_id)
    };

    if let Err(error) = marked {
        return Err(match registry::restore_applied(tweak, &entry.changes) {
            Ok(()) => format!("{error} The change was put back in place, so nothing is half-done."),
            Err(reapply) => format!(
                "{error} The setting could not be put back in place: {reapply} Check it before relying on it."
            ),
        });
    }

    Ok(ApplyResult {
        tweak_id: tweak.id.clone(),
        enabled: !entry.enabled,
        changes: entry.changes,
        history_id,
    })
}

#[tauri::command]
fn get_history(state: State<'_, AppState>) -> Result<Vec<HistoryEntry>, String> {
    state
        .history
        .lock()
        .map(|history| history.entries())
        .map_err(|_| "The local history is unavailable.".to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState {
            history: Mutex::new(History::load()),
        })
        .invoke_handler(tauri::generate_handler![
            get_system_summary,
            get_startup_apps,
            get_recent_events,
            check_app_updates,
            read_tweaks,
            preview_tweak,
            apply_tweak,
            revert_tweak,
            get_history
        ])
        .run(tauri::generate_context!())
        .expect("error while running W1ndOwS");
}
