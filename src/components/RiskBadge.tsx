import { Clock3, RotateCcw, ShieldAlert, ShieldCheck } from "lucide-react"
import { riskLabels } from "../lib/catalog"
import type { Risk } from "../lib/types"

const icons = {
  safe: ShieldCheck,
  "sign-out": Clock3,
  restart: RotateCcw,
  advanced: ShieldAlert,
} as const

export function RiskBadge({ risk }: { risk: Risk }) {
  const meta = riskLabels[risk]
  const Icon = icons[risk]
  return (
    <span className="risk" data-tone={meta.tone} title={meta.description}>
      <Icon size={14} aria-hidden="true" />
      {meta.label}
    </span>
  )
}
