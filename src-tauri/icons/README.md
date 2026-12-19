# Windows icons

`icon.ico` is the authoritative Windows icon. It uses two optical sizes:

| Frames | Art |
| --- | --- |
| 256, 64 | `source.png` — the old-world ship in full detail |
| 48, 32, 24, 16 | `source-mark.png` — the ship simplified for small frames |

The ship is the artwork from the Projects > TOpSide card on hardenburgh.me, kept in the
site's own cool-paper palette: `#FAF8F5` sails, `#DED6CA` hull, `#2563EB` blue details and
waves, `#181615` ink, on a `#F5F1EB` rounded tile with a `#DFD8CE` hairline edge. Both masters
are 1024 px and rendered directly from `src/assets/ship.svg` (copied to `docs/ship.svg`) by
resvg; nothing is redrawn by hand.

Regenerate the desktop assets from the master with:

```powershell
npx tauri icon src-tauri/icons/source.png -o src-tauri/icons
```

That command writes the detailed ship at every size, along with mobile folders this app
does not use; delete `icons/android` and `icons/ios`. Before committing, rebuild `icon.ico`
so its 48, 32, 24, and 16 px frames come from `source-mark.png`; the PNG and ICNS assets
stay the detailed ship. `build.rs` watches `icon.ico`, so a rebuild picks up the change
without a clean.
