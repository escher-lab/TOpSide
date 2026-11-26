import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { TweakRow } from "../components/TweakRow"
import { tweakById } from "../lib/catalog"
import type { TweakState } from "../lib/types"

const tweak = tweakById("explorer.show-file-extensions")!

const state: TweakState = {
  id: tweak.id,
  enabled: false,
  mixed: false,
  values: tweak.action.values.map((value) => ({
    hive: value.hive,
    path: value.path,
    name: value.name,
    type: value.type,
    current: value.off,
    on: value.on,
    off: value.off,
    exists: true,
  })),
}

describe("TweakRow", () => {
  it("asks for a change instead of writing one itself", async () => {
    const onRequestChange = vi.fn()
    const user = userEvent.setup()

    render(
      <TweakRow
        tweak={tweak}
        state={state}
        detail="plain"
        busy={false}
        onRequestChange={onRequestChange}
      />,
    )

    const control = screen.getByRole("switch", { name: tweak.title })
    expect(control).not.toBeChecked()

    await user.click(control)

    expect(onRequestChange).toHaveBeenCalledWith(tweak, true)
    expect(control).not.toBeChecked()
  })

  it("shows the registry facts in technical mode", () => {
    render(
      <TweakRow
        tweak={tweak}
        state={state}
        detail="technical"
        busy={false}
        onRequestChange={() => {}}
      />,
    )

    expect(screen.getAllByText(/HideFileExt/).length).toBeGreaterThan(0)
    expect(screen.getByText(/DWORD \(32-bit\)/)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Technical detail/i })).toBeInTheDocument()
  })
})
