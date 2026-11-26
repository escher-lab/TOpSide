import type { PreviewChange, RegistryHive } from "./types"

export function registryLocation(
  hive: RegistryHive,
  path: string,
  name: string,
): string {
  return `${hive}\\${path}${name ? `\\${name}` : " (default value)"}`
}

function show(value: number | string | null): string {
  if (value === null) return "not set"
  if (value === "") return "empty"
  return String(value)
}

export function describeChange(change: PreviewChange): string {
  if (change.deleteKey) return "Remove key"
  if (change.deleteValue) return "Remove value"
  return `${show(change.from)} → ${show(change.to)}`
}

/** The change that puts a recorded edit back the way it was, for display only. */
export function reversedChanges(changes: PreviewChange[]): PreviewChange[] {
  return changes.map((change) => ({
    ...change,
    from: change.to,
    to: change.from,
    deleteValue: false,
    deleteKey: false,
  }))
}
