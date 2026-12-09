"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { SLATICO_STYLES, SLATICO_STYLE_SPECS, type SlaticoStyle } from "@slatico/core";
import { SITE_CONFIG } from "../config/site";
import { IconSvg } from "./icon-svg";
import { SiteIcon } from "./site-icon";
import { useSlidingIndicator } from "./ui/use-sliding-indicator";

export interface FeaturedAsset {
  readonly viewBox: string;
  readonly innerSvg: string;
}

export interface FeaturedIconsClientProps {
  readonly names: readonly string[];
  readonly assets: Readonly<Record<string, Partial<Record<SlaticoStyle, FeaturedAsset>>>>;
  readonly categories: ReadonlyArray<{ readonly id: string; readonly label: string }>;
  readonly familiesLabel: string;
  readonly totalStyles: number;
}

const COLOR_CHOICES: ReadonlyArray<{ readonly label: string; readonly value: string }> = [
  { label: "Default", value: "currentColor" },
  { label: "Brand Primary", value: SITE_CONFIG.colors.primary },
  { label: "Indigo", value: "#4F46E5" },
  { label: "Emerald", value: "#059669" },
  { label: "Cyan", value: "#0891B2" },
  { label: "Amber", value: "#D97706" },
  { label: "Rose", value: "#E11D48" },
  { label: "Violet", value: "#7C3AED" }
];

/** Homepage Icon Explorer teaser: live style + color controls over a hand-picked set. */
export function FeaturedIconsClient({
  names,
  assets,
  categories,
  familiesLabel,
  totalStyles
}: FeaturedIconsClientProps) {
  const [style, setStyle] = useState<SlaticoStyle>("regular");
  const [color, setColor] = useState<string>("currentColor");
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const indicator = useSlidingIndicator(tabsRef, style);

  const secondary = color === "currentColor" ? "var(--primary)" : color;

  return (
    <section aria-labelledby="featured-heading" className="mt-10">
      <div className="rounded-[36px] squircle border border-border bg-surface p-5 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <span className="font-mono text-xs font-semibold text-primary uppercase">
              Icon Explorer
            </span>
            <h2 id="featured-heading" className="mt-1 text-2xl font-bold text-foreground">
              {familiesLabel} icons, one search away
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
              Try a few favorites in any of the {totalStyles} styles and colors. Open the Explorer to
              search by name or keyword, and export SVG, PNG, WebP, Vector PDF, or ready-to-paste code
              for 11 platforms.
            </p>
          </div>
          <Link
            href="/icons"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-[32px] squircle bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            Open the Icon Explorer
            <SiteIcon icon="arrow-up-right:regular" size={18} className="shrink-0" />
          </Link>
        </div>

        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            ref={tabsRef}
            role="group"
            aria-label="Icon style"
            className="scrollbar-none relative flex items-center gap-1 overflow-x-auto rounded-[20px] squircle border border-border bg-surface-muted p-1"
          >
            {indicator && (
              <span
                aria-hidden
                className="slatico-tab-indicator pointer-events-none absolute rounded-[16px] squircle bg-primary"
                style={indicator}
              />
            )}
            {SLATICO_STYLES.map((st) => {
              const active = st === style;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStyle(st)}
                  aria-pressed={active}
                  data-tab-active={active}
                  className={`relative z-10 min-h-10 flex-1 rounded-[16px] squircle px-3 text-xs font-semibold whitespace-nowrap transition-colors duration-300 lg:min-h-8 lg:flex-none ${
                    active
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:bg-surface hover:text-foreground"
                  }`}
                >
                  {SLATICO_STYLE_SPECS[st].label}
                </button>
              );
            })}
          </div>

          <div role="group" aria-label="Icon color" className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-muted-foreground">Color</span>
            {COLOR_CHOICES.map((choice) => {
              const active = choice.value === color;
              return (
                <button
                  key={choice.label}
                  type="button"
                  onClick={() => setColor(choice.value)}
                  aria-pressed={active}
                  aria-label={choice.label}
                  title={choice.label}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors duration-300 lg:h-8 lg:w-8 ${
                    active ? "border-primary" : "border-border hover:border-border-strong"
                  }`}
                >
                  <span
                    aria-hidden
                    className="h-5 w-5 rounded-full ring-1 ring-foreground/30 ring-inset lg:h-4 lg:w-4"
                    style={{
                      background: choice.value === "currentColor" ? "var(--foreground)" : choice.value
                    }}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <ul className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-3 lg:grid-cols-8">
          {names.map((name, index) => {
            const asset = assets[name]?.[style];
            return (
              <li key={name} className={index >= 12 ? "hidden sm:block" : undefined}>
                <Link
                  href={`/icons?icon=${name}`}
                  aria-label={`Open ${name} in the Icon Explorer`}
                  className="group flex min-h-[5.5rem] flex-col items-center justify-center gap-2 rounded-[20px] squircle border border-border bg-surface-subtle px-1 py-3 text-foreground transition-colors hover:border-primary/60 hover:bg-surface-elevated"
                >
                  {asset && (
                    <IconSvg
                      asset={{ name, viewBox: asset.viewBox, innerSvg: asset.innerSvg }}
                      style={style}
                      size={28}
                      color={color}
                      secondaryColor={secondary}
                      secondaryOpacity={0.28}
                      idScope={`featured-${name}-${style}`}
                      className="transition-transform duration-300 group-hover:scale-110"
                    />
                  )}
                  <span className="max-w-full truncate px-1 font-mono text-xs text-muted-foreground group-hover:text-primary">
                    {name}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-border pt-5">
          <span className="mr-1 text-xs font-semibold text-muted-foreground">Browse by category</span>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/icons?category=${category.id}`}
              className="inline-flex min-h-9 items-center rounded-[20px] squircle border border-border bg-surface-subtle px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
            >
              {category.label}
            </Link>
          ))}
          <Link
            href="/icons"
            className="inline-flex min-h-9 items-center gap-1.5 px-2 text-sm font-semibold text-primary"
          >
            All categories
            <SiteIcon icon="arrow-up-right:regular" size={18} className="shrink-0" />
          </Link>
        </div>
      </div>
    </section>
  );
}
