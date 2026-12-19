# TOpSide design system — Warm paper

TOpSide's interface is built on one system, adapted from the one at
[hardenburgh.me](https://hardenburgh.me) ([source](https://github.com/escher-lab/hardenburgh)).
The structure is borrowed: figure and ground, hairlines that tile, a strict top bar, three
type roles, and figures that never shift width. The colour is not. That site is cool paper
with a blue accent; TOpSide is warm paper with the ink itself as the accent, because it sits
next to Windows for hours and because the palette was chosen for this app.

This document is the authority for anything visual. If a screen disagrees with it, the screen
is wrong. The tokens live in `src/styles/tokens.css`, the primitives in `base.css`, and the
app layout in `app.css`.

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
14. [What came from hardenburgh.me](#14-what-came-from-hardenburghme)

---

## 1. The idea

Three rules explain almost every decision.

**Figure and ground.** The page is warm paper; content is ink. Emphasis is a change of
figure: a filled ink button, an ink bar, an ink rule. There is no second hue to reach for, so
there is nothing to decorate with.

**Shapes that tile.** Tiles share their dividing lines like a regular division of the plane:
no gaps, no floating cards, no shadows on things that sit on the page. A grid of five tiles
is one object with five fields, not five objects.

**Data first.** A figure is the largest thing in a tile. A sentence under it says what the
figure means. Tables are dense, with an ink rule at the head. Prose is the exception, not the
default.

The reference site arrives at the same three rules from M. C. Escher's geometry: the same
line belongs to both shapes it separates, and figure and ground can trade places. TOpSide
keeps the geometry and drops the illusion — a desktop tool should never make a person work
out which shape is which.

## 2. Colour

Seven warm neutrals, two modes, one accent.

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--ground` | `#E3CBB1` | `#423938` | the page |
| `--surface` | `#CFB8A3` | `#4B423F` | tiles, rows, panels, wells |
| `--raised` | `#E3CBB1` | `#423938` | hover, chrome wells |
| `--border` | `#968679` | `#685C54` | hairlines between tiles and rows |
| `--border-strong` | `#685C54` | `#CFB8A3` | the edge of a control |
| `--ink` | `#423938` | `#E3CBB1` | text, figures, the accent |
| `--muted` | `#4B423F` | `#CFB8A3` | supporting text |
| `--bar` | `#423938` | `#423938` | the top bar |
| `--on-bar` | `#E3CBB1` | `#E3CBB1` | text on the bar |

Measured contrast, not chosen by eye:

| Pair | Light | Dark |
| --- | --- | --- |
| ink on ground | 7.17 | 7.17 |
| ink on surface | 5.89 | 6.25 |
| muted on ground | 6.25 | 5.89 |
| muted on surface | 5.13 | 5.13 |
| ground on bar | 7.17 | 7.17 |
| surface on bar | 5.89 | 5.89 |
| `--border-strong` on ground | 4.14 | 5.89 |
| `--border` on ground (decorative) | 2.25 | 1.73 |

Rules:

- **One accent.** `--accent` is the ink. Primary buttons, links, the current tab, a selected
  row, a meter fill and focus all use it. It is never decoration, and there is no second
  accent to introduce.
- **Hairlines divide; strong borders bound controls.** `--border` is decorative and may sit
  below 3:1. Anything a person must find and aim at uses `--border-strong`, which clears 3:1
  on both grounds.
- **No red, green, or blue.** Status is a tone of ink plus an icon and a word. Safe is quiet,
  warning is stronger, the riskiest is the filled pill. Never colour alone, never a bare dot.
- **Dark is selected, not inverted.** Ink ground, paper text, the same seven values. The top
  bar stays ink in both modes; a hairline keeps its edge.
- **The mode follows Windows** through `prefers-color-scheme`, with `[data-theme]` as an
  explicit override. Never hard-code a mode in a component.

`--secondary` (`#82746A`) is only for the scrollbar thumb, which is a non-text affordance. It
does not clear 3:1 and must not be used for text or borders.

## 3. Type

Three families, each with one job. No others, and no weights beyond 400, 500, 600 and 700.

| Token | Family | Job |
| --- | --- | --- |
| `--font-display` | Plus Jakarta Sans 700 | page titles, section titles, the brand, dialog titles |
| `--font-sans` | Inter 400/500/600 | body, labels, controls, tables |
| `--font-mono` | IBM Plex Mono 500 | registry paths, commands, times, build numbers |

The reference uses DM Sans for body; TOpSide uses Inter so UI text stays crisp at 13–14 px in
a WebView. That is the one family substitution.

Scale:

| Token | Size | Use |
| --- | --- | --- |
| `--text-caption` | 13 px | pills, technical detail, the floor |
| `--text-sm` | 14 px | supporting text, table heads, controls |
| `--text-base` | 16 px | body and labels |
| `--text-lg` | 18 px | the brand |
| `--text-xl` | 21 px | insight figures |
| `--text-2xl` | 26 px | tile figures |
| `--text-3xl` | 32 px | reserved |
| `--text-h1` | 28–36 px | clamp |
| `--text-h2` | 22–28 px | clamp |
| `--text-h3` | 17–20 px | clamp |

Setting rules:

- Headings get `text-wrap: balance` and `letter-spacing: var(--tracking-display)` (−0.01em).
  Prose gets `text-wrap: pretty`.
- Prose stops at `--measure` (68ch). Tables and figures never wrap for the sake of a measure.
- Figures use `font-variant-numeric: tabular-nums`, so a value does not change width as it
  changes. Mono text gets tabular figures too.
- Body line height is 1.6; headings 1.2; supporting text 1.4.
- Sentence case everywhere. No tracked capitals, no all-caps labels.
- 13 px is the floor. Do not shrink text to fit a control; let the control wrap.

## 4. Space

A 4 px grid, named by step:

| Token | Value | Typical use |
| --- | --- | --- |
| `--space-1` | 4 px | label to value |
| `--space-2` | 8 px | inside a pill, icon to word |
| `--space-3` | 12 px | table cell padding, control gap |
| `--space-4` | 16 px | tile padding, row padding |
| `--space-5` | 20 px | panel padding, bar padding |
| `--space-6` | 24 px | between groups, page padding |
| `--space-8` | 32 px | between sections |
| `--space-10` | 40 px | page bottom on a narrow window |
| `--space-12` | 48 px | empty-state breathing room |

Rules: gaps inside a group are 1–3; between groups 6; between sections 8. Vertical rhythm is
carried by the section head's top margin, not by extra padding on the section.

## 5. Shape and line

- Radii: `--radius-sm` 2 px, `--radius` 4 px, `--radius-lg` 6 px, `--radius-pill` 999 px.
  Corners are cut, not rounded off. Tiles and panels use `--radius`; pills use `--radius-pill`.
- `--border-width` is 1 px. `--rule-width` is 2 px and belongs to one thing: the ink rule that
  heads a table or a group of controls.
- Shadows belong only to what floats over the page: dialogs, drawers, menus, toasts. A tile,
  panel, card or row on the page never has one.
- No gradients, no glass, no inner glow. The one translucent surface is the dialog backdrop,
  which must dim the page enough to hold attention.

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
:focus-visible { outline: none; box-shadow: var(--focus-ring); }
```

`--focus-ring` draws a 2 px surface gap and a 2 px ink ring, so it reads on the page, on a
tile, and inside a dialog. The ring follows the element's own corner radius; do not override
the radius on focus.

Every interactive element must be reachable by Tab in reading order and must show this ring.
Icon-only controls keep a 44 px hit area (`--target-min`) even when the glyph is 15 px.

Under `forced-colors: active` the OS replaces the palette. Three things keep working
explicitly: focus becomes `2px solid Highlight` with a 2 px offset, the top bar keeps a
`CanvasText` boundary, and the meter keeps a visible track and fill. Test any new component
with forced colours on before calling it done.

The skip link is the first tab stop. It sits off-screen until focused, then appears as an
ink control that jumps to `#main`, past the bar and the tabs.

## 8. The shell

The window never scrolls; only the pane inside it does. `html`, `body` and `#root` are 100%
tall, `body` has `overflow: hidden`, and `.content-scroll` owns the scrollbar. With only a
minimum height, a long list would grow the page and a sticky table head would stop sticking.

The top bar is three zones, in this order:

| Zone | Content | Rule |
| --- | --- | --- |
| Brand | rope mark at 40 px, `TOpSide`, `Windows 11 companion` | one unit; the mark is decorative (`alt=""`) |
| Spacer | — | the middle belongs to nothing; no nav here |
| Actions | `Local only`, Refresh, About | right-aligned; buttons use the bar's own colours |

Navigation lives one row below, in the toolbar: the section tabs on the left, the detail
control on the right. Keeping the bar to three zones is what makes it read at a glance; do not
add a fourth.

Below the toolbar, `.content` is centred and capped at `--content-max` (74 rem). A wider
window gets margin, not a wider measure.

## 9. Page rhythm

Three heading levels, three jobs:

- `.page-head` — the view's title and one sentence about it. Once per view.
- `.section-head` — a block within a view: a title and an optional sentence. Used on Overview.
- `.control-group` — a named group of settings, with a note and a `2px` ink rule over the list.
  Used on Controls.

The order inside a section is fixed: head, then content, then nothing else. Actions that
belong to the section sit in the head, right-aligned. Actions that belong to a row sit in the
row. Never put a page-level action inside a section.

## 10. Components

| Class | What it is | Rules |
| --- | --- | --- |
| `.tiles` / `.tile` | a grid of figures that share hairlines | one figure per tile; label, value, sub; no shadow |
| `.insights` / `.insight` | a figure with a sentence and a meter | 2 px ink rule on top, hairline between rows |
| `.control-row` | a labelled switch with risk and detail | label, description, meta, switch; one row per setting |
| `.table` | dense data | sticky head, ink rule on top, tabular figures, hairline rows |
| `.pill` / `.risk` | a small state word | icon plus word; the riskiest is filled, never red |
| `.banner` | a page-level message | one sentence, one action, icon optional |
| `.panel` / `.card` | a bounded block on the page | hairline border, no shadow |
| `.drawer` | detail that slides over the pane | shadow allowed; header and footer fixed, body scrolls |
| dialog | a decision that needs approval | shadow allowed; one primary action |
| toast | confirmation of something that happened | icon plus word; never the only record |
| `.empty` | nothing to show yet | the one place the ornament appears |
| `.tech-path`, `.diff-*` | exact registry detail | mono, 13 px, wraps anywhere |

Every control is built with ui-sdk. Do not hand-roll a popup, a focus trap, a listbox or
ARIA. Style from `data-slot` and state attributes; never reach into a component's internals
with a descendant selector that could also hit a dialog rendered inside it.

The confirm dialog is part of the system, not a screen: its confirm button carries
`data-agent-confirm`, and no styling change may weaken that gate.

## 11. The ornament

There is exactly one: **tumbling blocks**, a rhombus tiling that reads as cubes. It is drawn in
hairline at 22% strength, as a masked background behind `.empty`, and it appears only where a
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
| figure and ground, Escher-derived tiling | kept as the organising idea |
| hairline borders, cut corners, no shadows on flat content | kept |
| display / body / mono type roles | kept; body is Inter rather than DM Sans |
| `text-wrap: balance` on headings, `pretty` on prose | kept |
| tabular figures in mono and in data | kept, extended to every figure |
| three-zone top bar with a hairline edge | kept, in ink, with navigation moved to the toolbar |
| 1160 px centred measure | kept as 74 rem |
| global reduced-motion override | kept, plus an iteration cap |
| visible focus ring, skip link, forced-colours rules | kept |
| tessellated section dividers | folded into the single tumbling-blocks ornament |
| cool paper `#FAF8F5`, ink `#181615` | replaced by the warm paper palette |
| blue accent `#2563EB` | replaced by ink as the only accent |
| sticky page header with backdrop blur | replaced by a fixed ink bar; the window never scrolls |
| print stylesheet | not applicable to a desktop app |
