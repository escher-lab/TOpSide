# Security policy

## Supported versions

Security fixes land on the latest release. Version 0.1 is the first release and has no long-term support branch.

## Report a vulnerability

Email ian.hardenburgh@gmail.com with:

- the version and Windows build,
- what an attacker could do,
- the shortest steps to reproduce it,
- whether the issue needs a local user, a downloaded file, or physical access.

Do not open a public issue for a vulnerability. You should get a reply within seven days. If the issue is confirmed, a fix and a release note will follow; credit is offered unless you ask to stay anonymous.

## Elevation policy

- W1ndOwS starts as a standard user and reads diagnostics without elevation.
- Version 0.1 writes only values under `HKEY_CURRENT_USER`. Those values affect the signed-in account, not the machine.
- A catalog entry that uses `HKEY_LOCAL_MACHINE` sets `requiresElevation`. The backend refuses it with a message asking the person to run the app as administrator. It does not trigger a UAC prompt on its own.
- A future elevated flow must explain why the permission is needed before the prompt, act on one named tweak, and leave a history entry like any other change.

## Command allowlist

- The frontend sends a tweak id, never a command, path, or shell argument.
- `src-tauri/src/commands.rs` runs a small set of fixed commands: `winget upgrade`, and fixed PowerShell scripts in `diagnostics.rs` that return `ConvertTo-Json`.
- Scripts are constants. There is no general-purpose shell command exposed over IPC.
- New automation needs a typed Rust function and a test for its parser. Do not pass user text into a shell.

## Data and privacy

- No account, telemetry, analytics, crash upload, or remote logging.
- History is stored as JSON in the app's local data folder. It contains tweak ids, titles, timestamps, the previous values, and whether an entry was undone.
- Diagnostics are read on demand. The Overview refresh runs `winget` and reads the event log locally; nothing is sent anywhere.
- Uninstalling the app does not delete the history folder. A person can delete it by hand.

## Release integrity

- Release builds are produced by the workflow in `.github/workflows/release.yml` from a tag in this repository.
- Installers are not code-signed yet. The README says so. Verify a download against the checksum published with the release, or build from source.
- Dependencies are pinned by `package-lock.json` and `Cargo.lock`; review a lockfile change like any other code change.
