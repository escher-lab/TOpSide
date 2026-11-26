import { describe, expect, it } from "vitest"
import { describeChange, reversedChanges } from "../lib/changes"
import type { PreviewChange } from "../lib/types"

const applied: PreviewChange = {
  hive: "HKCU",
  path: "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced",
  name: "HideFileExt",
  type: "dword",
  from: null,
  to: 0,
  deleteValue: false,
  deleteKey: false,
}

describe("history changes", () => {
  it("describes a value that was not set before", () => {
    expect(describeChange(applied)).toBe("not set → 0")
  })

  it("reverses a recorded change for the undo preview", () => {
    const [reversed] = reversedChanges([applied])
    expect(reversed.from).toBe(0)
    expect(reversed.to).toBeNull()
    expect(reversed.deleteValue).toBe(false)
    expect(reversed.deleteKey).toBe(false)
    expect(describeChange(reversed)).toBe("0 → not set")
  })

  it("keeps the delete flags off when the undo writes a value back", () => {
    const [reversed] = reversedChanges([
      {
        ...applied,
        from: 1,
        to: null,
        deleteValue: true,
      },
    ])
    expect(reversed.deleteValue).toBe(false)
    expect(describeChange(reversed)).toBe("not set → 1")
  })
})
