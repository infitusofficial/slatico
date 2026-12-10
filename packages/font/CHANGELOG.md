# Changelog

## [0.2.0]

- Replaces the 27-icon `0.1.0` set with **1,798 superellipse icon families** across 7 styles (**12,586 variants**), including 70 `-logo` brand icons (trademarks of their owners).
- **Breaking:** 11 icon names were removed. Suggested replacements: `envelope` → `mail`, `envelope-open` → `mail-open`, `gear` → `settings`, `house` → `home`, `layout-dashboard` → `dashboard`, `lock-open` → `unlock`, `magnifying-glass` → `search`, `pencil` → `edit`, `shield-check` → `shield`, `sliders-horizontal` → `sliders`, `trash-x` → `trash`.
- 8,990 glyphs (`thin`, `light`, `regular`, `bold`, `fill`).
- **Breaking:** codepoints were reassigned (now `U+E001`–`U+E706`). Use the CSS class names or `getFontGlyph` instead of hard-coded values.

## 0.1.0

- Initial public release preparation of `@slatico/font` for **Slatico by Infitus Creative Studio**.
- Compiles all 27 Tier 1 icon families across the 5 monochrome styles (`thin`, `light`, `regular`, `bold`, `fill`) into 5 font families (`135` glyphs total) in `WOFF2`, `WOFF`, and `TTF` formats.
- Provides deterministic Private Use Area (`U+E001`–`U+E01C`) codepoints (`codepoints.json`), `slatico.css` stylesheet (`slatico slatico-<name>-<style>`), and typed helper utilities (`getFontClassName`, `getFontGlyph`, `getFontHtmlSnippet`).
