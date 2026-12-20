# TOpSide design system — hardenburgh.me

TOpSide's interface uses the design system of
[hardenburgh.me](https://hardenburgh.me) ([source](https://github.com/escher-lab/hardenburgh))
directly: cool paper `#FAF8F5`, ink `#181615`, one blue accent `#2563EB`, and the site's
rounded cards, chrome and type. The structure is also borrowed: figure and ground, hairlines
that tile, a sticky translucent top bar, three type roles, and figures that never shift width.

This document is the authority for anything visual. If a screen disagrees with it, the screen
is wrong. The tokens live in `src/styles/tokens.css`, the primitives in `base.css`, the ui-sdk
skin in `ui-sdk.css`, and the app layout in `app.css`.

Contents

1. [The idea](#1-the-idea)
2. [Colour](#2-colour)
3. [Type](#3-type)
4. [Space](#4-space)
5. [Shape and line](#5-shape-and-line)
6. [Motion](#6-motion)
7. [Focus and forced colours](#7-focus-and-forced-colours)
8. [The shell](#8-the-shell)
9. [Page rhythm](#9-page-rhythm)
10. [Components](#10-components)
11. [The ornament](#11-the-ornament)
12. [Writing](#12-writing)
13. [Changing the system](#13-changing-the-system)

---

## 1. The idea

Three rules explain almost every decision.

**Figure and ground.** The page is cool paper; content is ink. Emphasis is a change of
figure: a filled button, a raised segment, a filled tag. There is one accent blue, and it
belongs to action, selection and focus — never decoration.

**Rounded cards over a quiet page.** Panels and cards are `rounded-xl` with a hairline border
and no shadow. Tiles share their dividing lines like a regular division of the plane: no
gaps between tiles, no floating cards on the page. Shadows are only for what floats above the
page: dialogs, drawers, menus, toasts.

**Data first.** A figure is the largest thing in a tile, set in mono with tabular numerals.
A sentence under it says what the figure means. Tables are dense, with a hairline head and
hairline rows. Prose is the exception, not the default.

## 2. Colour

Cool neutrals, two modes, one blue accent.

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--ground` | `#FAF8F5` | `#141211` | the page |
| `--surface` | `#F5F1EB` | `#1C1917` | cards, panels, tables, rows |
| `--well` | `#F1ECE4` | `#1C1917` | segmented tracks, utility buttons, inputs, tags |
| `--selected` | `#FAF8F5` | `#2A2522` | the chosen segment on a well |
| `--raised` | `#E7E0D5` | `#26221F` | utility-button hover |
| `--hover` | `#EFEAE2` | `#24201E` | quiet hover on rows and ghost controls |
| `--dialog` | `#FAF8F5` | `#181615` | dialogs and popups |
| `--border` | `#DFD8CE` | `#2C2825` | card and panel edge |
| `--border-soft` | `#E5DFD7` | `#2C2825` | hairline dividers |
| `--border-strong` | `#D8D0C5` | `#342F2B` | utility edges and inset lines |
| `--ink` | `#181615` | `#F5F1EB` | text, headings, figures |
| `--body` | `#433D39` | `#C9C0B7` | body copy and descriptions |
| `--muted` | `#5E5650` | `#A89E95` | supporting text and captions |
| `--faint` | `#8A8077` | `#8A8077` | supporting marks only (placeholders, disabled) |
| `--accent` | `#2563EB` | `#60A5FA` | links, focus, selected tabs, active state |
| `--accent-hover` | `#1D4ED8` | `#60A5FA` | link and accent hover |
| `--accent-fill` | `#2563EB` | `#2563EB` | filled controls with white text |
| `--accent-soft` | `#E8EFFD` | `rgba(96,165,250,0.16)` | quiet selection tint |
| `--on-accent` | `#FFFFFF` | `#FFFFFF` | text on a filled accent control |
| `--contrast-bg` | `#181615` | `#F5F1EB` | the site's header call to action |
| `--contrast-fg` | `#FAF8F5` | `#181615` | text on the contrast button |
| `--bar` | `#FAF8F5` | `#141211` | the sticky header (90% over blur) |
| `--on-bar` | `#181615` | `#F5F1EB` | text on the header |
| `--on-bar-muted` | `#5E5650` | `#A89E95` | supporting text on the header |

Measured contrast, not chosen by eye:

| Pair | Light | Dark |
| --- | --- | --- |
| ink on ground | 17.01 | 16.60 |
| ink on surface | 16.03 | 15.54 |
| body on ground | 10.08 | 10.41 |
| body on surface | 9.50 | 9.75 |
| muted on ground | 6.78 | 7.11 |
| muted on surface | 6.39 | 6.65 |
| accent on ground | 4.88 | 7.35 |
| accent on surface | 4.59 | 6.88 |
| white on `--accent-fill` | 5.17 | 5.17 |
| `--contrast-fg` on `--contrast-bg` | 17.01 | 16.03 |
| ink on `--selected` | 17.01 | 13.46 |
| muted on a selected well | 6.23 | 5.76 |
| faint on ground (supporting marks) | 3.65 | 4.83 |
| hairlines (`--border`, `--border-soft`, `--border-strong`) | 1.25–1.44 | 1.28–1.41 |

Rules:

- **One accent.** `--accent` is blue. Links, focus, the current tab underline, the chosen
  segment edge, a meter fill and attention states use it. Nothing decorative borrows it.
- **Hairlines are decorative.** Borders sit below 3:1 by design, as on the site. A control is
  identified by its text, its own shape and its fill, and keyboard focus always draws the 2 px
  blue outline.
- **No red or green.** Status carries an icon and a word. Safe is quiet muted text, attention
  is blue, and the riskiest pill is filled ink (`--negative`) with paper text (`--on-negative`).
  Never colour alone, never a bare dot.
- **Dark is charcoal, not inverted.** Charcoal ground `#141211`, warm off-white text
  `#F5F1EB`, lighter blue `#60A5FA` for text; filled accent controls keep `#2563EB` with white
  text. The header follows the page tone in both modes.
- **The mode follows Windows** through `prefers-color-scheme`, with `[data-theme]` as an
  explicit override. Never hard-code a mode in a component.

`--scrollbar-thumb` (`#A89E95` light, `#5E5650` dark) is only for the scrollbar thumb, a
non-text affordance. It is never used for text or borders.

## 3. Type

Three families, each with one job. No others, and no weights beyond 400, 500, 600 and 700.
All three are bundled with the app and nothing is fetched at runtime. DM Sans and Plus
Jakarta Sans use the `@fontsource-variable` files that are byte-identical to the Google
Fonts variable files on hardenburgh.me (DM Sans `opsz` 9–40 and `wght` 100–1000; Plus
Jakarta Sans `wght` 200–800), not static 9 pt instances. IBM Plex Mono uses the latin
400/500 static files, which match the site byte for byte.

| Token | Family | Job |
| --- | --- | --- |
| `--font-display` | Plus Jakarta Sans Variable 600/700 | page titles, section titles, the brand, dialog titles |
| `--font-sans` | DM Sans Variable 400/500/600 | body, labels, controls, tables |
| `--font-mono` | IBM Plex Mono 400/500 | tile figures, registry paths, commands, times, build numbers |

Scale, following the site's Tailwind breakpoints:

| Token | Size | Use |
| --- | --- | --- |
| `--text-caption` | 12 px | pills, tags, technical detail, metadata, control labels in tracks |
| `--text-sm` | 14 px | supporting text, table heads, controls, buttons |
| `--text-base` | 16 px | body and labels |
| `--text-lg` | 18 px | card headings |
| `--text-xl` | 20 px | insight figures and section titles (`--text-section`) |
| `--text-2xl` | 24 px | tile figures |
| `--text-3xl` | 30 px | reserved |
| `--text-h1` | 36 → 48 → 56 px | page titles at 640 and 1024 px widths |
| `--text-h2` | 30 → 36 px | page and section titles on larger screens |
| `--text-h3` | 20 px | sub-headings, section titles inside a page |

Setting rules:

- Headings use Plus Jakarta Sans bold with `--tracking-display` (−0.025em) and
  `text-wrap: balance`. Prose gets `text-wrap: pretty`.
- Line heights are the site's measured values: body 16/24 (`--leading-normal` 1.5),
  long prose 14/22.75 (`--leading-relaxed` 1.625), controls 14/20 (`--leading-ui`),
  captions and metadata 12/16 (`--leading-caption`), figures 24/32
  (`--leading-figure`). Headings are 1.08 for h1, 1.111 for h2 on desktop (1.2 at the
  30 px step) and 1.4 for h3 and section titles.
- Tabs and nav use 14 px medium; the chosen one is ink with the 2 px blue underline,
  not bolder type.
- Prose stops at `--measure` (68ch). Tables and figures never wrap for the sake of a measure.
- Figures use mono with `font-variant-numeric: tabular-nums` and tight tracking, so a value
  does not change width as it changes.
- Sentence case everywhere. No tracked capitals, no all-caps labels.
- 12 px is the floor for dense metadata and technical detail; do not shrink page copy below
  14 px to fit a control — let the control wrap.

## 4. Space

A 4 px grid, named by step:

| Token | Value | Typical use |
| --- | --- | --- |
| `--space-1` | 4 px | label to value, gaps inside a track |
| `--space-2` | 8 px | inside a pill, icon to word, control gaps |
| `--space-3` | 12 px | table cell padding, inline gaps |
| `--space-4` | 16 px | tile and row padding, page gaps |
| `--space-5` | 20 px | card and panel padding |
| `--space-6` | 24 px | between groups, dialog padding |
| `--space-8` | 32 px | between sections, page padding |
| `--space-10` | 40 px | section breaks |
| `--space-12` | 48 px | empty-state breathing room |
| `--space-16` | 64 px | page bottom |

Rules: gaps inside a group are 1–3; between groups 6; between sections 8. Vertical rhythm is
carried by section spacing and the section head's top margin, not by extra padding on the row.

## 5. Shape and line

- Radii follow the site's Tailwind scale: `--radius-sm` 4 px, `--radius` 6 px (`rounded-md`,
  tags and segmented items), `--radius-lg` 8 px (buttons, inputs, banners, tracks),
  `--radius-xl` 12 px (cards, panels, dialogs, tables), `--radius-pill` 999 px (pills and
  meters).
- `--border-width` is 1 px. `--rule-width` is 2 px and belongs to the tab underline and the
  waterfall head, not to section dividers.
- Shadows belong only to what floats over the page: dialogs, drawers, menus, toasts, and the
  chosen segment on its track (`--shadow-sm`). A card, panel, tile, table or row on the page
  never has one.
- No gradients, no glass, no inner glow. The one translucent surface is the sticky header's
  90% page tone with a 12 px backdrop blur, plus the dialog/drawer backdrop, which must dim
  the page enough to hold attention.
- The app icon is the actual old-world ship artwork from the TOpSide card on hardenburgh.me.
  The same SVG (`src/assets/ship.svg`, copied to `docs/ship.svg`) is shown in the header and
  About dialog. The Windows icon uses two optical sizes generated from it: detailed artwork
  for 256/64 px frames and simplified, bolder-stroked artwork for 48/32/24/16 px frames.

## 6. Motion

| Token | Value | Use |
| --- | --- | --- |
| `--dur-fast` | 120 ms | hover, press, border and background changes |
| `--dur-base` | 200 ms | a panel opening, a state change |
| `--ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | everything that moves |

Motion confirms a change; it never announces one. Nothing loops, nothing bounces, nothing
slides across the page. Under `prefers-reduced-motion: reduce`, every animation and transition
drops to 0.01 ms, iterations cap at one, and smooth scrolling is off. That rule is global and
is not opt-out.

## 7. Focus and forced colours

Focus is an accessibility guarantee, not a style. It is never removed, only replaced:

```css
:focus { outline: none; }
:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
```

This is the site's visible blue focus outline. It follows the control's own corner radius, so
a rounded button keeps its shape while focused. Inside menus and composite widgets that clip
their children, the same 2 px outline is drawn inset (`outline-offset: -2px`) so it stays
visible.

Every interactive element must be reachable by Tab in reading order and must show this ring.
Icon-only controls keep a 44 px hit area (`--target-min`) even when the glyph is 15 px; tabs
use 44 px minimum height.

Under `forced-colors: active` the OS replaces the palette. Three things keep working
explicitly: focus becomes `2px solid Highlight` with a 2 px offset (marked `!important` so no
component ring can hide it), the top bar keeps a `CanvasText` boundary, and the meter keeps a
visible track and highlight fill. The ornament is hidden because it carries no meaning. Test
any new component with forced colours on before calling it done.

The skip link is the first tab stop. It sits off-screen until focused, then appears as a blue
filled control that jumps to `#main`, past the bar and the tabs.

## 8. The shell

The window never scrolls; only the pane inside it does. `html`, `body` and `#root` are 100%
tall, `body` has `overflow: hidden`, and `.content-scroll` owns the scrollbar.

The top bar follows the site's sticky header: the page tone at 90% opacity with a 12 px
backdrop blur, a hairline bottom edge (`--border-soft`), and 56 px minimum height. It has
three zones, in this order:

| Zone | Content | Rule |
| --- | --- | --- |
| Brand | ship mark at 40 px, `TOpSide`, `Windows 11 companion` | one unit; the mark is decorative (`alt=""`) |
| Spacer | — | the middle belongs to nothing; no nav here |
| Actions | `Local only`, Refresh, About | right-aligned; all actions use the quiet rounded-md utility button on `--well`, as on the site |

Navigation lives one row below, in the toolbar: the section tabs on the left as a
`tabs-line` list (14 px medium labels, 2 px blue underline under the active tab, hairline
track along the bottom), the detail control on the right as a rounded-lg segmented well.

Below the toolbar, `.content` is centred and capped at `--content-max` (72.5 rem / 1160 px).
A wider window gets margin, not a wider measure.

## 9. Page rhythm

Three heading levels, three jobs:

- `.page-head` — the view's title and one sentence about it. Once per view.
- `.section-head` — a block within a view: a title and an optional sentence. Used on Overview.
- `.control-group` — a named group of settings, with a note over a rounded-xl card list.

The order inside a section is fixed: head, then content, then nothing else. Actions that
belong to the section sit in the head, right-aligned. Actions that belong to a row sit in the
row. Never put a page-level action inside a section.

## 10. Components

| Class / slot | What it is | Rules |
| --- | --- | --- |
| `.tiles` / `.tile` | a grid of figures that share hairlines | one figure per tile; label, mono value, sub; no shadow |
| `.insights` / `.insight` | rounded-xl cards with a figure, a sentence and a meter | hairline border, `--surface`, no shadow |
| `.control-list` / `.tweak` / `.control-row` | a rounded-xl card list of settings divided by hairlines | label, description, meta, switch; one row per setting |
| `.table` | dense data inside `.table-scroll` | sticky head on `--surface`, hairline rows, tabular figures |
| `.pill` / `.risk` | a small metadata or state tag | rounded-md on `--well`; icon plus word; riskiest is filled ink |
| `.banner` | a page-level message | rounded-lg, hairline border, one action, icon optional |
| `.panel` / `.card` | a bounded block on the page | rounded-xl, hairline border, no shadow |
| `.segmented` / `[data-slot="segmented-control"]` | the site's segmented control | rounded-lg `--well` track, rounded-md items, chosen item raised `--selected` with `--shadow-sm` |
| `.tabs-line` / `[data-slot="tabs-list"]` | underlined page tabs | hairline bottom rule, 2 px `--accent` underline on the active tab |
| `.btn` / `.btn-primary` / `.btn-contrast` / `.btn-sm` | buttons | rounded-lg outline button; primary is filled blue with white text; contrast is the site's ink/paper header CTA; `.btn-sm` is a rounded-md utility button on `--well` |
| `.drawer` | detail that slides over the pane | shadow allowed; header and footer fixed, body scrolls |
| dialog | a decision that needs approval | rounded-xl, shadow allowed; one primary action |
| toast | confirmation of something that happened | icon plus word; never the only record |
| `.empty` | nothing to show yet | the one place the ornament appears |
| `.tech-path`, `.diff-*` | exact registry detail | mono, 12 px, wraps anywhere, on a rounded-lg `--well` panel |

Every control is built with ui-sdk. Do not hand-roll a popup, a focus trap, a listbox or
ARIA. Style from `data-slot` and state attributes; never reach into a component's internals
with a descendant selector that could also hit a dialog rendered inside it. The generated
layer at the end of `ui-sdk.css` maps the remaining ui-sdk primitives onto the same tokens.

The confirm dialog is part of the system, not a screen: its confirm button carries
`data-agent-confirm`, and no styling change may weaken that gate.

## 11. The ornament

There is exactly one: **tumbling blocks**, a rhombus tiling that reads as cubes. It is drawn in
hairline at low strength, as a masked background behind `.empty`, and it appears only where a
page has nothing to show yet — never behind real content, never as a border, never as a
divider. Every empty state carries the `.pattern-blocks` class. It is `aria-hidden` by being a
pseudo-element, and it is hidden under forced colours because it carries no meaning.

The reference site separates sections with tessellated hairline dividers. TOpSide does not:
a desktop pane repeats sections constantly, and a divider at every one would become noise.
The tiling idea survives in the shared hairlines of `.tiles` and in this one empty-state field.

## 12. Writing

Interface copy is part of the design.

- Name the effect, not the mechanism: “Show file extensions”, not “Set HideFileExt to 0”.
  The mechanism belongs in `technical`, in mono.
- One idea per sentence. Sentence case. No exclamation marks, no “simply”, no “just”.
- A figure always carries its unit and its comparison: “12.4 GB free of 476 GB”.
- A status always says what it means for the person: “3 apps have updates”, not “3”.
- Errors say what happened and what to do next. They do not apologise and they do not blame.
- Buttons are verbs: “Review updates”, “Try again”, “Undo”. Not “OK” and not “Submit”.

## 13. Changing the system

1. Change a token, not a literal. If a value has no token, add one and document it here.
2. Re-measure contrast before changing any colour. Put the ratio in the comment beside it.
3. Check both modes and forced colours.
4. Check keyboard order, focus visibility and the 44 px target.
5. Update this document in the same commit as the code.
6. Run `npm test`, `npm run typecheck` and
   `cargo test --manifest-path src-tauri/Cargo.toml`.

A component that cannot follow these rules is not ready, however good it looks.

## 14. What came from hardenburgh.me

| Reference | TOpSide |
| --- | --- |
| cool paper `#FAF8F5`, ink `#181615`, blue `#2563EB` | used directly, with charcoal dark mode |
| Plus Jakarta Sans Variable display, DM Sans Variable body/UI, IBM Plex Mono technical | same Google Fonts files bundled locally; measured sizes and line heights |
| rounded-xl cards with hairline borders and no shadow | kept |
| rounded-md tags and segmented items on a rounded-lg well, raised selected pill | kept |
| sticky translucent header with backdrop blur and hairline edge | kept |
| quiet utility button (the site's Site chip) | used for Refresh and About |
| underlined tab row with hairline track | kept in the toolbar |
| 1160 px centred column | kept as `--content-max` |
| 2 px blue outline focus ring | kept as the single focus treatment |
| figure and ground, Escher-derived tiling | kept as the organising idea and the empty-state ornament |
| tabular figures in mono and in data | kept, extended to every figure |
| `text-wrap: balance` on headings, `pretty` on prose | kept |
| global reduced-motion override | kept, plus an iteration cap |
| forced-colours, skip link, 44 px targets | kept and strengthened |
| tessellated section dividers | folded into the single tumbling-blocks ornament |
| ship artwork from the Projects > TOpSide card | used verbatim as the app icon, header mark and About mark |
| print stylesheet | not applicable to a desktop app |
