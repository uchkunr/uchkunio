---
name: create-sketch
description: >-
  Use this skill when creating, editing, or previewing hand-drawn
  Excalidraw-style SVG diagrams for uchkun.io blog posts using
  scripts/sketches/lib.ts and scripts/sketches/build.ts.
---

# Create a Sketch

Sketches are code-generated hand-drawn SVGs using `roughjs` and Excalidraw's Virgil font (text converted to SVG paths so no webfont loads at runtime). Never edit files in `public/sketches/` by hand. Always modify `scripts/sketches/build.ts` and regenerate.

## Workflow

1. Read `scripts/sketches/build.ts` and `scripts/sketches/lib.ts` to reuse existing helpers (`raceChart`, `during`, `Sketch`).
2. Register each sketch under `<post>/<name>`:
   ```ts
   sketches["keyset/offset-vs-keyset"] = () => {
     const s = new Sketch(860, 320, "Title: the finding with its numbers, used as SVG <title>");
     s.rect(x, y, w, h, { fill: FILL.gray });
     s.text("label", cx, baseline, { anchor: "middle", size: 19 });
     s.arrow(x1, y1, x2, y2, { stroke: STROKE.red, dashed: true });
     return s.toSVG();
   };
   ```
3. Generate and preview:
   ```bash
   pnpm sketches <post>          # writes public/sketches/<post>/<name>.svg
   pnpm sketches:preview <post>  # writes PNGs to <os tmpdir>/sketches-preview
   ```
4. Open and visually inspect every generated PNG preview. Check for clipped text, labels touching box borders or arrows, awkward spacing, and unreadable text. Adjust coordinates and regenerate until clean.

## Design rules

- **API (`Sketch`):** `rect`, `ellipse`, `line`, `arrow`, `text`, `group(attrs, draw)`. Shape options: `stroke`, `strokeWidth`, `fill`, `fillStyle` (`"hachure"`, `"solid"`, `"cross-hatch"`, `"zigzag"`), `roughness`, `dashed`.
- **Palette (consistent meaning):**
  - `FILL.green` / `STROKE.green`: good outcome, fast path, fixed behavior.
  - `FILL.red` / `STROKE.red`: failure, lost message, slow path.
  - `FILL.blue` / `STROKE.blue` and `FILL.violet` / `STROKE.violet`: services and components.
  - `FILL.yellow`: storage, database, queue, or broker.
  - `FILL.gray`: neutral context.
  - `INK` for primary text, `MUTED` for captions/guides.
- **Sizing and legibility:**
  - Canvas width: `760` to `900` px (CSS lets sketches break out slightly on screens >= `52rem`).
  - `y` in `s.text()` is the **baseline**.
  - Sketches render at roughly 0.7 to 0.8x size: minimum font size is `15` (enforced by `lib.ts`); use `19` to `22` for labels.
  - Estimate text width as `~0.5 * size * chars` and leave generous padding inside boxes.
- **Virgil glyph support:** `lib.ts` throws if Virgil lacks a glyph for a character. Keep labels in English technical terms and numbers so one SVG serves Uzbek, English, and Russian posts; explain in each post's translated alt text.
- **Light background only:** dark mode automatically applies `filter: invert(93%) hue-rotate(180deg)` via `src/styles/global.css`. Never draw dark-mode-specific SVGs.

## Animation

- **Benchmark bars:** use `raceChart(title, subtitle, lanes, cycle?, width?)`. Use real time when it fits inside ~4s; otherwise scale timings and state the factor in `subtitle` (for example, `"slowed down 25x"`).
- **Custom animation:** wrap elements in `s.group('class="name"', ...)` and pass `(motion, still)` to `s.toSVG(motion, still)`.
  - `during(cls, cycle, from, to)` shows a group between `from` and `to` seconds of each cycle.
  - Move groups with `@keyframes` and `transform: translate(Xpx, Ypx)` from origin.
  - `motion` runs only under `prefers-reduced-motion: no-preference`.
  - `still` always applies (including in reduced-motion browsers and `sketches:preview`) and must communicate the full takeaway on its own.

## Verification

- `pnpm sketches <post>` runs without missing-glyph errors.
- PNG previews inspected via `pnpm sketches:preview <post>`.
- Embedded in all three language versions of the post with matching path and translated alt text.
- `pnpm build` passes and dark mode inversion looks legible in a browser.
