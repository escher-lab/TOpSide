import { act, renderHook, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { clearLoadCache, useCachedLoad } from "../hooks/useCachedLoad"

describe("useCachedLoad", () => {
  beforeEach(() => clearLoadCache())

  it("reuses a result when the view remounts", async () => {
    const load = vi.fn().mockResolvedValue("value")
    const first = renderHook(() => useCachedLoad("test:reuse", 1, load))

    await waitFor(() => expect(first.result.current.data).toBe("value"))
    expect(load).toHaveBeenCalledTimes(1)
    first.unmount()

    const second = renderHook(() => useCachedLoad("test:reuse", 1, load))
    expect(second.result.current.data).toBe("value")
    expect(second.result.current.loading).toBe(false)
    expect(load).toHaveBeenCalledTimes(1)
  })

  it("loads again when the version changes", async () => {
    const load = vi.fn().mockResolvedValue("value")
    const { result, rerender } = renderHook(
      ({ version }) => useCachedLoad("test:version", version, load),
      { initialProps: { version: 1 } },
    )

    await waitFor(() => expect(result.current.data).toBe("value"))
    rerender({ version: 2 })

    await waitFor(() => expect(load).toHaveBeenCalledTimes(2))
  })

  it("reload bypasses the cache", async () => {
    const load = vi.fn().mockResolvedValue("value")
    const { result } = renderHook(() => useCachedLoad("test:reload", 1, load))

    await waitFor(() => expect(result.current.data).toBe("value"))
    act(() => result.current.reload())

    await waitFor(() => expect(load).toHaveBeenCalledTimes(2))
  })
})
