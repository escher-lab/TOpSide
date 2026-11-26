import { createAgent, registerTools } from "@ui-sdk/react/agent"

/**
 * The ui-sdk bridge. It is created before React renders so the bridge sees every
 * component as it mounts. A person must still press a control marked with
 * `data-agent-confirm`; an agent can read the page and open a confirmation, not
 * approve its own registry change.
 */
const agent = createAgent()

Object.assign(window, { agent })

const unregister = registerTools(agent, {
  allow: (step) => !step.confirm,
})

if (import.meta.hot) {
  import.meta.hot.dispose(unregister)
}

export { agent }
