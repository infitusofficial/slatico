# Changelog

## [0.2.0]

- Replaces the 27-icon `0.1.0` set with **1,798 superellipse icon families** across 7 styles (**12,586 variants**), including 70 `-logo` brand icons (trademarks of their owners).
- **Breaking:** 11 icon names were removed. Suggested replacements: `envelope` → `mail`, `envelope-open` → `mail-open`, `gear` → `settings`, `house` → `home`, `layout-dashboard` → `dashboard`, `lock-open` → `unlock`, `magnifying-glass` → `search`, `pencil` → `edit`, `shield-check` → `shield`, `sliders-horizontal` → `sliders`, `trash-x` → `trash`.
- Icon definitions for `<slatico-icon>` cover all 1,798 families. Update `name` values and imports for the renames above.

## 0.1.0

- Initial public release preparation of `@slatico/web` for **Slatico by Infitus Creative Studio**.
- Framework-agnostic `<slatico-icon>` Custom Element with Shadow DOM encapsulation and tree-shakeable icon registration (`registerSlaticoIcons`) for all 27 Tier 1 icon families across all 7 official styles (`189` variants).
- Supports reactive attributes (`name`, `variant`, `size`, `color`, `secondary-color`, `secondary-opacity`, `label`) and SSR markup generation (`buildSlaticoWebElementMarkup`).
