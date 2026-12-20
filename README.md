<p align="center">
  <img src="docs/ship-mark.png" alt="TOpSide mark: an old-world sailing ship with blue details on a warm-paper rounded tile" width="128">
</p>

# TOpSide

A Windows 11 companion that explains what is happening on your PC in plain English, shows the exact registry change behind every switch, and keeps a local history so every change can be undone.

It is a small Tauri application. The interface runs in the WebView2 that ships with Windows 11; the system work happens in Rust. Nothing leaves the computer.

## What it does

| Section | What you get |
| --- | --- |
| **Overview** | Windows version and build, processor, graphics adapters, free memory, free storage per drive, and the last warnings and errors from the Windows event log. |
| **Controls** | Nine user-level settings for File Explorer, privacy and the clock. Every switch has a plain-English summary, a risk badge, and the exact `HKCU` value in technical mode. |
| **Startup** | Everything Windows starts when you sign in, with the command and the place it starts from. Read-only. |
| **Updates** | Installed apps that `winget` says have a newer version. Read-only. |
| **History** | Every change made through the app, newest first, with one-click undo. |

## Screenshots

![Controls, with the exact registry value behind a switch](docs/controls.png)

## Safety

- **No administrator prompt.** The app runs as a standard user and only writes `HKCU` values for the signed-in account. Machine-wide tweaks are refused with an explanation instead of a silent UAC prompt.
- **No opaque commands.** The frontend never sends a command or a registry path. It sends a tweak id from `catalog/tweaks-catalog.json`; the Rust backend resolves the id and rejects anything else.
- **A preview before every write.** Applying a change opens a dialog that names the setting and lists the exact before-and-after values.
- **A way back.** The previous values are captured before the write and saved to local history. If the history cannot be saved, the change is put back. Undo restores the recorded values and marks the entry as undone. When a setting changed more than once, undo the newest change first.
- **No telemetry, no network calls.** The only network traffic is the update check you start, which runs `winget` locally.

The catalog currently has no `HKLM` tweaks. When one is added, it will require an explicit administrator flow; the policy is in [SECURITY.md](SECURITY.md).

## Download

Builds are published on the [Releases page](https://github.com/escher-lab/TOpSide/releases) as an `.msi` and an NSIS `.exe`.

The release workflow signs the installers when a signing certificate is configured for the repository. Until then, Windows SmartScreen may ask you to confirm the publisher. You can build from source with the steps below if you would rather not trust a download.

### Verify a download

Each release includes a `SHA256SUMS.txt` file. Use the file name from the release you downloaded:

```powershell
Get-FileHash .\TOpSide_0.2.0_x64_en-US.msi -Algorithm SHA256
```

The hash must match the line for that file. If you have the [GitHub CLI](https://cli.github.com/), you can also check the build provenance:

```powershell
gh attestation verify .\TOpSide_0.2.0_x64_en-US.msi --repo escher-lab/TOpSide
```

If Windows shows “Windows protected your PC,” choose **More info** and then **Run anyway** only after the hash matches.

## Develop

Requirements:

- Windows 11
- Node.js 22 or newer
- Rust stable with the MSVC toolchain
- Visual Studio Build Tools with the Desktop development with C++ workload
- WebView2 (already present on Windows 11)

```powershell
npm install
npm run tauri dev
```

The browser-only preview runs with demo data:

```powershell
npm run dev
```

### Checks

```powershell
npm test
npm run typecheck
cargo test --manifest-path src-tauri/Cargo.toml
```

`npm run build` type-checks and builds the frontend. `npm run tauri build` produces the MSI and NSIS installers under `src-tauri\target\release\bundle`.

### Layout

```text
TOpSide/
├─ catalog/                     tweak catalog and JSON Schema, shared by both sides
├─ docs/                        README screenshot, design system and the original specification
├─ src/                         React interface
│  ├─ components/               controls, diff view, dialog, cards
│  ├─ lib/                      catalog types, IPC wrappers, demo data, agent bridge
│  ├─ styles/                   warm editorial tokens, base, ui-sdk and app styles
│  └─ views/                    Overview, Controls, Startup, Updates, History
├─ src-tauri/
│  ├─ src/
│  │  ├─ catalog.rs             loads and indexes the catalog
│  │  ├─ registry.rs            reads, previews, applies and reverts values
│  │  ├─ history.rs             local JSON history
│  │  ├─ diagnostics.rs         read-only PowerShell and event log calls
│  │  ├─ commands.rs            allowlisted CLI runners and Tauri commands
│  │  └─ lib.rs                 IPC registration and application state
│  └─ tauri.conf.json
└─ .github/workflows/release.yml
```

The interface follows a warm-paper, light-only editorial design system — warm paper `#FAF8F5`, stone `#F1ECE4`, ink `#181615`, one blue accent `#2563EB`, hairline borders and locally bundled type — recorded in [docs/design-system.md](docs/design-system.md). The original product specification and phase plan live in [docs/specification.md](docs/specification.md).

## Add a tweak

Read [CONTRIBUTING.md](CONTRIBUTING.md). The short version: add one object to `catalog/tweaks-catalog.json`, keep it inside `HKCU`, and run the three checks. The procedure is also available to agents as `.opencode/skills/add-tweak/SKILL.md`.

## Privacy

TOpSide has no accounts, analytics, or remote logging. History is stored in the app's local data folder as JSON. Uninstalling the app leaves that folder in place so a reinstall can still show what changed; delete it by hand if you want it gone.

## Known gaps

- **No elevated tweaks yet.** The catalog is `HKCU` only. Machine-wide settings are refused, not applied with a silent UAC prompt.
- **Startup and Updates are read-only.** TOpSide lists what starts and what `winget` can update; it does not disable startup apps or install updates.
- **No profile export or import.** History can undo changes made here, but a setup cannot yet be copied to another PC as JSON.
- **No System Restore point.** Undo restores the values TOpSide recorded; it is not a substitute for a Windows restore point before a high-impact change.
- **Installers may be unsigned.** The release workflow signs them when a certificate secret is set; without one, SmartScreen may warn. Every release includes SHA-256 checksums and a build provenance attestation so a download can still be verified.
- **The event list is short.** It shows the last few warnings and errors, not a full Event Viewer.

## License

MIT OR Apache-2.0. See [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).
