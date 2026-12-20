# App: TOpSide

## Purpose

A local-only Windows 11+ companion: a plain-English health view, transparent controls for user-level settings, and a reversible history of every change. Done means a person can read the PC, understand a change before making it, and undo it afterwards without an administrator prompt.

## Stack

- Tauri v2, React 19, TypeScript, Vite, Tailwind 4, and `@ui-sdk/react`; icons from `lucide-react`.
- Rust resolves every tweak by id from `catalog/tweaks-catalog.json`. The frontend must never send a registry path, a command, or a shell string.
- `catalog/tweaks-catalog.schema.json` is authoritative. The React side imports the JSON; Rust embeds it with `include_str!` and rejects unknown ids.
- Version 0.1 writes only `HKCU`. Refuse `HKLM` with a clear "run as administrator" message; do not request elevation silently.
- Apply and undo go through `ConfirmChangeDialog`. Its confirm button carries `data-agent-confirm`, so an agent can prepare a change but a person must approve it.
- The UI is built only with ui-sdk. Do not add a second component library, and do not hand-roll popups, focus management, or ARIA. Style from `data-slot` and state attributes.
- `src/lib/demo.ts` supplies the browser-preview backend. Keep it in step with the IPC types so `npm run dev` still works without Tauri.
- The design system is documented in `docs/design-system.md` as a warm-paper, light-only system: tokens in `src/styles/tokens.css`, warm paper `#FAF8F5`, stone `#F1ECE4`, ink `#181615`, muted `#5E5650` and one blue accent `#2563EB`. There is no dark mode, `prefers-color-scheme` override or `[data-theme]` toggle. Type is Plus Jakarta Sans Variable for display and brand, DM Sans Variable for body and UI, and IBM Plex Mono for technical detail, all bundled locally through `@fontsource-variable` and `@fontsource`. Radii are 12 px for cards, panels and modals, 8 px for primary buttons and segmented tracks, and 6 px for compact buttons, tags and inner active tabs; shadows only lift active segments, tags/pills and dialogs. Import order in `src/styles/global.css` is tokens, base, ui-sdk, app.
- The agent bridge lives in `src/lib/agent.ts` and is imported before React renders. Keep the `data-agent-confirm` gate and the agent test.

## Commands

Run these before finishing a change:

```powershell
npm test
npm run typecheck
cargo test --manifest-path src-tauri/Cargo.toml
```

Useful while working:

```powershell
npm run dev                 # browser preview with demo data
npm run tauri dev           # real app against this PC
npm run build               # type-check and build the frontend
npm run tauri build         # MSI and NSIS installers
```

## Layout

- `catalog/` — tweak definitions and schema.
- `docs/` — README screenshot, the design system, and the original product specification.
- `src/` — React interface; `components/`, `views/`, `lib/`, `styles/`, `test/`.
- `src-tauri/src/` — `catalog.rs`, `registry.rs`, `history.rs`, `diagnostics.rs`, `commands.rs`, `lib.rs`.
- `.opencode/skills/` — app-local procedures; the tweak-adding procedure lives in `add-tweak`.

## Rules

- Add a tweak by following `.opencode/skills/add-tweak/SKILL.md`; do not hand-edit the Rust side.
- Follow `docs/design-system.md` for anything visual, and update it in the same commit as the code. Add a token rather than a literal value; never weaken the focus ring, forced-colours rules, reduced-motion rule, or 44 px targets.
- Keep plain-English copy specific: name the effect, not the mechanism. Put the mechanism in `technical`.
- A new tweak needs a `defaultEnabled` value, a risk level, and a test proving the schema and the elevation rule still hold.
- Do not weaken the confirm dialog, the history record, or the id-only IPC boundary for convenience.
- Domain procedures belong in `.opencode/skills/`; app-wide rules belong here. Keep stack-specific conventions in this file, not in the framework root.
