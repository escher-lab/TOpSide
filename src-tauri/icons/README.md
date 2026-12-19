# Windows icons

`icon.ico` is the authoritative Windows icon. It uses two optical sizes:

| Frames | Art |
| --- | --- |
| 256, 64 | `source.png` — the old-world ship in full detail |
| 48, 32, 24, 16 | `source-mark.png` — the ship simplified for small frames |

The ship comes from the TOpSide card on hardenburgh.me, adapted to the warm palette:
paper sails and waves, a sand hull and pennant, ink ground, and the paper frame. Both
masters are 1024 px and full-bleed ink.

Regenerate the desktop assets from the master with:

```powershell
npx tauri icon src-tauri/icons/source.png -o src-tauri/icons
```

That command writes the detailed ship at every size, along with mobile folders this app
does not use; delete `icons/android` and `icons/ios`. Before committing, rebuild `icon.ico`
so its 48, 32, 24, and 16 px frames come from `source-mark.png`; the PNG and ICNS assets
stay the detailed ship. `build.rs` watches `icon.ico`, so a rebuild picks up the change
without a clean.
