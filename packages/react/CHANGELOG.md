# Changelog

## [0.2.0]

- Replaces the 27-icon `0.1.0` set with **1,798 superellipse icon families** across 7 styles (**12,586 variants**), including 70 `-logo` brand icons (trademarks of their owners).
- **Breaking:** 11 icon names were removed. Suggested replacements: `envelope` → `mail`, `envelope-open` → `mail-open`, `gear` → `settings`, `house` → `home`, `layout-dashboard` → `dashboard`, `lock-open` → `unlock`, `magnifying-glass` → `search`, `pencil` → `edit`, `shield-check` → `shield`, `sliders-horizontal` → `sliders`, `trash-x` → `trash`.
- Tree-shakeable components and per-icon subpath imports for all 1,798 families. Component names and import paths follow the renames above.

## 0.1.0

- Initial public release preparation of `@slatico/react` for **Slatico by Infitus Creative Studio**.
- Tree-shakeable React 18 & 19 SVG components for all 27 Tier 1 icon families across all 7 official styles (`189` style-specific components + `27` unified `<NameIcon variant="..." />` components).
- Supports subpath imports (`@slatico/react/icons/<slug>`), `forwardRef`, SSR-safe `useId()` ID scoping, Duotone customization (`color`, `secondaryColor`, `secondaryOpacity`), and dual-color `Color` customization (`color`, `secondaryColor`).
