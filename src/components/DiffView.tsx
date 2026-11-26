import { describeChange, registryLocation } from "../lib/changes"
import type { PreviewChange } from "../lib/types"

export function DiffView({
  changes,
  empty = "No registry values change.",
}: {
  changes: PreviewChange[]
  empty?: string
}) {
  if (changes.length === 0) {
    return <p className="muted">{empty}</p>
  }

  return (
    <div className="diff" role="list" aria-label="Registry changes">
      {changes.map((change, index) => (
        <div
          className="diff-row"
          role="listitem"
          key={`${change.hive}-${change.path}-${change.name}-${index}`}
        >
          <div>
            <div className="diff-where">
              {registryLocation(change.hive, change.path, change.name)}
            </div>
            <div className="diff-kind muted">
              {change.type.toUpperCase()}
              {change.deleteKey
                ? " · the key is removed"
                : change.deleteValue
                  ? " · the value is removed"
                  : ""}
            </div>
          </div>
          <div className="diff-change">{describeChange(change)}</div>
        </div>
      ))}
    </div>
  )
}
