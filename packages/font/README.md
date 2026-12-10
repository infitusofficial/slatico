# `@slatico/font`

Production-ready monochrome icon fonts (`WOFF2`, `WOFF`, and `TTF`), CSS stylesheet, and deterministic Unicode Private Use Area (`U+E001`–`U+E706`) codepoint metadata for **Slatico by Infitus Creative Studio**.

## Included Styles (`8,990` Glyphs Total)

Monochrome vector styles compiled into dedicated font families (`1,798` icons per style):

| Style | Font Family Name | CSS Class Pattern | Files (`WOFF2`, `WOFF`, `TTF`) |
| :--- | :--- | :--- | :--- |
| `thin` | `Slatico Thin` | `slatico slatico-<name>-thin` | `slatico-thin.{woff2,woff,ttf}` |
| `light` | `Slatico Light` | `slatico slatico-<name>-light` | `slatico-light.{woff2,woff,ttf}` |
| `regular` | `Slatico Regular` | `slatico slatico-<name>-regular` | `slatico-regular.{woff2,woff,ttf}` |
| `bold` | `Slatico Bold` | `slatico slatico-<name>-bold` | `slatico-bold.{woff2,woff,ttf}` |
| `fill` | `Slatico Fill` | `slatico slatico-<name>-fill` | `slatico-fill.{woff2,woff,ttf}` |

> **Architectural Note:** `duotone` and `color` styles use multi-layer opacity and dual-color fills that cannot be represented in single-color glyph tables. For `duotone` and `color` icons, use `@slatico/svg`, `@slatico/react`, `@slatico/vue`, or `@slatico/web`.

## Installation

```bash
npm install @slatico/font
# or
pnpm add @slatico/font
# or
yarn add @slatico/font
```

## HTML & CSS Usage

Import `@slatico/font/slatico.css` in your bundler entry or link it in HTML:

```ts
import "@slatico/font/slatico.css";
```

Render any monochrome icon using the `slatico` base class and `slatico-<name>-<style>` modifier:

```html
<!-- Decorative icons (hidden from screen readers) -->
<i class="slatico slatico-bell-regular" aria-hidden="true"></i>
<i class="slatico slatico-shield-bold" style="font-size: 28px; color: #FF6040;" aria-hidden="true"></i>
<i class="slatico slatico-arrow-up-right-fill" aria-hidden="true"></i>

<!-- Semantic accessible icon -->
<i class="slatico slatico-wallet-regular" role="img" aria-label="Account Wallet"></i>
```

## Bundle Size & Production Guidance

Measured on the `0.2.0` build (5 styles × 1,798 icons):

| Asset | Size |
| :--- | :--- |
| `dist/slatico.min.css` | ~1.0 MB raw, ~67 KB gzip, ~53 KB Brotli |
| `dist/slatico.css` | ~1.2 MB raw |
| Each `slatico-<style>.woff2` | ~200–225 KB (`fill` ~200 KB, `thin` ~225 KB) |
| Each `slatico-<style>.woff` / `.ttf` | ~280–330 KB / ~590–760 KB |

How this behaves in a browser:

- The stylesheet declares all five font families, but a browser only downloads a `.woff2` once an element actually uses that family. Using only `slatico-*-regular` icons downloads one ~225 KB font, not five.
- The stylesheet itself is large because it contains one rule per icon and style. Always serve it compressed (gzip or Brotli); the compressed size is a small fraction of the raw size.
- The package does not ship per-style stylesheets. In production, keep only what you use: copy `fonts/slatico-<style>.woff2` for the style(s) you need and drop the other styles' `@font-face` blocks and `.slatico-*-<style>` rules (for example with PurgeCSS or Lightning CSS, or a small build script). A Regular-only stylesheet measured ~270 KB raw / ~25 KB gzip.
- For a handful of icons, prefer the tree-shakeable `@slatico/react`, `@slatico/vue` or `@slatico/svg` imports (each icon is its own small module) over the full icon font.

## Programmatic TypeScript Helpers

```ts
import {
  FONT_CODEPOINTS,
  getFontClassName,
  getFontGlyph,
  getFontHtmlSnippet
} from "@slatico/font";

const className = getFontClassName("bell", "regular");
// -> "slatico slatico-bell-regular"

const html = getFontHtmlSnippet("bell", "bold", {
  title: "Notifications"
});
// -> '<i class="slatico slatico-bell-bold" role="img" aria-label="Notifications"></i>'

const glyph = getFontGlyph("home", "fill");
// -> { iconName: "home", style: "fill", codepoint: 57357, codepointHex: "E00D", ... }
```

## License

MIT © Infitus Creative Studio (`infitusofficial`)
