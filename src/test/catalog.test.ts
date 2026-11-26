import { describe, expect, it } from "vitest"
import { Ajv2020 } from "ajv/dist/2020"
import catalog from "../../catalog/tweaks-catalog.json"
import schema from "../../catalog/tweaks-catalog.schema.json"

const ajv = new Ajv2020({ allErrors: true, strict: false })
const validate = ajv.compile(schema)

describe("tweaks catalog", () => {
  it("matches its JSON Schema", () => {
    const valid = validate(catalog)
    expect(validate.errors ?? []).toEqual([])
    expect(valid).toBe(true)
  })

  it("has unique ids and defaults for every tweak", () => {
    const ids = catalog.tweaks.map((tweak) => tweak.id)
    expect(new Set(ids).size).toBe(ids.length)

    for (const tweak of catalog.tweaks) {
      expect(typeof tweak.defaultEnabled).toBe("boolean")
      expect(tweak.summary.length).toBeGreaterThanOrEqual(20)
      expect(tweak.explanation.length).toBeGreaterThanOrEqual(40)
      expect(tweak.action.values.length).toBeGreaterThan(0)
    }
  })

  it("declares elevation only when a machine-wide hive is used", () => {
    for (const tweak of catalog.tweaks) {
      const touchesMachine = tweak.action.values.some((value) => value.hive === "HKLM")
      expect(tweak.requiresElevation).toBe(touchesMachine)
    }
  })
})
