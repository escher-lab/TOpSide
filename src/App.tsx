import { useCallback, useEffect, useState } from "react"
import { Button } from "@ui-sdk/react/button"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control"
import { Tabs, TabsList, TabsPanel, TabsTab, TabsTabIcon } from "@ui-sdk/react/tabs"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  createToaster,
} from "@ui-sdk/react/toast"
import {
  CheckCircle2,
  History,
  Info,
  LayoutDashboard,
  OctagonX,
  RefreshCw,
  Rocket,
  ShieldCheck,
  SlidersHorizontal,
  TriangleAlert,
} from "lucide-react"
import { tweakById, tweakIds, tweaks } from "./lib/catalog"
import { reversedChanges } from "./lib/changes"
import { errorMessage } from "./lib/errors"
import {
  applyTweak,
  isTauri,
  previewTweak,
  readTweaks,
  revertTweak,
} from "./lib/ipc"
import type { AppTab } from "./lib/tabs"
import { tabLabels } from "./lib/tabs"
import type { DetailLevel, HistoryEntry, Tweak, TweakState } from "./lib/types"
import ropeMark from "./assets/rope-mark.png"
import { AboutDialog } from "./components/AboutDialog"
import {
  ConfirmChangeDialog,
  type PendingChange,
} from "./components/ConfirmChangeDialog"
import { ControlsView } from "./views/ControlsView"
import { HistoryView } from "./views/HistoryView"
import { OverviewView } from "./views/OverviewView"
import { StartupView } from "./views/StartupView"
import { UpdatesView } from "./views/UpdatesView"

const tabOrder: AppTab[] = ["overview", "controls", "startup", "updates", "history"]

function TabIcon({ tab }: { tab: AppTab }) {
  const icons = {
    overview: LayoutDashboard,
    controls: SlidersHorizontal,
    startup: Rocket,
    updates: RefreshCw,
    history: History,
  } as const
  const Icon = icons[tab]
  return (
    <TabsTabIcon>
      <Icon size={15} aria-hidden="true" />
    </TabsTabIcon>
  )
}

export function App() {
  const [tab, setTab] = useState<AppTab>("overview")
  const [detail, setDetail] = useState<DetailLevel>("plain")
  const [states, setStates] = useState<Record<string, TweakState>>({})
  const [statesLoading, setStatesLoading] = useState(true)
  const [statesError, setStatesError] = useState<string | null>(null)
  const [pending, setPending] = useState<PendingChange | null>(null)
  const [confirmError, setConfirmError] = useState<string | null>(null)
  const [dataVersion, setDataVersion] = useState(0)
  const [historyVersion, setHistoryVersion] = useState(0)
  const [toaster] = useState(() => createToaster())

  const preview = !isTauri()

  const loadStates = useCallback(async () => {
    setStatesLoading(true)
    setStatesError(null)
    try {
      const read = await readTweaks(tweakIds)
      setStates(Object.fromEntries(read.map((state) => [state.id, state])))
    } catch (error) {
      setStatesError(errorMessage(error))
    } finally {
      setStatesLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadStates()
  }, [loadStates])

  const refreshAll = useCallback(() => {
    setDataVersion((version) => version + 1)
    setHistoryVersion((version) => version + 1)
    void loadStates()
  }, [loadStates])

  const requestChange = useCallback(
    async (tweak: Tweak, enabled: boolean) => {
      setConfirmError(null)
      try {
        const result = await previewTweak(tweak.id, enabled)
        setPending({ mode: "apply", tweak, enabled, changes: result.changes })
      } catch (error) {
        toaster.error(`Could not prepare ${tweak.title}`, {
          description: errorMessage(error),
        })
      }
    },
    [toaster],
  )

  const requestRevert = useCallback(
    (entry: HistoryEntry) => {
      const tweak = tweakById(entry.tweakId)
      if (!tweak) {
        toaster.error("That setting is no longer in the catalog.")
        return
      }
      setConfirmError(null)
      setPending({
        mode: "revert",
        tweak,
        enabled: !entry.enabled,
        changes: reversedChanges(entry.changes),
        historyId: entry.id,
      })
    },
    [toaster],
  )

  const confirmChange = useCallback(async () => {
    if (!pending) return
    setConfirmError(null)
    try {
      if (pending.mode === "apply") {
        await applyTweak(pending.tweak.id, pending.enabled)
        toaster.success(
          `${pending.tweak.title} is ${pending.enabled ? "on" : "off"}`,
          {
            description:
              "The exact registry change is now in History, where you can undo it.",
          },
        )
      } else if (pending.historyId !== undefined) {
        await revertTweak(pending.historyId)
        toaster.success(`${pending.tweak.title} was put back`, {
          description: "The change is marked as undone in History.",
        })
      }
      setPending(null)
      setHistoryVersion((version) => version + 1)
      setDataVersion((version) => version + 1)
      void loadStates()
    } catch (error) {
      const message = errorMessage(error)
      setConfirmError(message)
      throw error
    }
  }, [loadStates, pending, toaster])

  const cancelChange = useCallback(() => {
    setPending(null)
    setConfirmError(null)
  }, [])

  const enabledCount = tweaks.filter((tweak) => states[tweak.id]?.enabled === true).length

  return (
    <>
      <div className="app">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <header className="topbar">
          <div className="brand">
            <img
              className="brand-mark"
              src={ropeMark}
              alt=""
              width={40}
              height={40}
            />
            <div>
              <h1 className="brand-name">TOpSide</h1>
              <p className="brand-sub">Windows 11 companion</p>
            </div>
          </div>
          <div className="topbar-actions">
            <span className="local-note">
              <ShieldCheck size={15} aria-hidden="true" />
              Local only
            </span>
            <Button className="btn btn-sm" onClick={refreshAll}>
              <RefreshCw size={15} aria-hidden="true" />
              Refresh
            </Button>
            <AboutDialog />
          </div>
        </header>

        <Tabs
          className="main-tabs"
          value={tab}
          onValueChange={(next) => {
            if (next) setTab(next as AppTab)
          }}
        >
          <div className="toolbar">
            <TabsList aria-label="Sections" className="tabs-list">
              {tabOrder.map((value) => (
                <TabsTab key={value} value={value}>
                  <TabIcon tab={value} />
                  {tabLabels[value]}
                </TabsTab>
              ))}
            </TabsList>
            <Field className="detail-field">
              <FieldLabel className="segmented-label">Detail</FieldLabel>
              <SegmentedControl
                aria-label="Detail level"
                value={detail}
                onValueChange={(next) => {
                  if (next === "plain" || next === "technical") setDetail(next)
                }}
              >
                <SegmentedControlIndicator />
                <SegmentedControlItem value="plain">Plain</SegmentedControlItem>
                <SegmentedControlItem value="technical">Technical</SegmentedControlItem>
              </SegmentedControl>
            </Field>
          </div>

          <div className="content-scroll">
            <main className="content" id="main" tabIndex={-1}>
              {preview && (
                <div className="preview-banner" role="status">
                  <Info size={18} aria-hidden="true" />
                  <p>
                    <strong>Preview data.</strong> This is the browser view. Run{" "}
                    <code>npm run tauri dev</code> to read and change this PC.
                  </p>
                </div>
              )}

              <TabsPanel value="overview">
                <OverviewView
                  key={`overview-${dataVersion}`}
                  version={dataVersion}
                  onOpenTab={setTab}
                  enabledCount={enabledCount}
                  totalControls={tweaks.length}
                />
              </TabsPanel>

              <TabsPanel value="controls">
                <ControlsView
                  states={states}
                  detail={detail}
                  loading={statesLoading}
                  error={statesError}
                  onRetry={loadStates}
                  onRequestChange={requestChange}
                />
              </TabsPanel>

              <TabsPanel value="startup">
                <StartupView key={`startup-${dataVersion}`} />
              </TabsPanel>

              <TabsPanel value="updates">
                <UpdatesView key={`updates-${dataVersion}`} />
              </TabsPanel>

              <TabsPanel value="history">
                <HistoryView
                  key={`history-${historyVersion}`}
                  version={historyVersion}
                  onRevert={requestRevert}
                  onOpenTab={setTab}
                />
              </TabsPanel>
            </main>
          </div>
        </Tabs>
      </div>

      <ConfirmChangeDialog
        pending={pending}
        error={confirmError}
        onCancel={cancelChange}
        onConfirm={confirmChange}
      />

      <ToastRegion toaster={toaster}>
        {() => (
          <Toast>
            <CheckCircle2 data-show="success" size={18} aria-hidden="true" />
            <Info data-show="info" size={18} aria-hidden="true" />
            <TriangleAlert data-show="warning" size={18} aria-hidden="true" />
            <OctagonX data-show="error" size={18} aria-hidden="true" />
            <ToastTitle />
            <ToastDescription />
            <ToastClose aria-label="Dismiss" />
          </Toast>
        )}
      </ToastRegion>
    </>
  )
}
