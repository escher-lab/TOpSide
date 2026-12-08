---
name: Add Tweak
description: Add, change or remove a setting in the TOpSide tweak catalog. Use when a new Windows user-level switch is wanted, when catalog copy or a registry value needs correcting, or when a tweak's default, risk or elevation flag changes.
---

# Add a tweak

A tweak is one declarative object in `catalog/tweaks-catalog.json`. The React interface imports that file; the Rust backend embeds the same file with `include_str!`. Adding the object is the whole registration step. Do not add a command, a registry path, or a switch to the Rust code.

## Before you start

- Read `catalog/tweaks-catalog.schema.json` and `src/lib/types.ts`.
- Confirm the setting is user-level (`HKCU`). Version 0.1 does not write `HKLM`, services, scheduled tasks, or boot configuration. If the only way to do it is machine-wide, stop and propose a Phase 4 elevation flow instead of adding a flag that does nothing.
- Find the exact value name and the meaning of every value. Use the Windows documentation or a registry export from a disposable account. Do not guess.
- Decide what Windows does when the value is absent. That is `defaultEnabled`.

## Procedure

1. **Choose the id.** `group.setting-name`, lowercase, dots between the group and the setting. The pattern is `^[a-z][a-z0-9]*(\.[a-z0-9-]+)+$`. The group must be `explorer`, `privacy`, `startup`, or `power`.
2. **Write the copy.** Follow the voice in `CONTRIBUTING.md`:
   - `title` names the setting, Title Case, at most 80 characters.
   - `summary` says what the person will notice, 20 to 240 characters.
   - `explanation` says why it matters and what changes; at least 40 characters.
   - `technical` names the hive, path, value and what `on` and `off` mean; at least 20 characters.
   - `risk` is `safe`, `sign-out`, `restart`, or `advanced`. Use `safe` only when the change is immediate and easy to undo.
3. **Describe the action.** Add one entry to `action.values` for every value the setting needs:
   - `hive`: `HKCU`.
   - `path`: the key under the hive, no leading backslash, e.g. `Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced`.
   - `name`: the value name, or `""` for a key's default value.
   - `type`: `dword` or `string`.
   - `on` / `off`: the data for each state. A `dword` is an integer; a `string` is text.
   - `deleteWhenOff`: `true` when Windows treats a missing value as off. The backend then deletes the value instead of writing `off`.
   - `deleteKeyWhenOff`: `true` only when the key itself is the setting. This removes the key and its values.
4. **Set the flags.**
   - `requiresElevation` must equal whether any value uses `HKLM`. A test enforces it.
   - `defaultEnabled` is the state before TOpSide touches the value. It drives Restore default and the browser preview.
5. **Add the object to the end of the `tweaks` array.** Keep two-space indentation and the existing field order so the diff stays readable.
6. **Check the preview.** `npm run dev` uses `src/lib/demo.ts`, which derives its state from `defaultEnabled`. No demo edit is needed unless the tweak needs a special current value.
7. **Run the checks.**

   ```powershell
   npm test
   npm run typecheck
   cargo test --manifest-path src-tauri/Cargo.toml
   ```

   The schema test catches a missing field, a bad id, and an elevation mismatch. The Rust test catches a duplicate id and a malformed action.
8. **Try it in the app.** `npm run tauri dev`, open Controls, find the tweak in its group, read both detail levels, apply it, and undo it from History. Confirm the history entry shows the previous value.

## Removing or changing a tweak

- Removing an id from the catalog does not remove it from existing history. Undo then reports that the setting is no longer in the catalog instead of guessing. That is intentional; do not rewrite old history.
- Changing `on` or `off` for an id that already has history changes what a future undo writes. If the old meaning must stay, add a new id and leave the old one in place.
- Changing `defaultEnabled` changes what Restore default writes. Check the explanation and summary still agree.

## Do not

- Do not add a general-purpose command or a PowerShell string to the catalog.
- Do not add a tweak that hides a security feature without saying so in the explanation.
- Do not mark an `HKLM` value as `requiresElevation: false` to get it through the schema test.
- Do not edit `src-tauri/src/catalog.rs` to register a tweak. It reads the file.
