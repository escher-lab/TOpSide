import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { App } from "../App"

describe("shell", () => {
  it("puts the skip link first in tab order and points it at the main pane", async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.tab()
    const skip = screen.getByRole("link", { name: "Skip to content" })
    expect(skip).toHaveFocus()
    expect(skip).toHaveAttribute("href", "#main")

    const main = document.getElementById("main")
    expect(main?.tagName).toBe("MAIN")
    expect(main).toHaveAttribute("tabindex", "-1")
  })
})
