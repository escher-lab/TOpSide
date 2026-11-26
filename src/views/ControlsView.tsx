import { Button } from "@ui-sdk/react/button"
import { groupLabels, groupOrder, tweaks } from "../lib/catalog"
import type { DetailLevel, Tweak, TweakGroup, TweakState } from "../lib/types"
import { TweakRow } from "../components/TweakRow"

const groupNotes: Record<TweakGroup, string> = {
  explorer: "Changes that take effect the next time File Explorer refreshes or you sign in.",
  privacy: "What Windows shares and remembers. Microsoft account settings may need a sign-in to catch up.",
  startup: "What runs when you sign in. W1ndOwS reads this list and leaves it alone.",
  power: "How Windows balances performance and battery. These are machine-wide and need administrator approval.",
}

export function ControlsView({
  states,
  detail,
  loading,
  error,
  onRetry,
  onRequestChange,
}: {
  states: Record<string, TweakState>
  detail: DetailLevel
  loading: boolean
  error: string | null
  onRetry: () => void
  onRequestChange: (tweak: Tweak, enabled: boolean) => void
}) {
  return (
    <>
      <div className="page-head">
        <div>
          <h2>Controls</h2>
          <p>
            Plain-English switches for Windows settings. Each one shows the exact
            registry change behind it, and every change can be undone.
          </p>
        </div>
      </div>

      {error && (
        <div className="banner banner-negative" role="alert">
          <div>
            <strong>Could not read the current settings.</strong>
            <p>{error}</p>
          </div>
          <Button className="btn" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}

      {groupOrder.map((group) => {
        const groupTweaks = tweaks.filter((tweak) => tweak.group === group)
        if (groupTweaks.length === 0) return null
        return (
          <section className="control-group" key={group}>
            <h2>{groupLabels[group]}</h2>
            <p className="group-note">{groupNotes[group]}</p>
            <div className="control-list">
              {groupTweaks.map((tweak) => (
                <TweakRow
                  key={tweak.id}
                  tweak={tweak}
                  state={states[tweak.id]}
                  detail={detail}
                  busy={loading}
                  onRequestChange={onRequestChange}
                />
              ))}
            </div>
          </section>
        )
      })}
    </>
  )
}
