export type Risk = "safe" | "sign-out" | "restart" | "advanced"
export type TweakGroup = "privacy" | "startup" | "explorer" | "power"
export type RegistryHive = "HKCU" | "HKLM"
export type RegistryValueType = "dword" | "string"
export type DetailLevel = "plain" | "technical"

export interface RegistryValue {
  hive: RegistryHive
  path: string
  name: string
  type: RegistryValueType
  on: number | string
  off: number | string
  deleteWhenOff: boolean
  deleteKeyWhenOff: boolean
}

export interface RegistryAction {
  kind: "registry"
  values: RegistryValue[]
}

export interface Tweak {
  id: string
  group: TweakGroup
  title: string
  summary: string
  explanation: string
  technical: string
  risk: Risk
  requiresElevation: boolean
  defaultEnabled: boolean
  action: RegistryAction
}

export interface Catalog {
  version: 1
  tweaks: Tweak[]
}

export interface ValueState {
  hive: RegistryHive
  path: string
  name: string
  type: RegistryValueType
  current: number | string | null
  on: number | string
  off: number | string
  exists: boolean
}

export interface TweakState {
  id: string
  enabled: boolean | null
  mixed: boolean
  values: ValueState[]
}

export interface PreviewChange {
  hive: RegistryHive
  path: string
  name: string
  type: RegistryValueType
  from: number | string | null
  to: number | string | null
  deleteValue: boolean
  deleteKey: boolean
}

export interface TweakPreview {
  id: string
  enabled: boolean
  changes: PreviewChange[]
}

export interface ApplyResult {
  tweakId: string
  enabled: boolean
  changes: PreviewChange[]
  historyId: number
}

export interface HistoryEntry {
  id: number
  tweakId: string
  title: string
  enabled: boolean
  at: number
  changes: PreviewChange[]
  reverted: boolean
}

export interface OsInfo {
  caption: string
  version: string
  build: string
  lastBoot: string
  freeMemoryBytes: number
}

export interface CpuInfo {
  name: string
  cores: number
  logicalProcessors: number
}

export interface DiskInfo {
  name: string
  label: string
  totalBytes: number
  freeBytes: number
}

export interface GpuInfo {
  name: string
  driverVersion: string
}

export interface SystemSummary {
  os: OsInfo
  cpu: CpuInfo
  memoryBytes: number
  manufacturer: string
  model: string
  disks: DiskInfo[]
  graphics: GpuInfo[]
}

export interface StartupApp {
  name: string
  command: string
  location: string
  user: string
}

export interface UpdateInfo {
  name: string
  id: string
  version: string
  available: string
  source: string
}

export interface UpdateCheck {
  status: "ok" | "unavailable" | "error"
  updates: UpdateInfo[]
  message: string
}

export interface EventEntry {
  time: string
  level: string
  source: string
  message: string
}
