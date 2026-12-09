# Windows icons

`icon.ico` is the authoritative Windows icon. It uses two optical sizes:

| Frames | Art |
| --- | --- |
| 256, 64 | `source.png` — the rope monogram |
| 48, 32, 24, 16 | `source-mark.png` — the mono Ts/OS monogram |

The rope's O and S merge into one knot below 64 px, so the small frames stay
typographic. Both masters are 1024 px.

Regenerate the desktop assets from a master with:

```powershell
npx tauri icon src-tauri/icons/source.png -o src-tauri/icons
```

That command writes the rope art at every size. Before committing, rebuild
`icon.ico` so its 48, 32, 24, and 16 px frames come from `source-mark.png`;
the PNG and ICNS assets stay rope. `build.rs` watches `icon.ico`, so a rebuild
picks up the change without a clean.
