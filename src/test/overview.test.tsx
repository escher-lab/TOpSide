import { act, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { OverviewView } from "../views/OverviewView"
import { clearLoadCache } from "../hooks/useCachedLoad"
import { demo } from "../lib/demo"
import { checkAppUpdates, getRecentEvents, getSystemSummary } from "../lib/ipc"
import type { UpdateCheck } from "../lib/types"

vi.mock("../lib/ipc", () => ({
  getSystemSummary: vi.fn(),
  getRecentEvents: vi.fn(),
  checkAppUpdates: vi.fn(),
}))

const update: UpdateCheck = {
  status: "ok",
  message: "1 app can be updated.",
  updates: [
    {
      name: "7-Zip",
      id: "7zip.7zip",
      version: "24.09",
      available: "25.01",
      source: "winget",
    },
  ],
}

function renderOverview(version = 1) {
  return render(
    <OverviewView
      version={version}
      onOpenTab={() => {}}
      enabledCount={2}
      totalControls={9}
    />,
  )
}

describe("OverviewView", () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    clearLoadCache()
    vi.mocked(getSystemSummary).mockResolvedValue(await demo.getSystemSummary())
    vi.mocked(getRecentEvents).mockResolvedValue(await demo.getRecentEvents())
  })

  it("shows the PC summary while the update check is still running", async () => {
    let resolveUpdates!: (value: UpdateCheck) => void
    const pending = new Promise<UpdateCheck>((resolve) => {
      resolveUpdates = resolve
    })
    vi.mocked(checkAppUpdates).mockReturnValue(pending)

    renderOverview()

    expect(await screen.findByText("This PC")).toBeInTheDocument()
    expect(screen.getByText("11 Pro")).toBeInTheDocument()
    expect(
      screen.getByText(
        "Checking installed apps with winget. The rest of this page is ready.",
      ),
    ).toBeInTheDocument()

    await act(async () => {
      resolveUpdates(update)
      await pending
    })

    expect(await screen.findByText("1 app can be updated.")).toBeInTheDocument()
  })

  it("shows the graphics adapters beside the processor", async () => {
    vi.mocked(checkAppUpdates).mockResolvedValue(update)

    renderOverview()

    expect(await screen.findByText("This PC")).toBeInTheDocument()
    expect(screen.getByText("Graphics")).toBeInTheDocument()
    expect(screen.getByText("1 GPU")).toBeInTheDocument()
    expect(screen.getByText("NVIDIA GeForce RTX 4070")).toBeInTheDocument()
  })

  it("does not run the update check again when the view remounts", async () => {
    vi.mocked(checkAppUpdates).mockResolvedValue(update)
    const first = renderOverview()

    expect(await screen.findByText("This PC")).toBeInTheDocument()
    await waitFor(() => expect(checkAppUpdates).toHaveBeenCalledTimes(1))
    first.unmount()

    renderOverview()

    expect(screen.getByText("This PC")).toBeInTheDocument()
    expect(checkAppUpdates).toHaveBeenCalledTimes(1)
  })
})
