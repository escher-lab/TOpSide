import { tweakById, tweaks } from "./catalog"
import type {
  ApplyResult,
  EventEntry,
  HistoryEntry,
  PreviewChange,
  StartupApp,
  SystemSummary,
  TweakPreview,
  TweakState,
  UpdateCheck,
  ValueState,
} from "./types"

const initiallyEnabled: Record<string, boolean> = Object.fromEntries(
  tweaks.map((tweak) => [tweak.id, tweak.defaultEnabled]),
)

let enabledById = new Map(Object.entries(initiallyEnabled))
let history: HistoryEntry[] = []
let nextHistoryId = 1

const demoSystem: SystemSummary = {
  os: {
    caption: "Microsoft Windows 11 Pro",
    version: "10.0.26100",
    build: "26100",
    lastBoot: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    freeMemoryBytes: 9.4 * 1024 ** 3,
  },
  cpu: {
    name: "AMD Ryzen 7 7800X3D 8-Core Processor",
    cores: 8,
    logicalProcessors: 16,
  },
  memoryBytes: 32 * 1024 ** 3,
  manufacturer: "ASUS",
  model: "System Product Name",
  disks: [
    { name: "C:", label: "Windows", totalBytes: 931 * 1024 ** 3, freeBytes: 112 * 1024 ** 3 },
    { name: "D:", label: "Data", totalBytes: 1863 * 1024 ** 3, freeBytes: 1140 * 1024 ** 3 },
  ],
  graphics: [
    {
      name: "NVIDIA GeForce RTX 4070",
      driverVersion: "32.0.15.7283",
    },
  ],
}

const demoStartup: StartupApp[] = [
  {
    name: "Microsoft Teams",
    command: "C:\\Users\\Ian\\AppData\\Local\\Microsoft\\Teams\\Update.exe --processStart Teams.exe",
    location: "Startup folder",
    user: "Ian",
  },
  {
    name: "OneDrive",
    command: "\"C:\\Users\\Ian\\AppData\\Local\\Microsoft\\OneDrive\\OneDrive.exe\" /background",
    location: "HKU\\S-1-5-21-...\\Software\\Microsoft\\Windows\\CurrentVersion\\Run",
    user: "Ian",
  },
  {
    name: "Spotify",
    command: "C:\\Users\\Ian\\AppData\\Roaming\\Spotify\\Spotify.exe --autostart",
    location: "Startup folder",
    user: "Ian",
  },
  {
    name: "Steam",
    command: "\"C:\\Program Files (x86)\\Steam\\steam.exe\" -silent",
    location: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run",
    user: "All users",
  },
]

const demoUpdates: UpdateCheck = {
  status: "ok",
  message: "Preview data. Run the desktop app to query winget on this PC.",
  updates: [
    { name: "7-Zip", id: "7zip.7zip", version: "24.09", available: "25.01", source: "winget" },
    { name: "Microsoft PowerToys", id: "Microsoft.PowerToys", version: "0.87.1", available: "0.88.0", source: "winget" },
    { name: "Mozilla Firefox", id: "Mozilla.Firefox", version: "133.0", available: "134.0.1", source: "winget" },
    { name: "Visual Studio Code", id: "Microsoft.VisualStudioCode", version: "1.95.3", available: "1.96.0", source: "winget" },
  ],
}

const demoEvents: EventEntry[] = [
  {
    time: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
    level: "Warning",
    source: "Disk",
    message: "A disk reported a delayed write. This can happen when a drive is busy; check its health if it repeats.",
  },
  {
    time: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    level: "Error",
    source: "Application Error",
    message: "A preview application stopped responding and was closed by Windows. Preview data.",
  },
  {
    time: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    level: "Information",
    source: "Kernel-General",
    message: "The operating system started. This is the boot that followed the last update.",
  },
]

function buildValues(tweakId: string, enabled: boolean): ValueState[] {
  const tweak = tweakById(tweakId)
  if (!tweak) return []
  return tweak.action.values.map((value) => {
    const removed = !enabled && (value.deleteWhenOff || value.deleteKeyWhenOff)
    return {
      hive: value.hive,
      path: value.path,
      name: value.name,
      type: value.type,
      current: enabled ? value.on : removed ? null : value.off,
      on: value.on,
      off: value.off,
      exists: !removed,
    }
  })
}

function changesFor(tweakId: string, enabled: boolean): PreviewChange[] {
  const tweak = tweakById(tweakId)
  if (!tweak) return []
  return tweak.action.values.map((value) => ({
    hive: value.hive,
    path: value.path,
    name: value.name,
    type: value.type,
    from: !enabled
      ? value.on
      : value.deleteWhenOff || value.deleteKeyWhenOff
        ? null
        : value.off,
    to: value.deleteKeyWhenOff && !enabled ? null : enabled ? value.on : value.off,
    deleteValue: !enabled && value.deleteWhenOff,
    deleteKey: !enabled && value.deleteKeyWhenOff,
  }))
}

export const demo = {
  async getSystemSummary(): Promise<SystemSummary> {
    return demoSystem
  },

  async getStartupApps(): Promise<StartupApp[]> {
    return demoStartup
  },

  async getRecentEvents(): Promise<EventEntry[]> {
    return demoEvents
  },

  async checkAppUpdates(): Promise<UpdateCheck> {
    return demoUpdates
  },

  async readTweaks(ids: string[]): Promise<TweakState[]> {
    return ids.map((id) => {
      const enabled = enabledById.get(id) ?? false
      return {
        id,
        enabled,
        mixed: false,
        values: buildValues(id, enabled),
      }
    })
  },

  async previewTweak(id: string, enabled: boolean): Promise<TweakPreview> {
    return { id, enabled, changes: changesFor(id, enabled) }
  },

  async applyTweak(id: string, enabled: boolean): Promise<ApplyResult> {
    const tweak = tweakById(id)
    if (!tweak) throw new Error(`Unknown tweak: ${id}`)
    const previous = enabledById.get(id) ?? false
    const changes = tweak.action.values.map((value) => ({
      hive: value.hive,
      path: value.path,
      name: value.name,
      type: value.type,
      from: previous ? value.on : value.deleteKeyWhenOff ? null : value.off,
      to: value.deleteKeyWhenOff && !enabled ? null : enabled ? value.on : value.off,
      deleteValue: !enabled && value.deleteWhenOff,
      deleteKey: !enabled && value.deleteKeyWhenOff,
    }))
    enabledById.set(id, enabled)
    const entry: HistoryEntry = {
      id: nextHistoryId++,
      tweakId: id,
      title: tweak.title,
      enabled,
      at: Date.now(),
      changes,
      reverted: false,
    }
    history = [entry, ...history]
    return { tweakId: id, enabled, changes, historyId: entry.id }
  },

  async revertTweak(historyId: number): Promise<ApplyResult> {
    const entry = history.find((item) => item.id === historyId)
    if (!entry) throw new Error(`Unknown history entry: ${historyId}`)
    if (entry.reverted) throw new Error("That change was already undone")
    const newer = history.some(
      (item) =>
        item.tweakId === entry.tweakId && !item.reverted && item.id > entry.id,
    )
    if (newer) throw new Error("Undo the newer change to this setting first")
    const restored = !entry.enabled
    enabledById.set(entry.tweakId, restored)
    history = history.map((item) =>
      item.id === historyId ? { ...item, reverted: true } : item,
    )
    return {
      tweakId: entry.tweakId,
      enabled: restored,
      changes: entry.changes,
      historyId: entry.id,
    }
  },

  async getHistory(): Promise<HistoryEntry[]> {
    return history
  },

  reset(): void {
    enabledById = new Map(Object.entries(initiallyEnabled))
    history = []
    nextHistoryId = 1
  },
}
