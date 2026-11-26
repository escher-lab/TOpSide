import type { ReactNode } from "react"

export function InsightCard({
  title,
  description,
  value,
  sub,
  tone,
  children,
  actions,
}: {
  title: string
  description: string
  value?: ReactNode
  sub?: ReactNode
  tone?: "positive" | "warning" | "negative"
  children?: ReactNode
  actions?: ReactNode
}) {
  return (
    <article className="insight">
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <div className="insight-figure">
        {value !== undefined && <div className="value">{value}</div>}
        {sub !== undefined && (
          <div className="sub" data-tone={tone}>
            {sub}
          </div>
        )}
      </div>
      {children}
      {actions && <div className="insight-actions">{actions}</div>}
    </article>
  )
}
