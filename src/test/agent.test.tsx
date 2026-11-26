import { describe, expect, it } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { App } from "../App"
import { agent } from "../lib/agent"

describe("ui-sdk agent bridge", () => {
  it("reads the page, opens a change, and cannot approve it alone", async () => {
    const user = userEvent.setup()
    render(<App />)

    await screen.findByText("This PC")
    await user.click(screen.getByRole("tab", { name: /Controls/i }))

    const control = await screen.findByRole("switch", {
      name: "Show file extensions",
    })
    expect(control).not.toBeChecked()

    await waitFor(() => {
      expect(
        agent.snapshot().some((component) => component.label === "Show file extensions"),
      ).toBe(true)
    })

    const opened = await agent.act({
      steps: [
        {
          ref: "Show file extensions",
          action: "setChecked",
          args: [true],
        },
      ],
    })
    expect(opened.ok).toBe(true)

    await screen.findByText("Apply this change?")

    const refused = await agent.act({
      steps: [
        {
          ref: "Apply this change?",
          action: "press",
          args: ["Apply change"],
        },
      ],
    })
    expect(refused.ok).toBe(false)
    expect(refused.error?.message).toMatch(/Needs a person/i)
    expect(control).not.toBeChecked()
  })
})
