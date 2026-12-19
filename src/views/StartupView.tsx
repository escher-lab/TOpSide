import { RefreshCw } from "lucide-react"
import { Button } from "@ui-sdk/react/button"
import { useLoad } from "../hooks/useLoad"
import { getStartupApps } from "../lib/ipc"

export function StartupView() {
  const { data, error, loading, reload } = useLoad(getStartupApps)

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Startup</h2>
          <p>
            Everything Windows starts when you sign in, from the registry and
            your Startup folder. This page is read-only for now.
          </p>
        </div>
      </div>

      <div className="banner banner-warning">
        <span>
          TOpSide does not disable startup apps yet. Use Task Manager &gt;
          Startup apps to turn one off; this list is here so nothing starts
          without you knowing.
        </span>
      </div>

      {loading && (
        <div className="loading" role="status">
          <RefreshCw size={16} aria-hidden="true" />
          Reading startup apps…
        </div>
      )}

      {error && (
        <div className="banner banner-negative" role="alert">
          <div>
            <strong>Could not read startup apps.</strong>
            <p>{error}</p>
          </div>
          <Button className="btn" onClick={reload}>
            Try again
          </Button>
        </div>
      )}

      {data && data.length === 0 && (
        <div className="empty pattern-blocks">
          <h3>Nothing starts with Windows</h3>
          <p>Windows did not report any startup entries for this account.</p>
        </div>
      )}

      {data && data.length > 0 && (
        <div className="table-scroll">
          <table className="table startup-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Where it starts from</th>
                <th scope="col">Command</th>
              </tr>
            </thead>
            <tbody>
              {data.map((app, index) => (
                <tr key={`${app.name}-${index}`}>
                  <td>
                    <strong>{app.name}</strong>
                    <div className="muted">{app.user}</div>
                  </td>
                  <td>{app.location}</td>
                  <td>
                    <code className="startup-command">{app.command}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
