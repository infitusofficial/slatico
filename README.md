# Slatico

**Slatico by Infitus Creative Studio** — A modern, original, open-source, multi-platform SVG icon system engineered on a unified `24x24` optical grid across **7 official styles**.

- **Brand:** Slatico
- **Parent Brand:** Infitus Creative Studio
- **Website & Docs:** [slatico.dev](https://slatico.dev) · [slatico.dev/docs](https://slatico.dev/docs)
- **Repository:** [github.com/infitusofficial/slatico](https://github.com/infitusofficial/slatico)
- **Current Release:** `0.1.0` — 1,798 icon families × 7 styles = 12,586 variants
- **License:** MIT
- **Bugs & Requests:** [GitHub Issues](https://github.com/infitusofficial/slatico/issues)

---

## Installation

All packages are published at version `0.1.0`:

| Platform | Package | Install |
| :------- | :------ | :------ |
| React / Next.js | [`@slatico/react`](https://www.npmjs.com/package/@slatico/react) | `npm install @slatico/react` |
| Vue 3 / Nuxt | [`@slatico/vue`](https://www.npmjs.com/package/@slatico/vue) | `npm install @slatico/vue` |
| Web Components | [`@slatico/web`](https://www.npmjs.com/package/@slatico/web) | `npm install @slatico/web` |
| SVG strings & sprites | [`@slatico/svg`](https://www.npmjs.com/package/@slatico/svg) | `npm install @slatico/svg` |
| Icon font (5 monochrome styles) | [`@slatico/font`](https://www.npmjs.com/package/@slatico/font) | `npm install @slatico/font` |
| React Native / Expo | [`@slatico/react-native`](https://www.npmjs.com/package/@slatico/react-native) | `npm install @slatico/react-native react-native-svg` |
| Catalog & types | [`@slatico/core`](https://www.npmjs.com/package/@slatico/core) | installed automatically by the packages above |
| Flutter | [`slatico_icons`](https://pub.dev/packages/slatico_icons) | `flutter pub add slatico_icons` |
| Android (Views & Compose) | [`dev.slatico:slatico-android`](https://central.sonatype.com/artifact/dev.slatico/slatico-android) | `implementation("dev.slatico:slatico-android:0.1.0")` |
| Apple (SwiftUI, UIKit, AppKit) | [`slatico-swift`](https://github.com/infitusofficial/slatico-swift) | `.package(url: "https://github.com/infitusofficial/slatico-swift.git", from: "0.1.0")` with `.product(name: "SlaticoIcons", package: "slatico-swift")` |

```tsx
import { BellIcon, ShieldDuotoneIcon } from "@slatico/react";

export function Example() {
  return (
    <>
      <BellIcon variant="regular" size={24} title="Notifications" />
      <ShieldDuotoneIcon size={24} color="#010520" secondaryColor="#FF6040" />
    </>
  );
}
```

Platform guides: [React](https://slatico.dev/docs/react) · [Vue](https://slatico.dev/docs/vue) · [HTML / Web Components / Font](https://slatico.dev/docs/html) · [React Native](https://slatico.dev/docs/react-native) · [Flutter](https://slatico.dev/docs/flutter) · [Android](https://slatico.dev/docs/android) · [Swift](https://slatico.dev/docs/swift)

---

## Seven Official Icon Styles

Every icon in the Slatico catalog is authored across all seven styles using consistent geometry, safe areas, optical alignment, and kebab-case naming conventions:

| # | Style | Directory | Stroke / Construction | Color Model | Monochrome Icon Font Support |
| :- | :---- | :-------- | :-------------------- | :---------- | :--------------------------- |
| 1 | **Thin** | `icons/thin/` | `1px` stroke | `currentColor` | Yes |
| 2 | **Light** | `icons/light/` | `1.5px` stroke | `currentColor` | Yes |
| 3 | **Regular** | `icons/regular/` | `2px` stroke | `currentColor` | Yes |
| 4 | **Bold** | `icons/bold/` | `3px` stroke | `currentColor` | Yes |
| 5 | **Fill** | `icons/fill/` | Solid silhouette path | `currentColor` | Yes |
| 6 | **Duotone** | `icons/duotone/` | Two-tone layered depth (`1.75px` primary + secondary tone/opacity layer) | `currentColor` + secondary tone (`--slatico-secondary-color` / opacity) | No (SVG / Vector required) |
| 7 | **Color** | `icons/color/` | Two-tone brand artwork | Primary `#FF6040` + secondary `#000000`, both overridable | No (SVG / Vector required) |

> **Design Note:** Slatico never assumes every SVG style can be converted losslessly into an ordinary single-layer monochrome icon font. `Duotone` and `Color` variants preserve their layered opacity and multicolor vector definitions natively.

---

## Platform Packages

All 10 platform packages are released at `0.1.0` (see [Installation](#installation) for registry links):

| Target | Package / Location | Status | Description |
| :----- | :----------------- | :----- | :---------- |
| **Core Metadata & Catalog** | `@slatico/core` (`packages/core`) | **Released 0.1.0** | Style specifications, naming validators, and generated typed icon catalog. |
| **SVG & Sprites Package** | `@slatico/svg` (`packages/svg`) | **Released 0.1.0** | Optimized individual SVG files (`dist/icons/*`), 7 variant SVG sprites (`dist/sprites/*`), stable symbol IDs, and programmatic SVG rendering. |
| **React Components** | `@slatico/react` (`packages/react`) | **Released 0.1.0** | Tree-shakeable React components supporting all 7 variants, Duotone props, instance-scoped SVG IDs (`useId`), and subpath imports (`@slatico/react/icons/*`). |
| **Vue 3 Components** | `@slatico/vue` (`packages/vue`) | **Released 0.1.0** | Typed Vue 3 components with SSR-safe instance-scoped SVG IDs (`useId`), Duotone props, and subpath imports (`@slatico/vue/icons/*`). |
| **Native Web Components** | `@slatico/web` (`packages/web`) | **Released 0.1.0** | Framework-independent `<slatico-icon>` Shadow DOM Custom Element with selective icon registration (`@slatico/web/icons/*`). |
| **React Native Components** | `@slatico/react-native` (`packages/react-native`) | **Released 0.1.0** | Native `react-native-svg` components supporting all 7 styles, Duotone and Color props, and subpath imports (`@slatico/react-native/icons/*`). |
| **Web Icon Font** | `@slatico/font` (`packages/font`) | **Released 0.1.0** | WOFF2, WOFF, and TTF monochrome icon fonts, `slatico.css` / `slatico.min.css`, JSON glyph manifest, and stable Unicode PUA mappings across Thin, Light, Regular, Bold, and Fill (`5 × 1,798 = 8,990` glyphs). |
| **Flutter Package** | `slatico_icons` (`packages/flutter`) | **Released 0.1.0** | Dart/Flutter package with `8,990` monochrome `IconData` constants (`SlaticoIcons`), `3,596` Duotone & Color SVG assets, `SlaticoIcon` widget, `SlaticoIconTheme`, tests, and showcase example app. |
| **Android Native** | `dev.slatico:slatico-android` (`packages/android`) | **Released 0.1.0** | Native Android Library (`minSdk = 24`) with `12,586` `VectorDrawable` XML resources across all 7 styles, Kotlin `@DrawableRes` lookup (`SlaticoDrawables`), Jetpack Compose `SlaticoIcon` with dynamic two-color Duotone and Color support, and sample showcase app. |
| **Apple Native (Swift)** | `SlaticoIcons` (`packages/swift`) | **Released 0.1.0** | Native Swift Package (`iOS 15+`, `macOS 12+`, `Mac Catalyst 15+`, `tvOS 15+`, `watchOS 8+`) supporting SwiftUI (`SlaticoIcon`), UIKit (`UIImage.slatico`), and AppKit (`NSImage.slatico`) with `12,586` `CGPath` vector definitions, bundled `.svg` resources, showcase target, and XCTest suite. |
| **Technical Website** | `@slatico/website` (`apps/website`) | **Live at [slatico.dev](https://slatico.dev)** | Next.js 16 App Router + React 19 + TypeScript + Tailwind CSS v4 technical landing page, live 7-style matrix, `<slatico-icon>` & SVG sprite showcase, and interactive `@slatico/font` showcase. |

---

## Monorepo Architecture

```text
slatico/
├── .github/workflows/       # CI validation workflow (lint, typecheck, test, build)
├── apps/
│   └── website/             # Next.js App Router + Tailwind CSS technical landing page
├── icons/                   # Master authored 24x24 SVG sources (7 required style folders)
│   ├── thin/
│   ├── light/
│   ├── regular/
│   ├── bold/
│   ├── fill/
│   ├── duotone/
│   └── color/
├── packages/
│   ├── core/                # @slatico/core — Types, style specs, utilities, catalog
│   ├── svg/                 # @slatico/svg — Optimized SVG strings & lookup helpers
│   ├── react/               # @slatico/react — Tree-shakeable React icon components
│   ├── vue/                 # @slatico/vue — Typed Vue 3 icon components
│   ├── web/                 # @slatico/web — Shadow DOM <slatico-icon> Web Components
│   ├── font/                # @slatico/font — WOFF2/WOFF/TTF monochrome icon fonts & CSS
│   ├── react-native/        # @slatico/react-native — Native react-native-svg components
│   ├── flutter/             # slatico_icons — Dart/Flutter package (TTF IconData + flutter_svg)
│   ├── android/             # dev.slatico:slatico-android — Android VectorDrawables & Jetpack Compose
│   └── swift/               # SlaticoIcons — Swift Package for SwiftUI, UIKit & AppKit
├── scripts/                 # Node.js + TypeScript SVG validation, codegen, and clean scripts
├── tests/                   # Vitest unit & pipeline verification suite
├── docs/                    # Architecture & SVG authoring documentation
├── .env.example             # Environment variable template
├── eslint.config.mjs        # Flat ESLint configuration
├── package.json             # Private root workspace orchestrator
├── pnpm-workspace.yaml      # pnpm workspace definition (JS/TS packages only)
├── tsconfig.base.json       # Shared strict TypeScript compiler configuration
├── CONTRIBUTING.md          # Contributor workflow & SVG authoring rules
└── LICENSE                  # MIT License
```

---

## Getting Started & Local Development

### Prerequisites

- **Node.js:** `>= 20.0.0` (tested on Node.js v24)
- **pnpm:** `>= 9.0.0` (tested on pnpm v12)
- **Git:** `>= 2.40`

### Installation

```bash
pnpm install
```

### Key Workspace Commands

```bash
# 1. Validate all master SVG files in /icons across all 7 styles
pnpm icons:validate

# 2. Generate the typed catalog (@slatico/core), SVG data (@slatico/svg), and React components (@slatico/react)
pnpm icons:generate

# 3. Run ESLint across the monorepo
pnpm lint

# 4. Run strict TypeScript typechecking across root, packages, and website
pnpm typecheck

# 5. Run unit and pipeline tests with Vitest
pnpm test

# 6. Build all workspace packages
pnpm build:packages

# 7. Build the Next.js technical landing page
pnpm build:website

# 8. Full pipeline: generate icons + build packages + build website
pnpm build

# 9. Start the Next.js website development server locally
pnpm dev:website
```

---

## Production Icon Collection (1,798 Families · 12,586 Variants)

Slatico ships **1,798 icon families**, each drawn in all **7 official styles** (`1,798 × 7 = 12,586` production SVG variants). Browse them all, with search and category filters, in the [Icon Explorer](https://slatico.dev/icons).

| Category | Icons | Category | Icons |
| --- | ---: | --- | ---: |
| Actions & Editing | 43 | Interface & Layout | 61 |
| AI & Automation | 26 | Maps & Travel | 43 |
| Alerts & Status | 29 | Media & Entertainment | 80 |
| Animals & Pets | 27 | Nature & Weather | 54 |
| Arrows & Navigation | 41 | People & Accounts | 32 |
| Brands & Logos | 70 | Science & Education | 64 |
| Buildings & Places | 37 | Security & Identity | 41 |
| Business & Productivity | 32 | Sports, Games & Leisure | 60 |
| Cloud & Infrastructure | 51 | Symbols & Shapes | 30 |
| Commerce & Finance | 148 | System & Settings | 14 |
| Communication & Social | 103 | Time & Calendar | 40 |
| Data & Analytics | 24 | Tools & Construction | 26 |
| Delivery & Logistics | 51 | Transport & Vehicles | 52 |
| Design & Creative | 80 | | |
| Developer & Code | 28 | | |
| Devices & Hardware | 66 | | |
| Fashion & Beauty | 34 | | |
| Files & Documents | 58 | | |
| Food & Drink | 68 | | |
| Health & Medical | 97 | | |
| Home & Living | 88 | | |

Icon names are lowercase kebab-case (for example `home`, `search`, `shield`, `bell-plus`, `slack-logo`). Brand icons end in `-logo`.

### Catalog Architecture

- `@slatico/core` exposes `ICON_NAMES` and `ICON_CATALOG`. Adding an icon means dropping its seven SVGs into `icons/<style>/` and running `pnpm icons:generate`; existing package APIs, subpath imports (`@slatico/<pkg>/icons/<name>`), sprite symbol IDs (`slatico-<style>-<name>`), and font codepoints stay stable.
- Internal pipeline demonstration fixtures (`data-demo="true"`) are automatically excluded from production counts and all public package exports (`@slatico/core`, `@slatico/svg`, `@slatico/react`, `@slatico/vue`, `@slatico/web`, `@slatico/react-native`).

### Trademark Disclaimer

The **70 brand icons** (every icon whose name ends in `-logo`, such as `github-logo`, `visa-logo`, or `whatsapp-logo`) depict trademarks and logos that belong to their respective owners. Slatico is not affiliated with, endorsed by, or sponsored by any of those owners. The MIT license covers the Slatico artwork and code only; it **does not grant any right to use a third-party name, logo, or brand mark**. Follow each owner's brand guidelines when you use one of these icons, and remove them from your build if you cannot.

**Using the 70 brand (`-logo`) icons:**

- Use a logo only to refer to the company or product it represents (for example a "Sign in with GitHub" button or a list of accepted payment methods).
- Do not use one in a way that suggests the owner endorses, sponsors, or is affiliated with your product, and do not present one as your own logo.
- Check the owner's brand guidelines for required colors, spacing, and wording before shipping.
- They are easy to filter out: every brand icon name ends in `-logo`, and they are all listed in the **Brands & Logos** category of the Icon Explorer.

---

## Usage Example (`@slatico/react`)

Icons can be imported from the package barrel or from individual icon subpaths:

```tsx
import { BellIcon, ShieldDuotoneIcon } from "@slatico/react";
import { WalletIcon } from "@slatico/react/icons/wallet";

export function Example() {
  return (
    <div>
      {/* Dynamic style variant via the variant prop */}
      <BellIcon variant="regular" size={24} />
      <BellIcon variant="color" size={32} title="Notification Bell" />

      {/* Explicit style-bound component */}
      <ShieldDuotoneIcon size={24} secondaryColor="#FF6040" />

      {/* Direct subpath import for optimal bundling */}
      <WalletIcon variant="bold" size={24} />
    </div>
  );
}
```

---

## SVG Design Guidelines

1. **Master ViewBox:** Every SVG must use `viewBox="0 0 24 24"`.
2. **Complete 7-Style Coverage:** Every icon name must exist in all seven directories (`icons/thin/`, `icons/light/`, `icons/regular/`, `icons/bold/`, `icons/fill/`, `icons/duotone/`, `icons/color/`). The pipeline rejects incomplete icon families and never fabricates missing styles.
3. **Naming Convention:** Lowercase `kebab-case.svg` (e.g., `shield.svg`).
4. **Color Rules:**
   - Strict monochrome styles (`thin`, `light`, `regular`, `bold`, `fill`) are authored as a single color — `currentColor` or black (`black` / `#000` / `#000000`, which the pipeline converts to `currentColor`) plus `none`. Other hardcoded colors are rejected by `pnpm icons:validate`.
   - `duotone` style SVGs shade a secondary layer at `0.2` opacity (exposed as `--slatico-secondary-opacity` / `--slatico-secondary-color`). Open line icons with nothing to shade may be single-tone.
   - `color` style SVGs use the Slatico primary `#FF6040` and a black secondary layer (exposed as `--slatico-primary-color` / `--slatico-secondary-color`).
5. **Geometry Rules:** Production icons contain only filled `<path>` elements, optionally grouped with `<g>`. Other shapes, strokes that were not outlined, transforms, and inline `style` attributes are rejected. `pnpm exec tsx scripts/import-icons.ts <export-folder> icons` converts `<circle>` and `<use>` from a Figma export and normalizes duotone opacity.

---

## Contributing

Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and the docs in [`docs/`](./docs/architecture.md) before adding icons or modifying the build pipeline.

---

## License & Credits

- **License:** [MIT](./LICENSE) for the Slatico icons and code. Third-party brand marks (the `-logo` icons) remain the property of their owners; see the [Trademark Disclaimer](#trademark-disclaimer).
- **Crafted by:** **Infitus Creative Studio** ([github.com/infitusofficial](https://github.com/infitusofficial))
