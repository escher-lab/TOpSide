# TOpSide

**A Windows 11 companion that explains the PC in plain English, changes only what it can explain, and keeps a local record so every change can be undone.**

Version 0.1.2 · December 2026

---

## What it does for you

TOpSide is a single desktop app with five screens. It runs as a normal program, without an administrator prompt, and it does not ask for an account.

### Overview

The first screen answers "what am I using?" at a glance:

- **Windows** — the edition and build number.
- **Processor** — physical cores, logical threads, and the exact model name.
- **Graphics** — how many display adapters Windows reports, with their names. This makes the difference between an integrated GPU and a discrete one visible.
- **Memory free** — what is available now, against the usable total.
- **Storage free** — free space across the fixed drives, with the drive count.

Below the figures, **What needs attention** turns the numbers into sentences:

- **Storage** lists each drive with a usage meter and says how much room is left.
- **Memory** shows the percentage in use and what remains.
- **App updates** reports how many installed apps `winget` can update.
- **Controls** shows how many of the app's switches are on.

The screen ends with the last few warnings and errors from the Windows event log, with the time, level, source, and message.

### Controls

Nine user-level settings, grouped by what a person is trying to do:

| Group | Settings |
| --- | --- |
| File Explorer | Show file extensions, show hidden files, show seconds in the clock, hide the Widgets button, classic right-click menu |
| Privacy | Tailored experiences, activity history, advertising ID, lock-screen tips and ads |

Every setting has a plain-English summary of its effect and a risk badge (`Safe` or `Restart required`). The page's **Plain / Technical** switch reveals the mechanism on demand: the exact `HKCU` path, value name, value type, the on and off values, and the value right now.

### A change you can see before it happens

Nothing is written when a switch is flipped. A confirmation dialog names the setting and lists the exact before-and-after values. Only the confirm button writes; cancel leaves the PC untouched. This dialog is also the point where an automated agent must hand control back to the person, so a change can be prepared but not approved on someone's behalf.

### History

Every change made through the app is recorded newest first: what changed, when, the before-and-after values, and whether it was undone. Undo restores the recorded values and marks the entry. If a setting changed more than once, the newest change is undone first so the older record still describes the state it expects.

History lives on this computer at `%LOCALAPPDATA%\TOpSide\history.json`. Uninstalling leaves the folder in place, so a reinstall can still explain what changed; delete it by hand to remove it.

### Startup

A read-only list of everything Windows starts when you sign in, with the command and the place it starts from. TOpSide does not disable startup apps; the page points you to Task Manager's Startup apps view if you want to turn one off.

### Updates

A read-only check that runs `winget upgrade` and lists installed apps with a newer version. It does not install anything.

### What it deliberately does not do

- It does not request administrator rights or write machine-wide (`HKLM`) settings. A machine-wide tweak is refused with an explanation instead of a silent elevation prompt.
- It does not disable startup apps, install updates, or create restore points.
- It does not export or import a profile.
- It has no telemetry, analytics, accounts, or remote logging, and it makes no network requests of its own. The update check you start runs `winget`, which uses its own configured sources.

---

## Why it was purpose built

Windows already has the settings TOpSide exposes, but they are scattered across Settings, Control Panel, Group Policy, and the registry. The hard part is not flipping a value; it is knowing what the value does, whether it is safe for this account, and how to put it back.

Three habits in the utility market make that worse:

1. **Opaque "optimizers".** They ask for administrator rights immediately, change undocumented things, bundle ads or telemetry, and rarely offer a real undo.
2. **Settings without explanations.** A registry switch in a forum post does not say what breaks, whether a sign-out is needed, or what the previous value was.
3. **Tools that hide their work.** If the user cannot inspect the change, they cannot trust it, and an open-source reviewer cannot audit it.

TOpSide was built around the opposite assumptions:

- **Plain English first, mechanism on demand.** The default view names the effect, not the registry key. The technical view is one click away for anyone who wants to verify it.
- **Least privilege by default.** The app runs as the signed-in user and writes only that user's settings. Machine-wide changes are refused rather than escalated quietly.
- **Declarative and inspectable.** Every switch maps to one entry in a catalog file that both the interface and the backend read. The interface never sends a registry path or a command.
- **Reversible by construction.** A change is previewed, its previous values are captured, the record is saved, and the write is rolled back if the record cannot be saved.
- **Local and small.** No account, no cloud, no bundled runtime beyond the WebView2 that ships with Windows 11.
- **Honest scope.** Where writing would be risky or require elevation, the app stays read-only and says so.

The original product specification and phase plan are kept in [specification.md](specification.md).

---

## How it was built

### Shape

TOpSide is a Tauri v2 application:

- The **interface** is React and TypeScript, rendered by the WebView2 runtime that is part of Windows 11.
- The **system layer** is Rust: it resolves tweaks, reads and writes the registry, keeps history, and runs the read-only diagnostics.
- The **contract** between them is a JSON catalog of tweaks plus a small set of Tauri commands. The interface sends a tweak id; Rust resolves it and rejects anything unknown.

There is no local server, no database engine, and no second runtime to install.

### Full stack

| Layer | Technology | Version | What it does |
| --- | --- | --- | --- |
| Desktop shell | Tauri | 2 | Native window, IPC, bundling, WebView2 host |
| Interface | React + TypeScript | 19.3 / 5.9 | Screens, state, accessibility, plain/technical modes |
| Build tool | Vite | 8.3 | Dev server, hot reload, production bundle |
| Styling | Tailwind CSS + custom CSS | 4.3 | Utility layer, design tokens, base and app styles |
| Components | `@ui-sdk/react` | 0.1.0-beta.16 | Button, switch, tabs, dialog, alert dialog, field, segmented control, toast, collapsible |
| Icons | `lucide-react` | 1.78 | Interface icons |
| Type | `@fontsource` | 5.3 | Plus Jakarta Sans, Inter, IBM Plex Mono, bundled locally |
| Backend | Rust (edition 2021, MSVC) | 1.77.2+ | Catalog, registry, history, diagnostics, commands |
| Serialization | `serde` / `serde_json` | 1 | Typed IPC payloads and catalog parsing |
| Registry | `winreg` | 0.56 | Typed `HKCU` reads, previews, writes, and restores |
| System queries | PowerShell | 5.1 (built in) | Read-only CIM and event log queries |
| App updates | `winget` | built in | Lists installed apps with newer versions |
| Catalog | JSON + JSON Schema | — | Declarative tweak definitions shared by both sides |
| Tests | Vitest + Testing Library, `cargo test` | 5.1 / — | Interface behaviour and Rust unit tests |
| Packaging | Tauri bundler | — | MSI (WiX) and NSIS installers |
| Release | GitHub Actions | — | Tag-driven build, optional signing, checksums, provenance |

### Languages

| Language | Where it is used |
| --- | --- |
| TypeScript / TSX | The whole interface, IPC types, the browser demo backend, the agent bridge, and the frontend tests |
| Rust | Catalog resolution, registry access, history, diagnostics, command runners, IPC registration |
| CSS | Design tokens, base layout, ui-sdk bridge, app styles |
| JSON | Tweak catalog, its schema, Tauri configuration |
| PowerShell | Three embedded, read-only scripts for system summary, startup apps, and recent events |
| HTML | The single Vite entry point |
| YAML | The release workflow |
| Markdown | Documentation |

The code is roughly 2,300 lines of TypeScript and TSX (including tests), 1,550 lines of Rust, and 1,200 lines of hand-written CSS.

### The safety boundary, in code

- **One catalog, two readers.** The React side imports `catalog/tweaks-catalog.json`; Rust embeds the same file with `include_str!` and parses it into typed structures. A TypeScript test validates the file against `catalog/tweaks-catalog.schema.json`, and a Rust test enforces the elevation rule. An id that is not in the catalog is rejected.
- **Ids only over IPC.** The commands are `get_system_summary`, `get_startup_apps`, `get_recent_events`, `check_app_updates`, `read_tweaks`, `preview_tweak`, `apply_tweak`, `revert_tweak`, and `get_history`. None accepts a path, a value, or a shell string.
- **No free-form commands.** The only processes TOpSide starts are fixed PowerShell constants and a fixed `winget upgrade` argument list. The frontend cannot pass arguments.
- **Write and record, or roll back.** Applying captures the previous values in the preview, writes the change, and saves the history entry. If the history cannot be saved, the change is restored to its previous values. Reverting restores the recorded values and marks the entry; if that marking fails, the change is re-applied so nothing is left half-done.
- **The person approves.** The confirmation dialog's confirm button carries `data-agent-confirm`, so the agent bridge can prepare a change but a human has to approve it.

### The interface

The design is warm-neutral ink on paper: one ink accent, hairline rules, and figures that share their lines. Type is Plus Jakarta Sans for display, Inter for body and interface text, and IBM Plex Mono for technical detail, all bundled through `@fontsource` so the app does not depend on fonts installed on the machine.

Interactive behaviour comes from ui-sdk rather than hand-rolled popups, focus management, or ARIA. The interface supports light and dark themes, visible focus, and forced-colors mode. The layout holds at narrow widths; the window can shrink to 880 px.

A browser-only demo backend (`src/lib/demo.ts`) mirrors the IPC types, so `npm run dev` renders the whole app with invented data without Tauri or a registry.

### Checks

```powershell
npm test                                   # 16 Vitest tests
npm run typecheck                          # TypeScript project build
cargo test --manifest-path src-tauri/Cargo.toml   # 21 Rust tests
```

The tests cover the catalog schema and its elevation rule, registry reads and round-trips, history ordering and undo, `winget` table parsing, the Overview rendering (including the graphics card), the About dialog, the agent confirmation gate, and the cached loader.

### Packaging and release

`npm run tauri build` produces an MSI and an NSIS installer. Pushing a `v*` tag runs `.github/workflows/release.yml`, which builds on `windows-latest`, signs the installers when a certificate secret is configured, writes `SHA256SUMS.txt`, attests the build provenance, and drafts a GitHub release.

### Repository map

```text
TOpSide/
├─ catalog/                  tweak definitions and JSON Schema
├─ docs/                     specification, screenshot, this document
├─ src/                      React interface
│  ├─ components/            cards, dialogs, diff view, switch row
│  ├─ hooks/                 cached loading
│  ├─ lib/                   types, IPC, demo backend, agent bridge
│  ├─ styles/                tokens, base, ui-sdk bridge, app styles
│  ├─ test/                  Vitest suites
│  └─ views/                 Overview, Controls, Startup, Updates, History
├─ src-tauri/
│  ├─ src/
│  │  ├─ catalog.rs          loads and indexes the catalog
│  │  ├─ registry.rs         reads, previews, applies, restores values
│  │  ├─ history.rs          local JSON history and undo rules
│  │  ├─ diagnostics.rs      read-only PowerShell and event log calls
│  │  ├─ commands.rs         allowlisted process runners
│  │  └─ lib.rs              IPC registration and application state
│  ├─ icons/                 Windows icon set
│  └─ tauri.conf.json
└─ .github/workflows/        release pipeline
```

### Build it yourself

Requirements: Windows 11, Node.js 22 or newer, Rust stable with the MSVC toolchain, Visual Studio Build Tools with the Desktop development with C++ workload, and WebView2 (already present on Windows 11).

```powershell
npm install
npm run tauri dev      # the real app against this PC
npm run dev            # browser preview with demo data
npm run tauri build    # MSI and NSIS installers
```

---

## License

MIT OR Apache-2.0. See [LICENSE-MIT](../LICENSE-MIT) and [LICENSE-APACHE](../LICENSE-APACHE).
