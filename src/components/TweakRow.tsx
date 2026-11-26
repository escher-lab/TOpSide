import { Fragment } from "react"
import { Button } from "@ui-sdk/react/button"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible"
import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field"
import { Switch, SwitchThumb } from "@ui-sdk/react/switch"
import { displayValue } from "../lib/format"
import type { DetailLevel, Tweak, TweakState, ValueState } from "../lib/types"
import { RiskBadge } from "./RiskBadge"

function stateLabel(state: TweakState | undefined): string {
  if (!state) return "Reading the current value…"
  if (state.mixed) return "Mixed across its values"
  if (state.enabled === null) return "Set to an unknown value"
  return state.enabled ? "On now" : "Off now"
}

function ValueFacts({ tweak, state }: { tweak: Tweak; state: TweakState | undefined }) {
  const values: ValueState[] =
    state?.values ??
    tweak.action.values.map((value) => ({
      ...value,
      current: null,
      exists: false,
    }))

  return (
    <dl className="kv">
      {values.map((value, index) => (
        <Fragment key={`${value.path}-${value.name}-${index}`}>
          <dt>Registry</dt>
          <dd>
            <span className="tech-path">
              {value.hive}\{value.path}
              {value.name ? `\\${value.name}` : " (default value)"}
            </span>
          </dd>
          <dt>Type</dt>
          <dd>{value.type === "dword" ? "DWORD (32-bit)" : "String"}</dd>
          <dt>On</dt>
          <dd>{displayValue(value.on)}</dd>
          <dt>Off</dt>
          <dd>{displayValue(value.off)}</dd>
          {state && (
            <>
              <dt>Right now</dt>
              <dd>
                {value.exists
                  ? displayValue(value.current)
                  : "Not set (Windows default)"}
              </dd>
            </>
          )}
        </Fragment>
      ))}
    </dl>
  )
}

export function TweakRow({
  tweak,
  state,
  detail,
  busy,
  onRequestChange,
}: {
  tweak: Tweak
  state: TweakState | undefined
  detail: DetailLevel
  busy: boolean
  onRequestChange: (tweak: Tweak, enabled: boolean) => void
}) {
  const isDefault = state?.enabled === tweak.defaultEnabled && !state.mixed

  return (
    <div className="tweak" data-tweak={tweak.id}>
      <Field className="control-field">
        <FieldLabel>{tweak.title}</FieldLabel>
        <FieldDescription>{tweak.summary}</FieldDescription>
        <Switch
          checked={state?.enabled === true}
          disabled={busy || !state}
          onCheckedChange={(next, details) => {
            details.cancel()
            onRequestChange(tweak, next)
          }}
        >
          <SwitchThumb />
        </Switch>
        <div className="control-meta">
          <RiskBadge risk={tweak.risk} />
          <span className="state-word">{stateLabel(state)}</span>
          {state && !isDefault && (
            <Button
              className="btn btn-ghost btn-sm"
              onClick={() => onRequestChange(tweak, tweak.defaultEnabled)}
            >
              Restore default ({tweak.defaultEnabled ? "on" : "off"})
            </Button>
          )}
        </div>
      </Field>

      <Collapsible
        key={detail}
        className="tweak-detail"
        defaultOpen={detail === "technical"}
      >
        <CollapsibleTrigger>Technical detail</CollapsibleTrigger>
        <CollapsiblePanel>
          <div className="tech-detail">
            <p>{tweak.technical}</p>
            <ValueFacts tweak={tweak} state={state} />
          </div>
        </CollapsiblePanel>
      </Collapsible>
    </div>
  )
}
