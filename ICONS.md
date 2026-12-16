# Fly Diary icons

## Origin

The app ships inline `<svg>` icons in `src/index.html` (plus the attachment
controls created in `src/attachments.js`), with no icon library. New icons follow
those existing drawings: a 24-unit canvas, single-tone stroked outlines in
`currentColor`, round caps and joins, and a 16px display size that matches the
existing chevrons and close glyph.

## Rules

- **Canvas:** `viewBox="0 0 24 24"`; one unit is the coordinate grid. Centerlines
  stay inside the live area 3–21, with optical overshoot to about 2.5–21.5 for
  round shapes (matching the sun, moon and auto-theme circles).
- **View:** straight on, front-facing 2D; no projection.
- **Construction:** stroked paths only. No fills, no filters, no masks, no
  gradients, no `<use>`; cut-outs are made with gaps between separate paths.
- **Weight:** uniform `stroke-width: 2` for every icon, matching the existing
  navigation/step/close icons. Detail is reduced rather than lightened.
- **Ends and corners:** round caps and round joins everywhere
  (`stroke-linecap: round; stroke-linejoin: round`).
- **Tones:** one tone, `currentColor`; no secondary opacity or highlights.
- **Negative space:** details are separate open paths; open lines carry
  `fill="none"` so a selected-state fill only affects the closed body path.
- **Detail and proportion:** few elements, true proportions; every gap between
  strokes is at least ~2 grid units so it stays open at 16px.
- **Modifiers:** `key-off` uses the set's standard diagonal slash (3–21 on both
  axes); warnings/details are not badged.
- **Signature:** no ornament, highlight or backdrop — flat single-tone outline.

## Pipeline

Most paths are drawn directly on the 24-unit grid. The gear is generated from a
polar tooth profile so its teeth are even; keep this helper if the gear is
redrawn:

```js
// teeth around the circle, starting at the top (-90°)
function gearPath({ teeth = 8, rOuter = 8.6, rRoot = 6.2 } = {}) {
  const nums = (n) => Number(n.toFixed(2)).toString();
  const p = [];
  for (let i = 0; i < teeth; i += 1) {
    const a = (-90 + (i * 360) / teeth) * Math.PI / 180;
    for (const [da, r] of [[-14, rRoot], [-8, rOuter], [8, rOuter], [14, rRoot]]) {
      const t = a + (da * Math.PI) / 180;
      p.push([12 + r * Math.cos(t), 12 + r * Math.sin(t)]);
    }
  }
  return `M${p.map(([x, y]) => `${nums(x)} ${nums(y)}`).join("L")}z`;
}
```

`key-off` is the one filled exception: its key strokes are turned into outlines with
`paperjs-offset` (`offsetStroke(path, 1, { cap: "round", join: "round" })`),
united, and a diagonal slash cut band (`offsetStroke(line [4,4]-[20,20], 2.2)`)
is subtracted so the slash has a real gap instead of crossing the key. The
result is exported as one `fill="currentColor" stroke="none" fill-rule="evenodd"`
path; the slash itself stays a normal 2-unit stroked path. The key is rotated
45° (bow at `[6.4, 17.2]`, radius 2.6; shaft along `(1,-1)` to 16.5 units; two
teeth on the down-right side) so the slash crosses the shaft rather than the ring.

## Sizes

- All UI icons are shown at **1rem (16px)** in labeled buttons, modal close
  buttons, the search field and the image empty state; the canvas stays 24.
- Attachment thumbnail controls (`.attachment-control`) show the shared arrow
  and close icons at **0.875rem (14px)** inside their 1.75rem circle.
- Statistics card icons are decorative, **0.9375rem (15px)**, muted colour.
- The smallest tested display size is **16px** (14px for attachment controls).

## Shared parts

- **Chevrons:** left `M15 5l-7 7 7 7`; right `M9 5l7 7-7 7` (exact copies of
  the existing sidebar/date/calendar arrows).
- **Close:** `M6 6l12 12M18 6L6 18` (exact copy of the calendar close icon).
- **Star:** `M12 3.5l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.9l6.1-.8z`
  (the existing favourite star, reused in the favourites stats card).
- **Import/export tray:** `M4.5 15.5v2.7A2.3 2.3 0 0 0 6.8 20.5h10.4a2.3 2.3 0 0 0 2.3-2.3v-2.7`
  shared by `import` (arrow down) and `export` (arrow up).

## Decisions

- Keep `viewBox="0 0 24 24"` and `stroke-width: 2` instead of drawing at 16
  units: the existing inline icons all use the 24 canvas and 2-unit strokes, and
  CSS displays them at 1rem.
- Labeled buttons wrap their `data-i18n` text in a `<span>` so `applyTranslations`
  does not wipe the sibling `<svg>` (it replaces `textContent` on the annotated
  element).
- `.ui-button` applies `display: inline-flex` only via `:not([hidden])` so the
  `hidden` attribute still wins on `#edit-btn` and `#recovery-remove-btn`.
- Attachment control icons are built with `createElementNS` (SVG namespace) in
  `src/icons.js`; static icons stay inline markup in `index.html`.
- No current UI state fills these new icons (`--fill` is not used on them). The
  closed body paths stay fillable for a future selected state; icons whose
  interior details sit on top of a filled body (lock keyhole, book spine,
  clipboard lines) would need those details turned into cut-outs before a filled
  state is introduced.

## Neighbors

Render new icons beside `sun`, `moon`, `star`, `chevron-left` and `close` at
16px, and check both light and dark themes.
