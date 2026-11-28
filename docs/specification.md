# Technical Specification: Windows 11+ System Insights & Enhanced Control Panel

> **Status:** This is the original product specification, kept for the phase plan and design rationale. Phase 1 and Phase 2 are implemented; the local history and undo from Phase 3 are implemented, but the exportable JSON profile is not. See [README](../README.md) for what the app does today and its known gaps.

## 1. Executive Summary
* **Project Vision:** An open-source, lightweight Windows 11+ companion application designed to demystify the operating system for everyday users while providing deep diagnostic visibility and transparent control for power users.
* **Core Value Proposition:** Replaces fragmented, confusing Windows settings menus with a unified, task-oriented control panel and health dashboard that speaks in plain English by default, with an instant toggle for technical transparency.
* **Zero-Bloat Constraint:** Designed to be published on GitHub and run natively on Windows 11+ without requiring end users to install separate runtimes, frameworks, or third-party dependencies.

---

## 2. Recommended Technology Stack

| Layer                      | Technology Choice                                 | Rationale & Zero-Bloat Advantage                                                                                                                                        |
| :------------------------- | :------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Desktop Shell**          | **Tauri v2** *(Alternative: C# / .NET / WinUI 3)* | Compiles to a small native executable and leverages **Microsoft Edge WebView2**, which ships pre-installed on Windows 11+. Avoids the 100+ MB footprint of Electron.    |
| **Frontend UI**            | **TypeScript + React (or Svelte) + Tailwind CSS** | Enables crisp, responsive layouts, fast search/filtering, and clean state toggling between "Plain-English" and "Technical" modes.                                       |
| **System Layer**           | **Rust (`windows` & `winreg` crates)**            | Provides fast, memory-safe access to native Win32 APIs, the Windows Registry, and system telemetry with strict command allowlisting.                                    |
| **OS Automation**          | **Built-in Windows 11+ CLIs & PowerShell**        | Leverages tools already present on Windows 11 (`PowerShell`, `winget`, `powercfg`, `pnputil`, `wevtutil`, `bcdedit`) using structured outputs (e.g., `ConvertTo-Json`). |
| **Local Storage & Backup** | **SQLite / Local JSON + Registry Exports**        | Tracks user preferences, audit logs, and before/after setting snapshots locally so every change is reversible.                                                          |
| **Distribution & CI/CD**   | **GitHub Actions + GitHub Releases**              | Automates compilation and packaging of `.msi` / `.exe` binaries on release tags so non-developers can download and run the app directly.                                |

---

## 3. Core Product Pillars & Dual-Tier UX

Every feature in the application is built around a **Progressive Disclosure** model—presenting clear, reassuring guidance upfront while keeping underlying mechanics one click away.

### 3.1 System Insights Dashboard
* **Non-Technical View:**
  * Plain-language health summaries (e.g., *"Storage is 88% full; 3 resource-heavy apps started automatically when you signed in"*).
  * Visual status indicators (*Healthy*, *Attention Recommended*, *Action Needed*).
  * "What does this mean?" expandable drawers explaining OS concepts (RAM, startup impact, background services) without jargon.
* **Technical View (Toggle):**
  * Live performance metrics, active service states, startup registry/task locations, driver versions, and filtered Windows Event Log snippets.

### 3.2 Enhanced Control Panel
* **Non-Technical View:**
  * Grouped by user intent rather than legacy OS architecture (e.g., *Privacy & Telemetry*, *Startup & Speed*, *File Explorer & Desktop*, *Power & Battery*).
  * Clear impact badges on every toggle: `Safe`, `Requires Sign-Out`, `Restart Required`, or `Advanced`.
* **Technical View (Toggle):**
  * Displays exact Registry hives/paths (`HKCU\...`, `HKLM\...`), Group Policy status, service names, or `winget` package IDs controlled by each switch.

### 3.3 Trust, Safety & Rollback Engine
* **Non-Technical View:**
  * Plain-English risk assessment before applying any tweak.
  * Prominent **Undo / Restore Defaults** button for every modified setting and a **System Restore Point** trigger prior to high-impact changes.
* **Technical View (Toggle):**
  * **Dry-Run Preview / Diff:** Shows the exact registry keys, values, or PowerShell commands that will execute before the user clicks *Apply*.
  * Exportable/importable configuration profiles (JSON) for replicating setups across machines.

---

## 4. Security & GitHub Open-Source Guardrails

1. **No Opaque "Magic" Tweaks:**
   * All system modifications must be declarative and inspectable. Users and open-source security reviewers must be able to see the exact command or registry change mapped to every UI control.
2. **Principle of Least Privilege (On-Demand UAC):**
   * The application must launch and run read-only diagnostics as a standard user.
   * Administrator elevation (UAC) should only be requested when executing a specific action that requires `HKLM` or service-level write access, preceded by a plain-English explanation of *why* permission is needed.
3. **Strict Command Allowlisting:**
   * Avoid passing arbitrary strings to shells. Use typed Rust functions and parameterized commands to prevent injection vulnerabilities.
4. **Resilience to Windows Updates:**
   * Rely on documented Windows APIs, standard registry policies, and official built-in CLIs (`winget`, `powercfg`, etc.) rather than fragile UI automation or undocumented OS hacks.

---

## 5. Suggested Repository Structure

```text
win11-companion/
├── .github/
│   └── workflows/
│       └── release.yml          # Automated Windows build & GitHub Release packaging
├── src/                         # Frontend (TypeScript + React/Svelte + Tailwind)
│   ├── components/
│   │   ├── InsightCard.tsx      # Dual-mode health & diagnostic card
│   │   ├── ControlToggle.tsx    # Setting switch with risk badge & diff drawer
│   │   └── TechModeSwitch.tsx   # Global Plain-English <-> Technical mode toggle
│   ├── data/
│   │   └── tweaks-catalog.json  # Declarative definitions of settings, descriptions & keys
│   └── App.tsx
├── src-tauri/                   # Backend (Rust + Windows API bindings)
│   ├── src/
│   │   ├── diagnostics.rs       # Read-only OS health, storage, startup & hardware checks
│   │   ├── registry.rs          # Safe read/write/backup wrappers for Windows Registry
│   │   ├── commands.rs          # Allowlisted PowerShell & CLI runners (winget, powercfg)
│   │   └── main.rs              # Tauri IPC command handlers
│   ├── Cargo.toml
│   └── tauri.conf.json
├── CONTRIBUTING.md              # Guidelines for adding new safe tweaks & explanations
├── SECURITY.md                  # Elevation policy & vulnerability reporting
└── README.md                    # Plain-English overview, screenshots & download link
```

---

## 6. Recommended MVP (v1.0) Scope

* **Phase 1 — Read-Only Insights (Zero Risk):**
  * Hardware & OS summary translated into plain English.
  * Startup app analyzer showing boot impact and plain descriptions of common background apps.
  * Storage & `winget` update checker ("Apps that have updates available").
* **Phase 2 — Safe User-Level Controls (`HKCU`):**
  * File Explorer usability toggles (e.g., show file extensions, classic context menu, hidden files).
  * Privacy & notification cleanup (e.g., disabling tailored tips, lock screen ads, telemetry sliders).
* **Phase 3 — Rollback & Profiles:**
  * Local history log of changes made through the app with one-click revert.
  * Exportable JSON snapshot of user preferences.