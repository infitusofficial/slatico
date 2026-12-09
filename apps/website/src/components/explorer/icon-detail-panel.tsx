"use client";

import { Sheet, useSheet } from "../ui/sheet";
import { useOptionalToast, type ToastVariant } from "../toast/toast-provider";
import { CopyButton } from "../copy-button";
import { Select } from "../ui/select";
import { SlidingTabs } from "../ui/sliding-tabs";
import { useEffect, useState } from "react";
import {
  SLATICO_STYLES,
  SLATICO_STYLE_SPECS,
  type SlaticoStyle
} from "@slatico/core";
import type { CatalogFamily } from "../../lib/catalog-client";
import { useFamilyVariants } from "../../lib/use-catalog";
import { iconDetailPath } from "../../lib/icon-slug";
import { SITE_CONFIG } from "../../config/site";
import {
  getColorVariantDefaultSecondaryHex,
  resolveEffectiveSecondaryColor,
  useResolvedDarkTheme
} from "../../lib/theme-color-defaults";
import { IconSvg } from "../icon-svg";
import {
  buildStandaloneSvg,
  downloadStandaloneSvg
} from "../../lib/svg-export";
import {
  exportIconToPng,
  exportIconToWebp,
  isCanvasWebpSupported,
  RASTER_EXPORT_SIZES,
  type RasterExportSize
} from "../../lib/raster-export";
import {
  CODE_SNIPPET_PLATFORMS,
  CODE_SNIPPET_PLATFORM_META,
  generatePlatformCodeSnippet,
  type CodeSnippetPlatformId
} from "../../lib/code-snippets";

export type PreviewBackgroundMode = "checkerboard" | "light" | "dark";

export interface IconCustomizerState {
  readonly style: SlaticoStyle;
  readonly size: number;
  readonly primaryColor: string;
  readonly secondaryColor: string;
  readonly secondaryOpacity: number;
  readonly previewBg: PreviewBackgroundMode;
}

export interface IconDetailPanelProps {
  readonly icon: CatalogFamily;
  readonly customizer: IconCustomizerState;
  readonly onCustomizerChange: (patch: Partial<IconCustomizerState>) => void;
  readonly onClose?: () => void;
  readonly mode?: "drawer" | "inline";
  /**
   * `copy-link`: the drawer lives on /icons and its URL is already /icons/<slug>.
   * `open-in-explorer`: the drawer is opened elsewhere (homepage) and links to /icons/<slug>.
   */
  readonly linkMode?: "copy-link" | "open-in-explorer";
}

const COLOR_PRESETS: ReadonlyArray<{ label: string; value: string }> = [
  { label: "Default", value: "currentColor" },
  { label: "Brand Dark", value: SITE_CONFIG.colors.dark },
  { label: "Brand Primary", value: SITE_CONFIG.colors.primary },
  { label: "Indigo", value: "#4F46E5" },
  { label: "Emerald", value: "#059669" },
  { label: "Cyan", value: "#0891B2" },
  { label: "Amber", value: "#D97706" },
  { label: "Rose", value: "#E11D48" },
  { label: "Violet", value: "#7C3AED" }
];

const SECONDARY_COLOR_PRESETS: ReadonlyArray<{ label: string; value: string }> = [
  { label: "Default", value: "var(--primary)" },
  { label: "Brand Primary", value: SITE_CONFIG.colors.primary },
  { label: "Brand Dark", value: SITE_CONFIG.colors.dark },
  { label: "Black", value: "#000000" },
  { label: "White", value: "#FFFFFF" },
  { label: "Indigo", value: "#4F46E5" },
  { label: "Emerald", value: "#059669" },
  { label: "Cyan", value: "#0891B2" }
];

const QUICK_SIZES = [16, 20, 24, 32, 48, 64] as const;

export function IconDetailPanel({
  icon,
  customizer,
  onCustomizerChange,
  onClose,
  mode = "drawer",
  linkMode = "copy-link"
}: IconDetailPanelProps) {
  const variants = useFamilyVariants(icon.index);
  const activeAsset = variants[customizer.style];
  const [activePlatform, setActivePlatform] =
    useState<CodeSnippetPlatformId>("react");
  const [rasterSize, setRasterSize] = useState<RasterExportSize>(256);
  const [rasterBgMode, setRasterBgMode] = useState<"transparent" | "white" | "dark">(
    "transparent"
  );
  const [webpSupported, setWebpSupported] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const toaster = useOptionalToast();
  const isDarkTheme = useResolvedDarkTheme();
  const defaultColorSecondary = getColorVariantDefaultSecondaryHex(isDarkTheme);
  const effectiveSecondaryColor = resolveEffectiveSecondaryColor(
    customizer.style,
    customizer.secondaryColor,
    isDarkTheme
  );

  useEffect(() => {
    setWebpSupported(isCanvasWebpSupported());
  }, []);

  const showToast = (msg: string, variant: ToastVariant = "success") => {
    toaster?.toast({ variant, title: msg });
  };

  const resolvedRasterBg =
    rasterBgMode === "transparent"
      ? null
      : rasterBgMode === "white"
        ? "#FFFFFF"
        : "#0B1120";

  const buildCopySvg = () =>
    activeAsset
      ? buildStandaloneSvg(activeAsset, {
          size: customizer.size,
          primaryColor: customizer.primaryColor,
          secondaryColor: effectiveSecondaryColor,
          secondaryOpacity: customizer.secondaryOpacity
        })
      : "";

  const handleDownloadSvg = () => {
    if (!activeAsset) return;
    downloadStandaloneSvg(activeAsset, {
      size: customizer.size,
      primaryColor: customizer.primaryColor,
      secondaryColor: effectiveSecondaryColor,
      secondaryOpacity: customizer.secondaryOpacity
    });
    showToast(`Downloaded slatico-${icon.name}-${customizer.style}.svg`);
  };

  const handleExportPng = async () => {
    if (!activeAsset) return;
    setIsExporting(true);
    try {
      const res = await exportIconToPng(activeAsset, {
        dimension: rasterSize,
        primaryColor: customizer.primaryColor,
        secondaryColor: effectiveSecondaryColor,
        secondaryOpacity: customizer.secondaryOpacity,
        backgroundColor: resolvedRasterBg
      });
      showToast(`Downloaded ${res.fileName}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "PNG export failed", "error");
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportWebp = async () => {
    if (!activeAsset) return;
    setIsExporting(true);
    try {
      const res = await exportIconToWebp(activeAsset, {
        dimension: rasterSize,
        primaryColor: customizer.primaryColor,
        secondaryColor: effectiveSecondaryColor,
        secondaryOpacity: customizer.secondaryOpacity,
        backgroundColor: resolvedRasterBg
      });
      showToast(`Downloaded ${res.fileName}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "WebP export failed", "error");
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPdf = async () => {
    if (!activeAsset) return;
    setIsExporting(true);
    try {
      const { downloadVectorPdf } = await import("../../lib/pdf-export");
      downloadVectorPdf(activeAsset, {
        primaryColor: customizer.primaryColor,
        secondaryColor: effectiveSecondaryColor,
        secondaryOpacity: customizer.secondaryOpacity,
        backgroundColor: resolvedRasterBg
      });
      showToast(`Downloaded vector PDF slatico-${icon.name}-${customizer.style}.pdf`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "PDF export failed", "error");
    } finally {
      setIsExporting(false);
    }
  };

  const currentCodeSnippet = activeAsset
    ? generatePlatformCodeSnippet(activePlatform, {
        name: icon.name,
        pascalName: icon.pascalName,
        style: customizer.style,
        size: customizer.size,
        primaryColor: customizer.primaryColor,
        secondaryColor: effectiveSecondaryColor,
        secondaryOpacity: customizer.secondaryOpacity,
        asset: activeAsset
      })
    : "Loading icon data…";

  const activePlatformMeta = CODE_SNIPPET_PLATFORM_META[activePlatform];

  const previewSurfaceClass =
    customizer.previewBg === "light"
      ? "bg-white text-slate-900"
      : customizer.previewBg === "dark"
        ? "bg-brand-dark text-white"
        : "bg-checkerboard text-foreground";

  const content = (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <HeaderFrame drawer={mode === "drawer"}>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-primary-soft px-2 py-0.5 font-mono text-xs font-semibold text-primary">
              {icon.categoryLabel}
            </span>
            <span className="rounded-md border border-border bg-surface-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
              24×24 Master Grid
            </span>
          </div>
          <h2
            id="icon-detail-title"
            className="mt-2 text-xl font-bold text-foreground"
          >
            {icon.pascalName}
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-foreground">
              {icon.name}
            </code>
            <CopyButton
              text={icon.name}
              label="Copy slug"
              announcement={`Icon slug ${icon.name} copied to clipboard`}
              toastTitle="Slug copied"
              toastDescription={icon.name}
              iconSize={16}
              reserveLabelWidth={false}
              className="inline-flex items-center gap-1.5 font-medium text-primary"
            />
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            {linkMode === "open-in-explorer" ? (
              <a
                href={iconDetailPath(icon.name)}
                className="font-medium text-primary"
              >
                Open in Explorer
              </a>
            ) : (
              <CopyButton
                text={() => `${window.location.origin}${iconDetailPath(icon.name)}`}
                label="Copy link"
                copiedLabel="Link copied!"
                announcement={`Link to ${icon.name} copied to clipboard`}
                toastTitle="Link copied"
                toastDescription={`${window.location.origin}${iconDetailPath(icon.name)}`}
                iconSize={16}
                reserveLabelWidth={false}
                className="inline-flex items-center gap-1.5 font-medium text-primary"
              />
            )}
          </div>
        </div>

        {mode === "drawer" && onClose && <DrawerCloseButton />}
      </HeaderFrame>

      {/* Live Preview Stage & All-7-Styles Comparison Strip */}
      <div className="grid grid-cols-1 gap-4">
        <div
          className={`relative flex min-h-44 min-w-0 flex-col rounded-[24px] squircle border border-border p-2.5 ${previewSurfaceClass}`}
        >
          {/* Toolbar row: background switch on the left, style + size on the right, icon stays clear */}
          <div className="flex items-start justify-between gap-2">
          <SlidingTabs
            activeId={customizer.previewBg}
            indicatorClassName="rounded bg-primary"
            className="flex items-center gap-1 rounded-lg border border-border bg-surface/90 p-0.5 text-xs backdrop-blur-xs"
          >
            {(["checkerboard", "light", "dark"] as const).map((bg) => (
              <button
                key={bg}
                type="button"
                onClick={() => onCustomizerChange({ previewBg: bg })}
                aria-pressed={customizer.previewBg === bg}
                data-tab-active={customizer.previewBg === bg}
                className={`relative z-10 rounded px-1.5 py-0.5 font-medium capitalize transition-colors duration-300 ${
                  customizer.previewBg === bg
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {bg === "checkerboard" ? "Grid" : bg}
              </button>
            ))}
          </SlidingTabs>

          <div className="flex flex-wrap items-center justify-end gap-x-2 rounded-lg bg-surface/60 px-2 py-1 font-mono text-xs text-foreground backdrop-blur-xs">
            <span>{SLATICO_STYLE_SPECS[customizer.style].label}</span>
            <span aria-hidden="true">·</span>
            <span>
              {customizer.size}×{customizer.size}px
            </span>
          </div>
          </div>

          <div className="flex flex-1 items-center justify-center px-4 py-6">
            <VariantOrPlaceholder
              asset={activeAsset}
              style={customizer.style}
              size={customizer.size}
              color={customizer.primaryColor}
              secondaryColor={customizer.secondaryColor}
              secondaryOpacity={customizer.secondaryOpacity}
              idScope={`detail-stage-${icon.name}`}
            />
          </div>
        </div>

        {/* 7 Style Strip */}
        <div className="flex min-w-0 flex-col justify-between rounded-[24px] squircle border border-border bg-surface-subtle p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-foreground">
              7 Architectural Styles
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {SLATICO_STYLE_SPECS[customizer.style].strokeWidth
                ? `${SLATICO_STYLE_SPECS[customizer.style].strokeWidth}px stroke`
                : "Solid / Layered"}
            </span>
          </div>

          <SlidingTabs
            activeId={customizer.style}
            indicatorClassName="rounded-[16px] squircle border border-primary bg-primary-soft"
            className="mt-3 grid grid-cols-4 gap-2 min-[560px]:grid-cols-7"
          >
            {SLATICO_STYLES.map((st) => {
              const active = customizer.style === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => onCustomizerChange({ style: st })}
                  aria-pressed={active}
                  data-tab-active={active}
                  className={`relative z-10 flex min-h-16 min-w-0 flex-col items-center justify-center gap-1.5 rounded-[16px] squircle border px-1 py-2.5 text-center transition-colors duration-300 ${
                    active
                      ? "border-transparent bg-transparent text-primary"
                      : "border-border bg-surface text-foreground hover:border-border-strong"
                  }`}
                >
                  <VariantOrPlaceholder
                    asset={variants[st]}
                    style={st}
                    size={22}
                    color={customizer.primaryColor}
                    secondaryColor={customizer.secondaryColor}
                    secondaryOpacity={customizer.secondaryOpacity}
                    idScope={`strip-${icon.name}-${st}`}
                  />
                  <span className="text-xs font-medium capitalize">
                    {st}
                  </span>
                </button>
              );
            })}
          </SlidingTabs>

          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            {SLATICO_STYLE_SPECS[customizer.style].description}
          </p>
        </div>
      </div>

      {/* Interactive Customizer Controls (Size, Primary Color, Secondary Color) */}
      <div className="rounded-[24px] squircle border border-border bg-surface p-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Size Controls */}
          <div className="min-w-0">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="detail-size-slider"
                className="font-semibold text-foreground"
              >
                Preview &amp; Snippet Size
              </label>
              <span className="font-mono text-muted-foreground">
                {customizer.size}px
              </span>
            </div>
            <input
              id="detail-size-slider"
              type="range"
              min={16}
              max={64}
              step={2}
              value={customizer.size}
              onChange={(e) =>
                onCustomizerChange({ size: Number(e.target.value) })
              }
              className="mt-2 w-full accent-primary"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onCustomizerChange({ size: sz })}
                  className={`rounded-lg border px-2 py-0.5 font-mono text-xs font-medium ${
                    customizer.size === sz
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-surface-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {sz}px
                </button>
              ))}
            </div>
          </div>

          {/* Primary Color Controls */}
          <div className="min-w-0">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="detail-primary-color"
                className="font-semibold text-foreground"
              >
                Primary Color{" "}
                {customizer.style === "color" && (
                  <span className="font-normal text-muted-foreground">
                    (Default Primary)
                  </span>
                )}
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="detail-primary-color"
                  type="color"
                  aria-label="Custom primary hex color"
                  value={
                    /^#[0-9A-Fa-f]{6}$/.test(customizer.primaryColor)
                      ? customizer.primaryColor
                      : customizer.style === "color"
                        ? SITE_CONFIG.colors.primary
                        : SITE_CONFIG.colors.dark
                  }
                  onChange={(e) =>
                    onCustomizerChange({ primaryColor: e.target.value })
                  }
                  className="h-6 w-8 cursor-pointer rounded border border-border bg-surface"
                />
                <code className="font-mono text-xs text-muted-foreground">
                  {/^#[0-9A-Fa-f]{6}$/.test(customizer.primaryColor)
                    ? customizer.primaryColor.toUpperCase()
                    : customizer.style === "color"
                      ? `${SITE_CONFIG.colors.primary} (default)`
                      : `${SITE_CONFIG.colors.dark} (default)`}
                </code>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() =>
                    onCustomizerChange({ primaryColor: preset.value })
                  }
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-medium ${
                    customizer.primaryColor === preset.value
                      ? "border-primary bg-primary-soft text-primary"
                      : "border-border bg-surface-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full ring-1 ring-foreground/40 ring-inset"
                    style={{
                      backgroundColor:
                        preset.value === "currentColor"
                          ? customizer.style === "color"
                            ? SITE_CONFIG.colors.primary
                            : SITE_CONFIG.colors.dark
                          : preset.value
                    }}
                  />
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Duotone & Color Secondary Layer Controls */}
        {(customizer.style === "duotone" || customizer.style === "color") && (
          <div className="mt-4 grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
            <div className="min-w-0">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="detail-secondary-color"
                  className="font-semibold text-foreground"
                >
                  {customizer.style === "color"
                    ? `Secondary Color (Default ${defaultColorSecondary})`
                    : "Duotone Secondary Color"}
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="detail-secondary-color"
                    type="color"
                    aria-label="Custom secondary hex color"
                    value={
                      /^#[0-9A-Fa-f]{6}$/.test(customizer.secondaryColor)
                        ? customizer.secondaryColor
                        : customizer.style === "color"
                          ? defaultColorSecondary
                          : SITE_CONFIG.colors.primary
                    }
                    onChange={(e) =>
                      onCustomizerChange({ secondaryColor: e.target.value })
                    }
                    className="h-6 w-8 cursor-pointer rounded border border-border bg-surface"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onCustomizerChange({ secondaryColor: "var(--primary)" })
                    }
                    className="text-xs font-medium text-primary"
                  >
                    Reset default
                  </button>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SECONDARY_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() =>
                      onCustomizerChange({ secondaryColor: preset.value })
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-medium ${
                      customizer.secondaryColor === preset.value
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-border bg-surface-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full ring-1 ring-foreground/40 ring-inset"
                      style={{
                        backgroundColor:
                          preset.value === "var(--primary)"
                            ? customizer.style === "color"
                              ? defaultColorSecondary
                              : SITE_CONFIG.colors.primary
                            : preset.value
                      }}
                    />
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Controls <code className="font-mono">--slatico-secondary-color</code>{" "}
                in Web/SVG and <code className="font-mono">secondaryColor</code> in native SDKs.
              </p>
            </div>

            {customizer.style === "duotone" ? (
              <div className="min-w-0">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="detail-secondary-opacity"
                    className="font-semibold text-foreground"
                  >
                    Secondary Layer Opacity
                  </label>
                  <span className="font-mono text-muted-foreground">
                    {Math.round(customizer.secondaryOpacity * 100)}%
                  </span>
                </div>
                <input
                  id="detail-secondary-opacity"
                  type="range"
                  min={0.05}
                  max={1}
                  step={0.05}
                  value={customizer.secondaryOpacity}
                  onChange={(e) =>
                    onCustomizerChange({
                      secondaryOpacity: Number(e.target.value)
                    })
                  }
                  className="mt-2 w-full accent-primary"
                />
              </div>
            ) : (
              <div className="flex min-w-0 flex-col justify-center rounded-[20px] squircle border border-border bg-surface-subtle p-3.5 text-xs text-muted-foreground">
                <p className="font-semibold text-foreground">
                  Dual-Tone Color Architecture
                </p>
                <p className="mt-1 leading-relaxed">
                  Slatico <code className="font-mono text-foreground">color</code> icons support independent Primary and Secondary customization across live preview, SVG/PNG/WebP/PDF export, and all platform SDKs while preserving original brand defaults when unset.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Export Suite: SVG, PNG, WebP, Vector PDF */}
      <div className="rounded-[24px] squircle border border-border bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-foreground uppercase">
            Instant Asset Export (SVG · PNG · WebP · Vector PDF)
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span id="raster-dimension-label" className="text-muted-foreground">
              Raster size:
            </span>
            <Select
              mono
              labelledBy="raster-dimension-label"
              value={rasterSize}
              onChange={(next) => setRasterSize(next as RasterExportSize)}
              options={RASTER_EXPORT_SIZES.map((dim) => ({ value: dim, label: `${dim}×${dim}px` }))}
            />

            <span id="raster-bg-label" className="text-muted-foreground">
              Background:
            </span>
            <Select
              labelledBy="raster-bg-label"
              value={rasterBgMode}
              onChange={(next) => setRasterBgMode(next)}
              options={[
                { value: "transparent", label: "Transparent" },
                { value: "white", label: "Light (#FFFFFF)" },
                { value: "dark", label: "Dark Surface" }
              ] as const}
            />
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <CopyButton
            text={buildCopySvg}
            disabled={!activeAsset}
            label="Copy SVG"
            copiedLabel="SVG Copied!"
            announcement={`${icon.name} ${customizer.style} SVG copied to clipboard`}
            toastTitle="SVG copied"
            toastDescription={`${icon.name} · ${customizer.style} · ${customizer.size}px`}
            className="col-span-2 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[20px] squircle bg-primary px-3 py-2 text-sm font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary-hover sm:col-span-1"
            copiedClassName="!bg-primary-active"
          />

          <button
            type="button"
            disabled={!activeAsset}
            onClick={handleDownloadSvg}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[20px] squircle border border-border bg-surface-muted px-3 py-2 text-sm font-semibold whitespace-nowrap text-foreground transition-colors hover:border-border-strong"
          >
            <span>Download SVG</span>
          </button>

          <button
            type="button"
            disabled={isExporting || !activeAsset}
            onClick={handleExportPng}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[20px] squircle border border-border bg-surface-muted px-3 py-2 text-sm font-semibold whitespace-nowrap text-foreground transition-colors hover:border-border-strong disabled:opacity-50"
          >
            <span>PNG ({rasterSize}px)</span>
          </button>

          <button
            type="button"
            disabled={isExporting || !webpSupported || !activeAsset}
            onClick={handleExportWebp}
            title={
              webpSupported
                ? `Export ${rasterSize}x${rasterSize}px WebP`
                : "WebP canvas encoding is not supported in this browser"
            }
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[20px] squircle border border-border bg-surface-muted px-3 py-2 text-sm font-semibold whitespace-nowrap text-foreground transition-colors hover:border-border-strong disabled:opacity-50"
          >
            <span>WebP ({rasterSize}px)</span>
          </button>

          <button
            type="button"
            disabled={isExporting || !activeAsset}
            onClick={handleExportPdf}
            className="col-span-2 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[20px] squircle border border-primary-border bg-primary-soft px-3 py-2 text-sm font-semibold whitespace-nowrap text-primary transition-colors hover:bg-primary hover:text-primary-foreground sm:col-span-1"
          >
            <span>Vector PDF</span>
          </button>
        </div>
      </div>

      {/* 11-Platform Code Snippets */}
      <div className="min-w-0 rounded-[24px] squircle border border-border bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-xs font-semibold text-foreground uppercase">
              Multi-Platform Code Generator (11 Targets)
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Package: <code className="font-mono text-foreground">{activePlatformMeta.packageName}</code>
            </p>
          </div>
          <CopyButton
            key={activePlatformMeta.label}
            text={currentCodeSnippet}
            disabled={!activeAsset}
            label={`Copy ${activePlatformMeta.shortLabel} Code`}
            copiedLabel="Code Copied!"
            announcement={`${activePlatformMeta.label} code copied to clipboard`}
            toastTitle="Code copied"
            toastDescription={`${activePlatformMeta.label} · ${icon.name}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-[20px] squircle bg-primary px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary-hover"
            copiedClassName="!bg-primary-active"
          />
        </div>

        {/* Platform Tabs */}
        <SlidingTabs
          role="tablist"
          aria-label="Platform code target"
          activeId={activePlatform}
          indicatorClassName="rounded-[14px] squircle bg-primary"
          className="mt-3 flex flex-wrap gap-1.5 border-b border-border pb-3"
        >
          {CODE_SNIPPET_PLATFORMS.map((platId) => {
            const meta = CODE_SNIPPET_PLATFORM_META[platId];
            const active = activePlatform === platId;
            return (
              <button
                key={platId}
                role="tab"
                type="button"
                aria-selected={active}
                data-tab-active={active}
                onClick={() => setActivePlatform(platId)}
                className={`relative z-10 min-h-9 rounded-[14px] squircle px-3 text-xs font-medium transition-colors duration-300 ${
                  active
                    ? "bg-transparent text-primary-foreground"
                    : "bg-surface-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {meta.shortLabel}
              </button>
            );
          })}
        </SlidingTabs>

        <pre className="mt-3 max-w-full overflow-x-auto rounded-[20px] squircle border border-code-border bg-code-bg p-4 font-mono text-xs leading-relaxed text-code-fg">
          <code>{currentCodeSnippet}</code>
        </pre>
      </div>

      {/* Keywords & Metadata */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="font-semibold text-muted-foreground">Search tags:</span>
        {icon.keywords.map((kw) => (
          <span
            key={kw}
            className="rounded-md border border-border bg-surface-muted px-2 py-0.5 font-mono text-xs text-muted-foreground"
          >
            {kw}
          </span>
        ))}
      </div>
    </div>
  );

  if (mode === "inline") {
    return (
      <div className="rounded-[32px] squircle border border-border bg-surface p-5 sm:p-8">
        {content}
      </div>
    );
  }

  return (
    <Sheet desktop="right" ariaLabelledBy="icon-detail-title" onClose={() => onClose?.()}>
      <div className="p-5 sm:p-6">{content}</div>
    </Sheet>
  );
}

/** Header strip of the inspector; in the drawer it can be dragged down to dismiss on phones. */
function HeaderFrame({
  drawer,
  children
}: {
  readonly drawer: boolean;
  readonly children: React.ReactNode;
}) {
  const className = "flex items-start justify-between gap-4 border-b border-border pb-4";
  return drawer ? (
    <DrawerHeaderFrame className={className}>{children}</DrawerHeaderFrame>
  ) : (
    <div className={className}>{children}</div>
  );
}

function DrawerHeaderFrame({
  className,
  children
}: {
  readonly className: string;
  readonly children: React.ReactNode;
}) {
  const { dragProps } = useSheet();
  return (
    <div {...dragProps} className={className}>
      {children}
    </div>
  );
}

function DrawerCloseButton() {
  const { requestClose } = useSheet();
  return (
    <button
      type="button"
      data-sheet-autofocus
      onClick={requestClose}
      aria-label="Close icon inspector"
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] squircle border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
    >
      <svg
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M18 6 6 18M6 6l12 12" />
      </svg>
    </button>
  );
}

function VariantOrPlaceholder({
  asset,
  size = 24,
  ...rest
}: Omit<React.ComponentProps<typeof IconSvg>, "asset"> & {
  readonly asset: React.ComponentProps<typeof IconSvg>["asset"] | undefined;
}) {
  if (!asset) {
    return (
      <span
        aria-hidden
        className="inline-block animate-pulse rounded-md bg-surface-muted"
        style={{ width: size, height: size }}
      />
    );
  }
  return <IconSvg asset={asset} size={size} {...rest} />;
}
