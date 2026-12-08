# Contributing to TOpSide

TOpSide changes Windows settings for people who do not want to read a registry tutorial. A contribution is welcome when it makes a setting easier to understand and easier to undo, without hiding what it does.

## Add a safe tweak

1. **Pick a user-level setting.** Version 0.1 supports `HKCU` only. A tweak that needs `HKLM`, a service, a scheduled task, or a reboot is out of scope for now; do not add it with a pretend elevation flag.
2. **Give it an id.** Use `group.setting-name` in lowercase, for example `explorer.show-file-extensions`. The group must be one of `explorer`, `privacy`, `startup`, or `power`.
3. **Describe it three ways.**
   - `title`: the setting's name in Title Case, no Windows jargon.
   - `summary`: one sentence that says what the person will see. This is the switch's description.
   - `explanation`: one short paragraph that says why it matters and what changes. Avoid "enhance", "optimize", and "unleash".
   - `technical`: the exact key, value name and meaning of each value, for the Technical toggle.
4. **Declare the action.** Add every value the setting needs under `action.values`. Each value names its `hive`, `path`, `name`, `type`, and its `on` and `off` data. Use `deleteWhenOff` when Windows treats a missing value as off. Use `deleteKeyWhenOff` only when the whole key is the setting.
5. **Set `defaultEnabled`.** This is what Windows does before TOpSide touches it. It drives the "Restore default" action and the browser preview.
6. **Set `requiresElevation`.** It must be `true` exactly when a value uses `HKLM`. The catalog test enforces this.
7. **Add the catalog entry and run the checks.** The Rust side reads the same file; there is no second registration step.

The same procedure is written for agents in `.opencode/skills/add-tweak/SKILL.md`.

## Plain-English rules

- Say what the person will notice, then what the setting does. "See the real name of every file, including whether it is an .exe" is better than "Controls the HideFileExt value".
- Keep the summary under about 140 characters so it reads on one line at the default window size.
- Do not promise speed, battery life, or privacy you cannot demonstrate. Say what the switch changes and let the person decide.
- Risk levels mean:
  - `safe`: takes effect immediately and is easy to undo.
  - `sign-out`: Windows reads it at sign-in.
  - `restart`: needs a restart before it is fully visible.
  - `advanced`: changes behavior a person may rely on; explain the trade-off.
- If a change is cosmetic, say so. If it can hide something a person needs, say that too.

## Before opening a pull request

```powershell
npm test
npm run typecheck
cargo test --manifest-path src-tauri/Cargo.toml
```

- `npm test` validates the catalog against its JSON Schema, checks the elevation rule, and runs the UI and agent tests.
- `cargo test` checks the catalog loader, registry value handling, history, and the CLI parsers.
- Run `npm run tauri dev` once and try the new switch on a disposable account if you can. Do not test destructive settings on a work machine.

## UI changes

- Use `@ui-sdk/react` for controls, dialogs, tabs, toasts, and selection. Do not add another component library.
- Read `node_modules/@ui-sdk/react/docs/llms.txt` for the installed version before writing a component.
- Keep the confirm dialog's `data-agent-confirm` attribute. It is what stops an agent from approving its own registry write.
- Add or update a test when a change alters the switch contract, the catalog shape, or the agent bridge.

## Security

- Never accept a registry path, executable, or shell argument from the frontend. Add a typed command that takes a tweak id.
- Do not add a general-purpose PowerShell runner. Each script belongs in `diagnostics.rs` as a fixed constant.
- Report a vulnerability privately as described in [SECURITY.md](SECURITY.md), not in a public issue.

## Sign a release

The release workflow signs both installers when these repository secrets exist:

- `WINDOWS_CERTIFICATE`: the base64 text of a code-signing `.pfx` file.
- `WINDOWS_CERTIFICATE_PASSWORD`: the password for that file.

Create the first value on the machine that holds the certificate:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes('codesign.pfx'))
```

The workflow imports the certificate into the runner's user store and builds with its thumbprint, SHA-256, and a DigiCert timestamp. Without the secrets it still builds and publishes, unsigned. Azure Trusted Signing is not wired up; it would need a `signCommand` step in the workflow.

## Commits

Keep one idea per commit. A tweak addition is one commit with its catalog entry and any test changes. Say what the person can now do, not which files moved.

By contributing, you agree that your work is licensed under MIT OR Apache-2.0.
