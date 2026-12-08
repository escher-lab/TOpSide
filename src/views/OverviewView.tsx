import { ArrowRight, HardDrive, RefreshCw } from "lucide-react"
import { Button } from "@ui-sdk/react/button"
import { getRecentEvents, getSystemSummary, checkAppUpdates } from "../lib/ipc"
import { formatBytes, formatDateTime, percent } from "../lib/format"
import type { AppTab } from "../lib/tabs"
import { useLoad } from "../hooks/useLoad"
import { InsightCard } from "../components/InsightCard"

export function OverviewView({
  onOpenTab,
  enabledCount,
  totalControls,
}: {
  onOpenTab: (tab: AppTab) => void
  enabledCount: number
  totalControls: number
}) {
  const { data, error, loading, reload } = useLoad(async () => {
    const [system, updates, events] = await Promise.all([
      getSystemSummary(),
      checkAppUpdates(),
      getRecentEvents(),
    ])
    return { system, updates, events }
  })

  if (loading) {
    return (
      <div className="loading" role="status">
        <RefreshCw size={16} aria-hidden="true" />
        Reading this PC…
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="banner banner-negative" role="alert">
        <div>
          <strong>Could not read this PC.</strong>
          <p>{error}</p>
        </div>
        <Button className="btn" onClick={reload}>
          Try again
        </Button>
      </div>
    )
  }

  const { system, updates, events } = data
  const totalStorage = system.disks.reduce((sum, disk) => sum + disk.totalBytes, 0)
  const freeStorage = system.disks.reduce((sum, disk) => sum + disk.freeBytes, 0)
  const memoryUsed = Math.max(0, system.memoryBytes - system.os.freeMemoryBytes)
  const updateCount = updates.updates.length
  const warningCount = events.filter((event) => /error|warning|critical/i.test(event.level)).length

  return (
    <>
      <div className="page-head">
        <div>
          <h2>This PC</h2>
          <p>
            A plain-English view of the machine in front of you. Nothing here leaves
            this computer.
          </p>
        </div>
      </div>

      <section className="tiles figures" aria-label="System figures">
        <div className="tile">
          <div className="label">Windows</div>
          <div className="value">{system.os.caption.replace("Microsoft ", "")}</div>
          <div className="sub">Build {system.os.build}</div>
        </div>
        <div className="tile">
          <div className="label">Processor</div>
          <div className="value">{system.cpu.cores} cores</div>
          <div className="sub">
            {system.cpu.logicalProcessors} threads · {system.cpu.name}
          </div>
        </div>
        <div className="tile">
          <div className="label">Memory free</div>
          <div className="value">{formatBytes(system.os.freeMemoryBytes)}</div>
          <div className="sub">of {formatBytes(system.memoryBytes)} usable</div>
        </div>
        <div className="tile">
          <div className="label">Storage free</div>
          <div className="value">{formatBytes(freeStorage)}</div>
          <div className="sub">
            of {formatBytes(totalStorage)} across {system.disks.length}{" "}
            {system.disks.length === 1 ? "drive" : "drives"}
          </div>
        </div>
      </section>

      <div className="section-head">
        <div>
          <h2>What needs attention</h2>
          <p>Figures first; each one has a sentence that says what it means.</p>
        </div>
      </div>

      <div className="insights">
        <InsightCard
          title="Storage"
          description="Space left on each drive. Windows slows down when the system drive fills up."
          value={`${percent(freeStorage, totalStorage)}% free`}
          sub={`${formatBytes(freeStorage)} available`}
        >
          <div className="disk-list">
            {system.disks.map((disk) => {
              const used = percent(disk.totalBytes - disk.freeBytes, disk.totalBytes)
              return (
                <div className="disk-row" key={disk.name}>
                  <div className="disk-name">
                    <HardDrive size={15} aria-hidden="true" />
                    <span>
                      {disk.name} {disk.label}
                    </span>
                  </div>
                  <div className="disk-figures">
                    {formatBytes(disk.freeBytes)} free of {formatBytes(disk.totalBytes)}
                  </div>
                  <div
                    className="meter"
                    role="img"
                    aria-label={`${disk.name} is ${used}% used`}
                  >
                    <i style={{ width: `${used}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </InsightCard>

        <InsightCard
          title="Memory"
          description="How much of the installed memory Windows and your apps are using right now."
          value={`${percent(memoryUsed, system.memoryBytes)}% used`}
          sub={`${formatBytes(system.os.freeMemoryBytes)} free`}
        >
          <div
            className="meter"
            role="img"
            aria-label={`Memory is ${percent(memoryUsed, system.memoryBytes)}% used`}
          >
            <i style={{ width: `${percent(memoryUsed, system.memoryBytes)}%` }} />
          </div>
        </InsightCard>

        <InsightCard
          title="App updates"
          description={updates.message || "Updates that winget can see for installed apps."}
          value={updates.status === "ok" ? `${updateCount}` : "—"}
          sub={
            updates.status === "ok"
              ? updateCount === 1
                ? "app has an update"
                : "apps have updates"
              : updates.status
          }
          tone={updateCount > 0 ? "warning" : "positive"}
          actions={
            <Button className="btn" onClick={() => onOpenTab("updates")}>
              Review updates
              <ArrowRight size={15} aria-hidden="true" />
            </Button>
          }
        />

        <InsightCard
          title="Controls"
          description="Settings TOpSide can change for your account, each with a visible registry change and a way back."
          value={`${enabledCount} of ${totalControls}`}
          sub="switches are on"
          actions={
            <Button className="btn" onClick={() => onOpenTab("controls")}>
              Open controls
              <ArrowRight size={15} aria-hidden="true" />
            </Button>
          }
        />
      </div>

      <div className="section-head">
        <div>
          <h2>Recent events</h2>
          <p>
            The last few warnings and errors Windows recorded
            {warningCount > 0 ? `; ${warningCount} match a warning or error level` : ""}.
          </p>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="empty">
          <h3>No recent events</h3>
          <p>Windows has not recorded a warning or error in the last day.</p>
        </div>
      ) : (
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">When</th>
                <th scope="col">Level</th>
                <th scope="col">Source</th>
                <th scope="col">What happened</th>
              </tr>
            </thead>
            <tbody>
              {events.slice(0, 6).map((event, index) => (
                <tr key={`${event.time}-${event.source}-${index}`}>
                  <td className="time">{formatDateTime(event.time)}</td>
                  <td>{event.level}</td>
                  <td>{event.source}</td>
                  <td>{event.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
