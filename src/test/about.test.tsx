import { describe, expect, it } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { App } from "../App"

describe("About dialog", () => {
  it("opens from the header, names the version, and closes", async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole("button", { name: "About TOpSide" }))

    // jsdom has no top layer, so ui-sdk's open popover reads as hidden.
    const dialog = await screen.findByRole("dialog", { hidden: true })
    expect(dialog).toHaveAttribute("aria-modal", "true")
    expect(dialog).toHaveAttribute("data-open")
    const title = document.getElementById(
      dialog.getAttribute("aria-labelledby") ?? "",
    )
    expect(title).toHaveTextContent("TOpSide")
    expect(
      screen.getByText(`Version ${__APP_VERSION__} · Windows 11 companion`),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole("button", { name: "Close", hidden: true }),
    )
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { hidden: true }),
      ).not.toBeInTheDocument()
    })
  })
})
