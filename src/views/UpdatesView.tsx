import { RefreshCw } from "lucide-react"
import { Button } from "@ui-sdk/react/button"
import { useLoad } from "../hooks/useLoad"
import { checkAppUpdates } from "../lib/ipc"

export function UpdatesView() {
  const { data, error, loading, reload } = useLoad(checkAppUpdates)

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Updates</h2>
          <p>
            A read-only check of installed apps that winget knows about. TOpSide
            does not install updates for you.
          </p>
        </div>
      </div>

      <div className="toolbar-inline">
        <Button className="btn" onClick={reload} pendingAnnouncement="Checking for updates…">
          <RefreshCw size={15} aria-hidden="true" />
          Check again
        </Button>
      </div>

      {loading && (
        <div className="loading" role="status">
          <RefreshCw size={16} aria-hidden="true" />
          Asking winget…
        </div>
      )}

      {error && (
        <div className="banner banner-negative" role="alert">
          <div>
            <strong>Could not check for updates.</strong>
            <p>{error}</p>
          </div>
          <Button className="btn" onClick={reload}>
            Try again
          </Button>
        </div>
      )}

      {data && (
        <>
          <p className="muted">{data.message}</p>

          {data.status !== "ok" && (
            <div className="banner banner-warning" role="status">
              <span>
                The update check is {data.status === "unavailable" ? "unavailable" : "not working"}.
                {data.status === "unavailable"
                  ? " Install or repair App Installer to use winget."
                  : " Nothing was changed on this PC."}
              </span>
            </div>
          )}

          {data.status === "ok" && data.updates.length === 0 && (
            <div className="empty pattern-blocks">
              <h3>Everything looks up to date</h3>
              <p>winget did not find an installed app with a newer version.</p>
            </div>
          )}

          {data.updates.length > 0 && (
            <div className="table-scroll">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">App</th>
                    <th scope="col">Package</th>
                    <th scope="col">Installed</th>
                    <th scope="col">Available</th>
                    <th scope="col">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {data.updates.map((update) => (
                    <tr key={update.id}>
                      <td>
                        <strong>{update.name}</strong>
                      </td>
                      <td>
                        <code className="package-id">{update.id}</code>
                      </td>
                      <td>{update.version}</td>
                      <td>{update.available}</td>
                      <td>{update.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  )
}
