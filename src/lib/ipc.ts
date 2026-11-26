import { invoke } from "@tauri-apps/api/core"
import { demo } from "./demo"
import type {
  ApplyResult,
  EventEntry,
  HistoryEntry,
  StartupApp,
  SystemSummary,
  TweakPreview,
  TweakState,
  UpdateCheck,
} from "./types"

export function isTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window
}

function call<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  if (!isTauri()) {
    throw new Error("No desktop backend")
  }
  return invoke<T>(command, args)
}

async function fallback<T>(command: () => Promise<T>, preview: () => Promise<T>): Promise<T> {
  if (!isTauri()) return preview()
  try {
    return await command()
  } catch (error) {
    if (error instanceof Error && error.message === "No desktop backend") {
      return preview()
    }
    throw error
  }
}

export function getSystemSummary(): Promise<SystemSummary> {
  return fallback(() => call("get_system_summary"), () => demo.getSystemSummary())
}

export function getStartupApps(): Promise<StartupApp[]> {
  return fallback(() => call("get_startup_apps"), () => demo.getStartupApps())
}

export function getRecentEvents(): Promise<EventEntry[]> {
  return fallback(() => call("get_recent_events"), () => demo.getRecentEvents())
}

export function checkAppUpdates(): Promise<UpdateCheck> {
  return fallback(() => call("check_app_updates"), () => demo.checkAppUpdates())
}

export function readTweaks(ids: string[]): Promise<TweakState[]> {
  return fallback(() => call("read_tweaks", { ids }), () => demo.readTweaks(ids))
}

export function previewTweak(id: string, enabled: boolean): Promise<TweakPreview> {
  return fallback(
    () => call("preview_tweak", { id, enabled }),
    () => demo.previewTweak(id, enabled),
  )
}

export function applyTweak(id: string, enabled: boolean): Promise<ApplyResult> {
  return fallback(
    () => call("apply_tweak", { id, enabled }),
    () => demo.applyTweak(id, enabled),
  )
}

export function revertTweak(historyId: number): Promise<ApplyResult> {
  return fallback(
    () => call("revert_tweak", { historyId }),
    () => demo.revertTweak(historyId),
  )
}

export function getHistory(): Promise<HistoryEntry[]> {
  return fallback(() => call("get_history"), () => demo.getHistory())
}
