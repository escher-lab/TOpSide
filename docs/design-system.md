# TOpSide design system — warm paper, light only

TOpSide uses a warm-paper editorial interface: a light-only Swiss-minimal
broadsheet built from warm paper `#FAF8F5`, ink `#181615`, warm stone surfaces
`#F1ECE4`, hairline rules and one restrained blue accent `#2563EB`. There is no
dark mode, no theme toggle, no `prefers-color-scheme: dark` override and no
`data-theme` switch. The interface always renders in light mode.

This document is the authority for anything visual. If a screen disagrees with
it, the screen is wrong. The tokens live in `src/styles/tokens.css`, the
primitives in `base.css`, the ui-sdk skin in `ui-sdk.css`, and the app layout in
`app.css`.

Contents

1. [The idea](#1-the-idea)
2. [Colour](#2-colour)
3. [Type](#3-type)
4. [Space](#4-space)
5. [Shape and elevation](#5-shape-and-elevation)
6. [Motion](#6-motion)
7. [Focus and forced colours](#7-focus-and-forced-colours)
8. [The shell](#8-the-shell)
9. [Page rhythm](#9-page-rhythm)
10. [Components](#10-components)
11. [The ornament](#11-the-ornament)
12. [Writing](#12-writing)
13. [Changing the system](#13-changing-the-system)
14. [Provenance](#14-provenance)

---

## 1. The idea

Three rules explain almost every decision.

**Paper and ink.** The page is warm paper `#FAF8F5`; content is ink
`#181615`. Standard cards sit on the paper tone with a 1 px border and no
shadow. Featured, callout, diff and confirmation panels sit on warm stone
`#F1ECE4` with the same 1 px border and 12 px radius. One blue accent belongs
to action, selection, focus and attention — never decoration.

**Flat surfaces, quiet lift.** Cards, panels, tiles, tables and rows are flat.
Elevation is reserved for the chosen segment on a track, tags and pills, and
modal or confirmation dialogs. Nothing else carries a box shadow.

**Data first.** Figures use IBM Plex Mono with tabular numerals so values do
not shift width as they change. Prose is DM Sans, capped at `--measure`, and
headings and brand use Plus Jakarta Sans. Labels are sentence case; no tracked
capitals are used as decoration.

## 2. Colour

Warm neutrals, one light mode, one blue accent. All values are defined once in
`src/styles/tokens.css`; components consume tokens only.

| Token | Value | Role |
| --- | --- | --- |
| `--bg-page` | `#FAF8F5` | the page and standard cards |
| `--bg-surface` | `#F1ECE4` | featured/callout panels, segmented tracks, utility buttons, inputs, table heads |
| `--bg-surface-hover` | `#E7E0D5` | default-button hover and stone hover surfaces |
| `--border-subtle` | `#E5DFD7` | hairline dividers inside cards and tables |
| `--border-default` | `#DFD8CE` | card, panel, utility-button and input edge |
| `--border-strong` | `#D8D0C5` | inputs and inset lines |
| `--border-hover` | `#BEB5A9` | card and utility-button hover edge |
| `--text-primary` | `#181615` | headings, labels, active navigation and primary action fill |
| `--text-primary-hover` | `#302B28` | hover for ink-filled controls |
| `--text-body` | `#433D39` | descriptions, prose and supporting copy |
| `--text-muted` | `#5E5650` | metadata, captions, inactive navigation and placeholders with meaning |
| `--text-separator` | `#8A8077` | supporting marks only (disabled text, outside calendar days) |
| `--accent` | `#2563EB` | links, focus, active tabs, selected segments and attention |
| `--accent-hover` | `#1D4ED8` | link and primary-button hover |
| `--accent-border-hover` | `rgba(37, 99, 235, 0.45)` | hover edge for interactive tags and pills |
| `--accent-soft` | `rgba(37, 99, 235, 0.10)` | quiet selection tint |
| `--modal-backdrop` | `rgba(0, 0, 0, 0.60)` | dialog and drawer backdrop |
| `--white` | `#FFFFFF` | text on filled accent controls and switch thumbs |
| `--bar-translucent` | `rgba(250, 248, 245, 0.90)` | sticky translucent header, sidebar and toolbar |
| `--scrollbar-thumb` | `#A89E95` | scrollbar thumb only, never text or borders |
| `--scrollbar-track` | `var(--bg-surface)` | scrollbar track only |
| `--ornament` | `#D2C9BC` | the tumbling-blocks empty-state ornament |

Status is expressed with an icon and a word, never colour alone:

| Token | Value | Use |
| --- | --- | --- |
| `--status-positive` | `var(--text-muted)` | safe or on: quiet ink, with icon and word |
| `--status-warning` | `var(--accent)` | attention: blue, with icon and word |
| `--status-negative` | `var(--text-primary)` | riskiest or error: filled ink, with icon and word |
| `--status-on-negative` | `var(--bg-page)` | text and icons on filled ink |

Measured contrast, not chosen by eye:

| Pair | Ratio | Note |
| --- | --- | --- |
| `--text-primary` on `--bg-page` | 17.01 | AAA |
| `--text-primary` on `--bg-surface` | 15.34 | AAA |
| `--text-primary` on `--bg-surface-hover` | 13.76 | AAA |
| `--text-body` on `--bg-page` | 10.08 | AAA |
| `--text-body` on `--bg-surface` | 9.09 | AAA |
| `--text-muted` on `--bg-page` | 6.78 | AA |
| `--text-muted` on `--bg-surface` | 6.11 | AA |
| `--text-muted` on `--bg-surface-hover` | 5.48 | AA |
| `--accent` on `--bg-page` | 4.88 | AA for normal text |
| `--white` on `--accent` | 5.17 | AA |
| `--white` on `--accent-hover` | 6.70 | AA |
| `--bg-page` on `--text-primary` | 17.01 | high-contrast confirm and tooltip |
| `--text-separator` on `--bg-page` | 3.65 | supporting marks only, not body copy |

Rules:

- **One accent.** `--accent` marks links, focus, the active tab underline, the
  active sidebar indicator, selected segments, meter fills and attention states.
  Nothing decorative borrows it.
- **Hairlines are decorative.** Borders sit below 3:1 by design. A control is
  identified by its text, shape and fill, and keyboard focus always draws the
  2 px blue outline.
- **No red or green.** Status always carries an icon and a word. Do not use
  colour alone and never draw a bare coloured dot.
- **Stone panels carry body copy in `--text-primary` or `--text-body`.** Accent
  text is for links on the paper page, not long prose on stone.
- **Light only.** Do not add `prefers-color-scheme: dark`, `[data-theme]`, a
  theme toggle, or charcoal palette tokens. The app icon SVG has no dark-mode
  media block either.

## 3. Type

Three locally bundled families, each with one job. No others, and no weights
beyond 400, 500, 600 and 700. Nothing is fetched at runtime.

| Token | Family | Weights | Job |
| --- | --- | --- | --- |
| `--font-display` | Plus Jakarta Sans Variable | 600, 700 | page titles, section titles, brand, dialog titles |
| `--font-sans` | DM Sans Variable | 400, 500, 600 | body, labels, controls, tables, navigation |
| `--font-mono` | IBM Plex Mono | 400, 500 | tile figures, registry paths, commands, times, build numbers |

All are imported in `src/main.tsx` from `@fontsource-variable` and
`@fontsource` latin files: Plus Jakarta Sans `wght.css`, DM Sans `opsz.css`,
and IBM Plex Mono latin 400/500. Do not add a CDN or remote font request.

Scale:

| Token | Size | Use |
| --- | --- | --- |
| `--text-caption` | 12 px | pills, tags, technical detail, metadata, compact controls |
| `--text-sm` | 14 px | supporting text, table heads, controls, buttons, tabs |
| `--text-base` | 16 px | body and labels |
| `--text-lg` | 18 px | card headings |
| `--text-xl` | 20 px | insight figures and section titles (`--text-section`) |
| `--text-2xl` | 24 px | tile figures |
| `--text-3xl` | 30 px | reserved |
| `--text-h1` | 36 → 48 → 56 px | page titles at 640 and 1024 px widths |
| `--text-h2` | 30 → 36 px | page and section titles on larger screens |
| `--text-h3` | 20 px | sub-headings, section titles inside a page |

Setting rules:

- Headings use Plus Jakarta Sans bold with `--tracking-display` (-0.025em) and
  `text-wrap: balance`. Prose gets `text-wrap: pretty`.
- Measured line heights: body 16/24 (`--leading-normal` 1.5), long prose 14/22.75
  (`--leading-relaxed` 1.625), controls 14/20 (`--leading-ui`), captions and
  metadata 12/16 (`--leading-caption`), figures 24/32 (`--leading-figure`).
  Headings use 1.08 for h1, 1.111 for h2 on desktop (1.2 at the 30 px step) and
  1.4 for h3 and section titles.
- Tabs and navigation use 14 px medium. The active item is ink with a 2 px blue
  underline or indicator — not bolder type.
- Prose stops at `--measure` (68ch). Tables and figures never wrap for the sake
  of a measure.
- Figures use mono with `font-variant-numeric: tabular-nums`, so a value never
  changes width as it changes.
- Sentence case throughout. 12 px is the floor for dense metadata and technical
  detail; do not shrink page copy below 14 px to fit a control — let it wrap.

## 4. Space

A 4 px grid, named by step:

| Token | Value | Typical use |
| --- | --- | --- |
| `--space-1` | 4 px | label to value, gaps inside a track |
| `--space-2` | 8 px | inside a pill, icon to word, control gaps |
| `--space-3` | 12 px | table cell padding, inline gaps |
| `--space-4` | 16 px | tile and row padding, page gaps |
| `--space-5` | 20 px | compact card and row padding |
| `--space-6` | 24 px | featured panel padding, gaps between groups |
| `--space-8` | 32 px | between sections, page padding |
| `--space-10` | 40 px | section breaks |
| `--space-12` | 48 px | empty-state breathing room |
| `--space-16` | 64 px | page bottom |

Gaps inside a group are 1–3; between groups 6; between sections 8–10. Vertical
rhythm comes from section spacing and the section head's top rule, not from
extra padding on rows.

## 5. Shape and elevation

| Token | Value | Use |
| --- | --- | --- |
| `--radius-sm` | 4 px | inner menu items and small insets |
| `--radius` | 6 px | compact buttons, tags, pills, inner active tabs and segments, tech paths |
| `--radius-lg` | 8 px | primary and utility buttons, inputs and segmented tracks |
| `--radius-xl` | 12 px | cards, panels, dialogs, drawers, callouts, diffs and tables |
| `--radius-pill` | 999 px | pills and meters |
| `--border-width` | 1 px | every hairline border and divider |
| `--rule-width` | 2 px | active tab underline and active nav indicator only |

Elevation is deliberately small and specific:

| Token | Value | Use |
| --- | --- | --- |
| `--shadow-tag` | `0 1px 0 rgba(24, 22, 21, 0.04)` | tags and pills only |
| `--shadow-segment` | `0 1px 2px rgba(24, 22, 21, 0.06)` | active segment on its track only |
| `--shadow-dialog` | `0 24px 48px -12px rgba(24, 22, 21, 0.28), 0 8px 16px -8px rgba(24, 22, 21, 0.14)` | modal, confirmation and drawer panels only |

Rules:

- Standard cards and stone panels never have shadows; they use a 1 px border.
- The single translucent surfaces are the sticky header, sidebar and toolbar
  (`--bar-translucent` at 90% paper with a 12 px backdrop blur) and the modal
  backdrop (`--modal-backdrop` at 60% black with a light 4 px blur).
- No gradients, glass effects or inner glows.
- The app icon is the old-world ship mark in `src/assets/ship.svg`, mirrored in
  `docs/ship.svg`. The same SVG appears in the header and About dialog. Windows
  icon frames use optical versions of the same artwork.

## 6. Motion

| Token | Value | Use |
| --- | --- | --- |
| `--dur-fast` | 150 ms | hover, focus-colour, border and background changes |
| `--dur-base` | 200 ms | panel opening, fade and state change |
| `--ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | everything that moves |

Motion confirms a change; it never announces one. Transitions are limited to
colour, border, opacity and transform. Nothing loops, bounces or slides across
the page. Under `prefers-reduced-motion: reduce`, every animation and transition
drops to 0.01 ms, iterations cap at one, and smooth scrolling is disabled. That
rule is global and not opt-out.

## 7. Focus and forced colours

Focus is an accessibility guarantee, not a style. It is never removed, only
replaced:

```css
:focus { outline: none; }
:focus-visible {
  outline: 2px solid #2563EB;
  outline-offset: 2px;
}
a:not(.btn):focus-visible { outline-offset: 4px; }
```

Text navigation and tab links use a 4 px offset so the outline clears the
2 px active underline. Inside menus and composite widgets that clip their
children, the same 2 px outline is drawn inset (`outline-offset: -2px`).

Every interactive element must be reachable by Tab in reading order and must
show this ring. Icon-only controls keep a 44 px hit area (`--target-min`) even
when the glyph is small; tabs and rows use 44 px minimum height.

Under `forced-colors: active` the OS replaces the palette. Focus becomes
`2px solid Highlight` with a 2 px offset and `!important` so no component ring
can hide it. The top bar keeps a `CanvasText` boundary, the meter keeps a
visible track and highlight fill, and the ornament is hidden because it
carries no meaning. Test any new component with forced colours on.

The skip link is the first tab stop. It sits off-screen until focused, then
appears as a blue filled control that jumps to `#main`, past the header and
tabs.

## 8. The shell

The window never scrolls; only the pane inside it does. `html`, `body` and
`#root` are 100% tall, `body` has `overflow: hidden`, and `.content-scroll` owns
the scrollbar.

The header is sticky translucent paper (`--bar-translucent`, 12 px blur), with a
1 px bottom rule (`--border-subtle`) and 56 px minimum height. The sidebar, when
a view uses one, uses the same translucent paper, a 1 px right rule, and muted
inactive items that turn ink on hover; the active item is ink with a 2 px blue
indicator. The toolbar below the header is also sticky translucent paper with a
1 px bottom rule.

The header has three zones:

| Zone | Content | Rule |
| --- | --- | --- |
| Brand | ship mark at 40 px, `TOpSide`, `Windows 11 companion` | one unit; the mark is decorative (`alt=""`) |
| Spacer | — | the middle belongs to nothing |
| Actions | `Local only`, Refresh, About | right-aligned; Refresh and About use compact stone utility buttons |

Navigation lives in the toolbar: the section tabs on the left as a `tabs-line`
list (14 px medium labels, 2 px blue underline on the active tab, hairline
bottom track), the detail level on the right as a segmented control.

Below the toolbar, `.content` is centred and capped at `--content-max`
(72.5 rem / 1160 px). A wider window gets margin, not a wider measure.

## 9. Page rhythm

Three heading levels, three jobs:

- `.page-head` — the view's title and one sentence about it. Once per view.
- `.section-head` — a block within a view: a title and an optional sentence,
  separated from the previous block by a hairline top rule. Used on Overview.
- `.control-group` — a named group of settings, with a note over a rounded-xl
  paper card list.

The order inside a section is fixed: head, then content, then nothing else.
Actions that belong to the section sit in the head, right-aligned. Actions that
belong to a row sit in the row. Never put a page-level action inside a section.

## 10. Components

| Class / slot | What it is | Rules |
| --- | --- | --- |
| `.tiles` / `.tile` | a grid of figures that share hairlines | one figure per tile; label, mono value, sub; no shadow |
| `.insights` / `.insight` | paper cards with a figure, a sentence and a meter | 1 px default border, 12 px radius, 20–24 px padding, hover border `--border-hover`, no shadow |
| `.control-list` / `.tweak` / `.control-row` | a rounded-xl paper card list of settings divided by hairlines | label, description, meta, switch; 20 px row padding; last row has no bottom rule |
| `.table` | dense data inside `.table-scroll` | sticky head on stone, hairline rows, tabular figures; `.table-scroll` is paper, 1 px border, 12 px radius |
| `.pill` / `.risk` | a small metadata or state tag | transparent fill, 1 px default border, 6 px radius, 12 px medium body text, `--shadow-tag`; interactive pills may lift `-1px` with `--accent-border-hover`; the riskiest risk tag is filled ink with paper text |
| `.banner` / `.preview-banner` | a callout or page-level message | stone surface, 1 px default border, 12 px radius, 16 px padding |
| `.card` | a standard bounded block | paper surface, 1 px default border, 12 px radius, 20 px padding, optional hover border |
| `.panel` | a featured callout | stone surface, 1 px default border, 12 px radius, 24 px padding |
| `.segmented` / `[data-slot="segmented-control"]` | segmented control | 8 px radius stone track, 1 px default border, 4 px padding; 6 px radius items; active item is paper fill with ink text and `--shadow-segment`; inactive is muted |
| `.tabs-line` / `[data-slot="tabs-list"]` | underlined page tabs | 1 px bottom track, muted inactive tabs, ink active tab with 2 px blue underline; 44 px targets |
| `.btn` / `.btn-primary` / `.btn-contrast` / `.btn-sm` | buttons | 8 px radius stone utility button with default border and hover surface; `.btn-primary` is blue with white text; `.btn-contrast` is filled ink with paper text; `.btn-sm` is a 6 px radius compact stone utility button; `.btn-ghost` is transparent until hover |
| `.diff` / `.diff-row` | HKCU before/after diff | stone panel, 1 px default border, 12 px radius, internal hairline row dividers, mono 12 px technical values |
| `.tech-path` | exact registry path | stone well with 1 px default border, 6 px radius, mono 12 px, wraps anywhere |
| `.drawer` | detail that slides over the pane | paper surface, 12 px radius where floating, `--shadow-dialog`; header and footer fixed, body scrolls |
| dialog / confirmation | a decision that needs approval | 12 px radius paper panel, 1 px default border, `--shadow-dialog`, 60% black backdrop with light blur, stone DiffView, hairline footer |
| toast | confirmation of something that happened | border and status icon plus word; never colour alone and never the only record |
| `.empty` | nothing to show yet | centered muted copy; the one place the ornament appears |

Every control is built with ui-sdk. Do not hand-roll a popup, focus trap,
listbox or ARIA. Style from `data-slot` and state attributes; never reach into a
component's internals with a descendant selector that could also hit a dialog
rendered inside it. The generated layer at the end of `ui-sdk.css` maps the
remaining ui-sdk primitives onto the same tokens and is layered so unlayered
rules win.

Apply the system consistently across Overview, Controls and switches, Plain and
Technical views, HKCU diff previews, the confirmation modal, History, Startup
and winget Updates. Do not let a view keep an old token, old radius or dark-mode
assumption.

The confirm dialog is part of the system, not a screen: its confirm action uses
`.btn-contrast` (ink fill, paper text), and its confirm button carries
`data-agent-confirm`. No styling change may weaken that gate.

## 11. The ornament

There is exactly one ornament: **tumbling blocks**, a rhombus tiling that reads
as cubes. It is drawn in hairline `--ornament` at low strength, as a masked
background behind `.empty`, and appears only where a page has nothing to show
yet — never behind real content, never as a border, never as a divider. Every
empty state carries `.pattern-blocks`. It is hidden under forced colours
because it carries no meaning.

A desktop pane repeats sections constantly, so dividers between sections are
single 1 px `--border-subtle` rules rather than tiled patterns. The tiling idea
survives in the shared hairlines of `.tiles` and in the empty-state field.

## 12. Writing

Interface copy is part of the design.

- Name the effect, not the mechanism: "Show file extensions", not "Set
  HideFileExt to 0". The mechanism belongs in `technical`, in mono.
- One idea per sentence. Sentence case. No exclamation marks, no "simply", no
  "just".
- A figure always carries its unit and comparison: "12.4 GB free of 476 GB".
- A status says what it means for the person: "3 apps have updates", not "3".
- Errors say what happened and what to do next. They do not apologise and do not
  blame.
- Buttons are verbs: "Review updates", "Try again", "Undo". Not "OK" and not
  "Submit".

## 13. Changing the system

1. Change a token, not a literal. If a value has no token, add one to
   `src/styles/tokens.css` and document it here.
2. Re-measure contrast before changing any colour. Put the ratio in the comment
   beside it and in the table above.
3. Keep the interface light only; do not add dark-mode media queries, theme
   attributes or a toggle.
4. Check forced colours, keyboard order, focus visibility and the 44 px target.
5. Update this document in the same commit as the code.
6. Run `npm test`, `npm run typecheck` and
   `cargo test --manifest-path src-tauri/Cargo.toml`.

A component that cannot follow these rules is not ready, however good it looks.

## 14. Provenance

The warm-paper palette, editorial typography and local-only ethos are TOpSide's
own. The old-world ship artwork comes from the TOpSide card on
[hardenburgh.me](https://hardenburgh.me) and is kept as the app icon, header
mark and About mark. Other core ideas kept from the reference include the
1160 px centred column, figure-and-ground layout, hairline cards, the single
2 px blue focus outline, tabular figures in mono and data, and the global
reduced-motion and forced-colours guarantees. The old cool-paper palette and
the charcoal dark mode are no longer part of the system.
