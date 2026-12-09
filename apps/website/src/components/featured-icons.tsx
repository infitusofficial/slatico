import { SLATICO_STYLES, type SlaticoIconName, type SlaticoStyle } from "@slatico/core";
import { getSvgAsset } from "@slatico/svg";
import { SITE_CONFIG } from "../config/site";
import { FeaturedIconsClient, type FeaturedAsset } from "./featured-icons-client";

/** Hand-picked families shown on the homepage; typed, so a renamed or removed icon fails the build. */
const FEATURED_ICONS: readonly SlaticoIconName[] = [
  "home",
  "search",
  "bell",
  "user",
  "settings",
  "mail",
  "wallet",
  "shield",
  "heart",
  "star",
  "calendar",
  "camera",
  "cloud",
  "download",
  "edit",
  "folder",
  "lock",
  "chat",
  "bookmark",
  "globe",
  "rocket",
  "chart-line",
  "credit-card",
  "fingerprint"
];

/** Popular categories linked straight into the Icon Explorer's category filter. */
const FEATURED_CATEGORIES: ReadonlyArray<{ readonly id: string; readonly label: string }> = [
  { id: "arrows-navigation", label: "Arrows & Navigation" },
  { id: "interface-layout", label: "Interface & Layout" },
  { id: "commerce-finance", label: "Commerce & Finance" },
  { id: "communication-social", label: "Communication & Social" },
  { id: "security-identity", label: "Security & Identity" },
  { id: "developer-code", label: "Developer & Code" },
  { id: "brands-logos", label: "Brands & Logos" },
  { id: "ai-automation", label: "AI & Automation" }
];

/** Rendered on the server from `@slatico/svg`; only these 24 families × 7 styles reach the client. */
export function FeaturedIcons() {
  const assets: Record<string, Partial<Record<SlaticoStyle, FeaturedAsset>>> = {};
  for (const name of FEATURED_ICONS) {
    const byStyle: Partial<Record<SlaticoStyle, FeaturedAsset>> = {};
    for (const style of SLATICO_STYLES) {
      const asset = getSvgAsset(name, style);
      byStyle[style] = { viewBox: asset.viewBox, innerSvg: asset.innerSvg };
    }
    assets[name] = byStyle;
  }
  return (
    <FeaturedIconsClient
      names={FEATURED_ICONS}
      assets={assets}
      categories={FEATURED_CATEGORIES}
      familiesLabel={SITE_CONFIG.metrics.totalFamiliesLabel}
      totalStyles={SITE_CONFIG.metrics.totalStyles}
    />
  );
}
