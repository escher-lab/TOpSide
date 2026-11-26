import catalogJson from "../../catalog/tweaks-catalog.json"
import type { Catalog, Risk, Tweak, TweakGroup } from "./types"

const catalog = catalogJson as Catalog

export const tweaks: Tweak[] = catalog.tweaks
export const tweaksById = new Map(tweaks.map((tweak) => [tweak.id, tweak]))
export const tweakIds = tweaks.map((tweak) => tweak.id)

export const groupOrder: TweakGroup[] = ["explorer", "privacy", "startup", "power"]

export const groupLabels: Record<TweakGroup, string> = {
  explorer: "File Explorer and taskbar",
  privacy: "Privacy and telemetry",
  startup: "Startup and speed",
  power: "Power and battery",
}

export const riskLabels: Record<
  Risk,
  { label: string; description: string; tone: "positive" | "warning" | "negative" }
> = {
  safe: {
    label: "Safe",
    description: "Applies immediately. No sign-out or restart.",
    tone: "positive",
  },
  "sign-out": {
    label: "Requires sign-out",
    description: "Takes effect the next time you sign in.",
    tone: "warning",
  },
  restart: {
    label: "Restart required",
    description: "Explorer or Windows must restart to apply it.",
    tone: "warning",
  },
  advanced: {
    label: "Advanced",
    description: "Changes a system setting. Read the details before you apply it.",
    tone: "negative",
  },
}

export function tweakById(id: string): Tweak | undefined {
  return tweaksById.get(id)
}
