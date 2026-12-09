/**
 * Icon taxonomy shared by the build-time catalog generator (`scripts/generate-website-catalog.ts`)
 * and the browser. Pure data and string helpers only: no SVG artwork and no `@slatico/*` runtime
 * imports, so importing it never pulls the icon catalog into a client bundle.
 *
 * Which category each icon belongs to, and its search keywords, live in `icon-semantics.ts`. That
 * file is only imported at build time, so the browser never downloads the per-icon rules.
 */

export type IconCategoryId =
  | "all"
  | "actions-editing"
  | "ai-automation"
  | "alerts-status"
  | "animals-pets"
  | "arrows-navigation"
  | "brands-logos"
  | "buildings-places"
  | "business-productivity"
  | "cloud-infrastructure"
  | "commerce-finance"
  | "communication-social"
  | "data-analytics"
  | "delivery-logistics"
  | "design-creative"
  | "developer-code"
  | "devices-hardware"
  | "fashion-beauty"
  | "files-documents"
  | "food-drink"
  | "health-medical"
  | "home-living"
  | "interface-layout"
  | "maps-travel"
  | "media-entertainment"
  | "nature-weather"
  | "people-accounts"
  | "science-education"
  | "security-identity"
  | "sports-leisure"
  | "symbols-shapes"
  | "system-settings"
  | "time-calendar"
  | "tools-construction"
  | "transport-vehicles";

export interface IconCategoryDefinition {
  readonly id: IconCategoryId;
  readonly label: string;
  readonly description: string;
}

export const ICON_CATEGORIES: readonly IconCategoryDefinition[] = [
  {
    id: "all",
    label: "All Icons",
    description: "Complete Slatico icon catalog across all categories."
  },
  {
    id: "actions-editing",
    label: "Actions & Editing",
    description: "Create, edit, copy, save, search, and remove controls."
  },
  {
    id: "ai-automation",
    label: "AI & Automation",
    description: "Assistants, models, prompts, and automated workflows."
  },
  {
    id: "alerts-status",
    label: "Alerts & Status",
    description: "Notifications, warnings, help, and system state indicators."
  },
  {
    id: "animals-pets",
    label: "Animals & Pets",
    description: "Animals, birds, sea life, and pet care."
  },
  {
    id: "arrows-navigation",
    label: "Arrows & Navigation",
    description: "Directional arrows, chevrons, and turn indicators."
  },
  {
    id: "brands-logos",
    label: "Brands & Logos",
    description: "Logos of apps, platforms, and payment networks. Marks belong to their owners."
  },
  {
    id: "buildings-places",
    label: "Buildings & Places",
    description: "Buildings, landmarks, property, and city infrastructure."
  },
  {
    id: "business-productivity",
    label: "Business & Productivity",
    description: "Work, planning, tasks, meetings, and team processes."
  },
  {
    id: "cloud-infrastructure",
    label: "Cloud & Infrastructure",
    description: "Cloud storage, servers, databases, and networks."
  },
  {
    id: "commerce-finance",
    label: "Commerce & Finance",
    description: "Payments, shopping, banking, currencies, and billing."
  },
  {
    id: "communication-social",
    label: "Communication & Social",
    description: "Messaging, mail, calls, reactions, and social sharing."
  },
  {
    id: "data-analytics",
    label: "Data & Analytics",
    description: "Charts, metrics, dashboards, and trends."
  },
  {
    id: "delivery-logistics",
    label: "Delivery & Logistics",
    description: "Parcels, shipping, warehouses, and order tracking."
  },
  {
    id: "design-creative",
    label: "Design & Creative",
    description: "Drawing tools, text formatting, alignment, and color."
  },
  {
    id: "developer-code",
    label: "Developer & Code",
    description: "Code, version control, APIs, and debugging."
  },
  {
    id: "devices-hardware",
    label: "Devices & Hardware",
    description: "Computers, phones, peripherals, power, and connectors."
  },
  {
    id: "fashion-beauty",
    label: "Fashion & Beauty",
    description: "Clothing, accessories, jewelry, and personal care."
  },
  {
    id: "files-documents",
    label: "Files & Documents",
    description: "Files, folders, notes, and paperwork."
  },
  {
    id: "food-drink",
    label: "Food & Drink",
    description: "Meals, ingredients, drinks, and kitchen utensils."
  },
  {
    id: "health-medical",
    label: "Health & Medical",
    description: "Medicine, anatomy, hospitals, and wellbeing."
  },
  {
    id: "home-living",
    label: "Home & Living",
    description: "Furniture, appliances, household items, and baby care."
  },
  {
    id: "interface-layout",
    label: "Interface & Layout",
    description: "Menus, panels, lists, toggles, and layout controls."
  },
  {
    id: "maps-travel",
    label: "Maps & Travel",
    description: "Maps, locations, flights, hotels, and trip planning."
  },
  {
    id: "media-entertainment",
    label: "Media & Entertainment",
    description: "Playback, photos, video, music, and events."
  },
  {
    id: "nature-weather",
    label: "Nature & Weather",
    description: "Weather, plants, landscapes, and natural events."
  },
  {
    id: "people-accounts",
    label: "People & Accounts",
    description: "Users, profiles, teams, and account management."
  },
  {
    id: "science-education",
    label: "Science & Education",
    description: "Learning, labs, space, books, and school."
  },
  {
    id: "security-identity",
    label: "Security & Identity",
    description: "Locks, keys, shields, authentication, and privacy."
  },
  {
    id: "sports-leisure",
    label: "Sports, Games & Leisure",
    description: "Sports gear, games, toys, parties, and awards."
  },
  {
    id: "symbols-shapes",
    label: "Symbols & Shapes",
    description: "Geometric shapes, zodiac signs, and cultural symbols."
  },
  {
    id: "system-settings",
    label: "System & Settings",
    description: "Settings, themes, display options, and accessibility."
  },
  {
    id: "time-calendar",
    label: "Time & Calendar",
    description: "Clocks, calendars, timers, and schedules."
  },
  {
    id: "tools-construction",
    label: "Tools & Construction",
    description: "Hand tools, building equipment, and machinery."
  },
  {
    id: "transport-vehicles",
    label: "Transport & Vehicles",
    description: "Cars, bikes, trains, boats, and road infrastructure."
  }
] as const;

export type IconFamilyCategoryId = Exclude<IconCategoryId, "all">;

export function getCategoryLabel(categoryId: IconCategoryId): string {
  return (ICON_CATEGORIES.find((cat) => cat.id === categoryId) ?? ICON_CATEGORIES[0]!).label;
}

/** Converts a kebab-case slug into its PascalCase component name (`arrow-up` → `ArrowUp`). */
export function toPascalName(name: string): string {
  return name
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

/** The lowercase text a family is searched against (unchanged from the original explorer). */
export function buildSearchableText(params: {
  readonly name: string;
  readonly pascalName: string;
  readonly categoryLabel: string;
  readonly keywords: readonly string[];
}): string {
  const nameTokens = params.name.split("-").filter(Boolean);
  return [
    params.name,
    params.name.replace(/-/g, " "),
    params.name.replace(/-/g, ""),
    params.pascalName.toLowerCase(),
    params.categoryLabel.toLowerCase(),
    ...nameTokens,
    ...params.keywords.map((k) => k.toLowerCase())
  ].join(" ");
}

export function normalizeIconSearchQuery(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[_\s]+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

export interface ParsedIconQuery {
  /** Lowercased, trimmed query ("" means no text filter). */
  readonly raw: string;
  /** Kebab-case form matched against the family name. */
  readonly kebab: string;
  /** Whitespace / hyphen separated tokens that must all occur. */
  readonly tokens: readonly string[];
}

export function parseIconQuery(query: string): ParsedIconQuery {
  const raw = query.trim().toLowerCase();
  return {
    raw,
    kebab: normalizeIconSearchQuery(query),
    tokens: raw.split(/[\s-]+/).filter(Boolean)
  };
}

/** Exact match rule of the Icon Explorer search (name substring, phrase, or every token). */
export function matchesIconQuery(
  family: { readonly name: string; readonly searchableText: string },
  query: ParsedIconQuery
): boolean {
  if (!query.raw) {
    return true;
  }
  if (family.name.includes(query.kebab) || family.searchableText.includes(query.raw)) {
    return true;
  }
  return query.tokens.every((token) => family.searchableText.includes(token));
}

/** Result ordering of the Icon Explorer search box. */
export type IconSortMode = "relevance" | "name";

/**
 * Relevance of a family that already satisfies `matchesIconQuery`; lower sorts first.
 *
 * Tiers (the integer part of the score):
 * 0. the name is exactly the query
 * 1. the name starts with the query (whole-word starts such as `home-loan` before `homework`)
 * 2. the query appears inside the name (a later hyphenated word ranks after an earlier one)
 * 3. a keyword or the category matches (keyword equal to the query, then keyword prefix, then
 *    any other keyword / category / summary-text match)
 *
 * The fractional part orders families inside a tier: shorter names first (closest to the query).
 */
export function rankIconMatch(
  family: {
    readonly name: string;
    readonly keywords: readonly string[];
    readonly categoryLabel: string;
  },
  query: ParsedIconQuery
): number {
  if (!query.raw) {
    return 0;
  }
  const name = family.name;
  const needle = query.kebab;
  const lengthPenalty = Math.min(name.length, 99) / 100;
  if (needle) {
    if (name === needle) {
      return 0;
    }
    if (name.startsWith(needle)) {
      // `home-loan` and the plural `users` read as the same word; `homework` is only a lookalike.
      const rest = name.slice(needle.length);
      const sameWord = rest === "" || rest === "s" || rest.startsWith("-") || rest.startsWith("s-");
      return 1 + (sameWord ? 0 : 0.5) + lengthPenalty;
    }
    const at = name.indexOf(needle);
    if (at >= 0) {
      // Word-boundary hits (`smart-home`) beat mid-word hits (`chome`).
      const boundary = at === 0 || name[at - 1] === "-" ? 0 : 0.5;
      return 2 + boundary + lengthPenalty;
    }
    // Every query word occurs somewhere in the name ("cloud check" → cloud-check).
    if (query.tokens.length > 1 && query.tokens.every((token) => name.includes(token))) {
      return 2.75 + lengthPenalty;
    }
  }
  const keywords = family.keywords.map((keyword) => keyword.toLowerCase());
  if (keywords.includes(query.raw) || keywords.includes(needle)) {
    return 3 + lengthPenalty;
  }
  if (keywords.some((keyword) => keyword.startsWith(query.raw))) {
    return 3.4 + lengthPenalty;
  }
  return 3.8 + lengthPenalty;
}
