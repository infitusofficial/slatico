# Changelog

## [0.2.0]

- Replaces the 27-icon `0.1.0` set with **1,798 superellipse icon families** across 7 styles (**12,586 variants**), including 70 `-logo` brand icons (trademarks of their owners).
- **Breaking:** 11 icon names were removed. Suggested replacements: `envelope` → `mail`, `envelope-open` → `mail-open`, `gear` → `settings`, `house` → `home`, `layout-dashboard` → `dashboard`, `lock-open` → `unlock`, `magnifying-glass` → `search`, `pencil` → `edit`, `shield-check` → `shield`, `sliders-horizontal` → `sliders`, `trash-x` → `trash`.
- 12,586 `VectorDrawable` resources with matching Jetpack Compose names. Resource names follow the renames above.

## 0.1.0

- Initial release preparation of `dev.slatico:slatico-android` for Android XML and Jetpack Compose.
- Includes all 27 Tier 1 production icon families across all 7 official styles (`Thin`, `Light`, `Regular`, `Bold`, `Fill`, `Duotone`, and `Color`), totaling 189 native Android `VectorDrawable` XML resources.
- Typed `SlaticoIconName`, `SlaticoStyle`, and `SlaticoDrawables` APIs with `@DrawableRes` annotations.
- `SlaticoIcon` Jetpack Compose composable supporting monochrome tinting, independent two-color `Duotone` customization (`color` + `secondaryColor` + `secondaryAlpha`), and dual-color `Color` customization (`color` + `secondaryColor`).
- `SlaticoIconTheme` & `LocalSlaticoIconTheme` CompositionLocal for app-wide icon styling.
