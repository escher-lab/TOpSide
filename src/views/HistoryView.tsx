import { RefreshCw, Undo2 } from "lucide-react"
import { Button } from "@ui-sdk/react/button"
import { useLoad } from "../hooks/useLoad"
import { formatDateTime } from "../lib/format"
import { getHistory } from "../lib/ipc"
import type { AppTab } from "../lib/tabs"
import type { HistoryEntry } from "../lib/types"

export function HistoryView({
  version,
  onRevert,
  onOpenTab,
}: {
  version: number
  onRevert: (entry: HistoryEntry) => void
  onOpenTab: (tab: AppTab) => void
}) {
  const { data, error, loading, reload } = useLoad(getHistory)

  // Only the newest applied change to a setting can be undone: an older undo would
  // silently overwrite the newer one, which history would still call applied.
  const newestApplied = new Map<string, number>()
  for (const entry of data ?? []) {
    if (entry.reverted) continue
    const current = newestApplied.get(entry.tweakId)
    if (current === undefined || entry.id > current) {
      newestApplied.set(entry.tweakId, entry.id)
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h2>History</h2>
          <p>
            Every change TOpSide has made on this PC, newest first. Undo puts the
            previous registry values back; the entry stays here, marked as undone.
            If a setting changed more than once, undo the newest change first.
          </p>
        </div>
      </div>

      {loading && (
        <div className="loading" role="status">
          <RefreshCw size={16} aria-hidden="true" />
          Reading local history…
        </div>
      )}

      {error && (
        <div className="banner banner-negative" role="alert">
          <div>
            <strong>Could not read history.</strong>
            <p>{error}</p>
          </div>
          <Button className="btn" onClick={reload}>
            Try again
          </Button>
        </div>
      )}

      {data && data.length === 0 && (
        <div className="empty pattern-blocks">
          <h3>No changes yet</h3>
          <p>
            Apply a control and it appears here with the exact registry values
            that changed.
          </p>
          <Button className="btn" onClick={() => onOpenTab("controls")}>
            Open controls
          </Button>
        </div>
      )}

      {data && data.length > 0 && (
        <div className="table-scroll" data-history-version={version}>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">When</th>
                <th scope="col">Setting</th>
                <th scope="col">Change</th>
                <th scope="col">Status</th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((entry) => {
                const blocked =
                  !entry.reverted && newestApplied.get(entry.tweakId) !== entry.id
                return (
                  <tr key={entry.id}>
                    <td className="time">
                      <time dateTime={new Date(entry.at).toISOString()}>
                        {formatDateTime(entry.at)}
                      </time>
                    </td>
                    <td>
                      <strong>{entry.title}</strong>
                      <div className="muted">{entry.tweakId}</div>
                    </td>
                    <td>{entry.enabled ? "Turned on" : "Turned off"}</td>
                    <td>
                      <span className="history-state">
                        {entry.reverted ? "Undone" : "Applied"}
                      </span>
                    </td>
                    <td>
                      <Button
                        className="btn btn-sm"
                        disabled={entry.reverted || blocked}
                        onClick={() => onRevert(entry)}
                      >
                        <Undo2 size={14} aria-hidden="true" />
                        Undo
                      </Button>
                      {blocked && (
                        <div className="muted">Undo the newer change first</div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
