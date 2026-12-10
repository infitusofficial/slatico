# Changelog

## [0.2.0]

- Replaces the 27-icon `0.1.0` set with **1,798 superellipse icon families** across 7 styles (**12,586 variants**), including 70 `-logo` brand icons (trademarks of their owners).
- **Breaking:** 11 icon names were removed. Suggested replacements: `envelope` → `mail`, `envelope-open` → `mail-open`, `gear` → `settings`, `house` → `home`, `layout-dashboard` → `dashboard`, `lock-open` → `unlock`, `magnifying-glass` → `search`, `pencil` → `edit`, `shield-check` → `shield`, `sliders-horizontal` → `sliders`, `trash-x` → `trash`.
- SVG files, sprites and symbol IDs now cover all 12,586 variants.

## 0.1.0

- Initial public release preparation of `@slatico/svg` for **Slatico by Infitus Creative Studio**.
- Includes all 27 Tier 1 production icon families across all 7 official styles (`189` total SVG assets and 7 style sprite sheets).
- Provides `renderSvgMarkup`, `getSvgAsset`, `getSvgSprite`, `getSpriteSymbolId`, and `scopeSvgIds` with full support for monochrome `color`, Duotone `secondaryColor` and `secondaryOpacity`, and dual-color `Color` customization (`--slatico-primary-color` and `--slatico-secondary-color`).
