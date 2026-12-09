/**
 * Imports Figma-exported SVGs into an icon source folder, applying the approved mechanical fixes.
 *
 *   tsx scripts/import-icons.ts <sourceDir> <destDir> [--replace] [--dry-run]
 *
 * <sourceDir> holds one folder per style (thin/ … color/) and is never modified. Every file is
 * fixed and validated first; nothing is written unless all of them pass. `--replace` empties the
 * destination style folders before writing.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SLATICO_STYLES, type SlaticoStyle } from "../packages/core/src/types.js";
import { isValidIconName, validateAndOptimizeSvgContent } from "./icon-pipeline.js";

/** Brand logos whose duotone artwork keeps its authored opacity instead of the standard 0.2. */
export const DUOTONE_OPACITY_EXEMPT_ICONS: ReadonlySet<string> = new Set([
  "infitusicon-logo",
  "infituswordmark-logo",
  "slatico-logo"
]);

export interface ImportFixResult {
  readonly svg: string;
  readonly fixes: readonly string[];
}

function readAttribute(attributes: string, name: string): string | undefined {
  return new RegExp(`(?:^|\\s)${name}="([^"]*)"`).exec(attributes)?.[1];
}

const formatNumber = (value: number) => String(Number(value.toFixed(6)));

/** Exact two-arc equivalent of a circle, wound clockwise to match the font compiler's outer contours. */
function circlesToPaths(svg: string): string {
  return svg.replace(/<circle\b([^>]*?)\s*\/>/g, (tag, attributes: string) => {
    const cx = Number(readAttribute(attributes, "cx") ?? 0);
    const cy = Number(readAttribute(attributes, "cy") ?? 0);
    const r = Number(readAttribute(attributes, "r"));
    if (![cx, cy, r].every(Number.isFinite) || r <= 0) {
      return tag; // Left as-is so validation rejects it.
    }
    const rest = attributes.replace(/\s(?:cx|cy|r)="[^"]*"/g, "");
    const radius = formatNumber(r);
    const diameter = formatNumber(2 * r);
    const d = `M${formatNumber(cx - r)} ${formatNumber(cy)}a${radius} ${radius} 0 1 1 ${diameter} 0a${radius} ${radius} 0 1 1 -${diameter} 0Z`;
    return `<path d="${d}"${rest}/>`;
  });
}

/**
 * Replaces `<use href="#id">` with a copy of the referenced `<path>` from `<defs>`. Anything else
 * (offsets, transforms, non-path targets) is left untouched so validation rejects it.
 */
function inlineUseReferences(svg: string): string {
  const definitions = /<defs>([\s\S]*?)<\/defs>/.exec(svg);
  if (!definitions) {
    return svg;
  }
  const paths = new Map<string, string>();
  const leftover = definitions[1]!.replace(
    /<path\b([^>]*?)\s*\/>/g,
    (_tag, attributes: string) => {
      const id = readAttribute(attributes, "id");
      if (id) paths.set(id, attributes.replace(/\s*\bid="[^"]*"/, ""));
      return "";
    }
  );
  if (leftover.trim() !== "") {
    return svg;
  }
  let unresolved = false;
  const inlined = svg.replace(definitions[0], "").replace(
    /<use\b([^>]*?)\s*\/>/g,
    (tag, attributes: string) => {
      const id = (readAttribute(attributes, "xlink:href") ?? readAttribute(attributes, "href"))?.slice(1);
      const target = id ? paths.get(id) : undefined;
      if (target === undefined || /\s(?:x|y|width|height|transform)="/.test(attributes)) {
        unresolved = true;
        return tag;
      }
      const own = attributes.replace(/\s(?:xlink:)?href="[^"]*"/, "");
      // The target's own attributes win over the ones set on <use>, as in SVG.
      const inherited = own.replace(/\s([\w-]+)="[^"]*"/g, (attribute, name: string) =>
        readAttribute(target, name) === undefined ? attribute : ""
      );
      return `<path${target}${inherited}/>`;
    }
  );
  return unresolved ? svg : inlined.replace(/\s+xmlns:xlink="[^"]*"/, "");
}

/** Any partial duotone opacity becomes the standard 0.2 secondary tone. */
function normalizeDuotoneOpacity(svg: string): string {
  return svg.replace(
    /(\s(?:fill-)?opacity=)"([^"]*)"/g,
    (attribute, prefix: string, value: string) => {
      const opacity = Number(value);
      return opacity > 0 && opacity < 1 && opacity !== 0.2 ? `${prefix}"0.2"` : attribute;
    }
  );
}

export function applyImportFixes(
  rawSvg: string,
  name: string,
  style: SlaticoStyle
): ImportFixResult {
  const fixes: string[] = [];
  let svg = rawSvg;
  const apply = (label: string, transform: (input: string) => string) => {
    const next = transform(svg);
    if (next !== svg) fixes.push(label);
    svg = next;
  };

  apply("circle-to-path", circlesToPaths);
  apply("inlined-use", inlineUseReferences);
  if (style === "duotone" && !DUOTONE_OPACITY_EXEMPT_ICONS.has(name)) {
    apply("duotone-opacity", normalizeDuotoneOpacity);
  }
  return { svg, fixes };
}

export interface ImportReport {
  readonly files: number;
  readonly fixCounts: Readonly<Record<string, number>>;
  readonly errors: readonly string[];
  readonly written: boolean;
}

export async function importIcons(options: {
  readonly sourceDir: string;
  readonly destDir: string;
  readonly replace?: boolean;
  readonly dryRun?: boolean;
}): Promise<ImportReport> {
  const { sourceDir, destDir, replace = false, dryRun = false } = options;
  const errors: string[] = [];
  const fixCounts: Record<string, number> = {};
  const outputs: Array<{ style: SlaticoStyle; file: string; svg: string }> = [];
  const namesByStyle = new Map<SlaticoStyle, Set<string>>();

  for (const style of SLATICO_STYLES) {
    const names = new Set<string>();
    namesByStyle.set(style, names);
    let files: string[];
    try {
      files = (await fs.readdir(path.join(sourceDir, style))).sort();
    } catch {
      errors.push(`Missing source style folder "${style}".`);
      continue;
    }
    for (const file of files) {
      const relativePath = `${style}/${file}`;
      const name = file.slice(0, -4);
      if (!file.endsWith(".svg") || !isValidIconName(name)) {
        errors.push(`[${relativePath}] Expected a lowercase kebab-case .svg file.`);
        continue;
      }
      names.add(name);
      const raw = await fs.readFile(path.join(sourceDir, style, file), "utf8");
      const { svg, fixes } = applyImportFixes(raw, name, style);
      for (const fix of fixes) fixCounts[fix] = (fixCounts[fix] ?? 0) + 1;
      errors.push(...validateAndOptimizeSvgContent({ rawSvg: svg, name, style, relativePath }).errors);
      outputs.push({ style, file, svg });
    }
  }

  const allNames = new Set([...namesByStyle.values()].flatMap((names) => [...names]));
  for (const name of [...allNames].sort()) {
    const missing = SLATICO_STYLES.filter((style) => !namesByStyle.get(style)!.has(name));
    if (missing.length > 0) errors.push(`Icon "${name}" is missing styles: ${missing.join(", ")}.`);
  }

  if (errors.length > 0 || dryRun) {
    return { files: outputs.length, fixCounts, errors, written: false };
  }

  for (const style of SLATICO_STYLES) {
    const styleDir = path.join(destDir, style);
    if (replace) {
      await fs.rm(styleDir, { recursive: true, force: true });
    }
    await fs.mkdir(styleDir, { recursive: true });
    if ((await fs.readdir(styleDir)).some((file) => file.endsWith(".svg"))) {
      throw new Error(`${styleDir} already holds icons; pass --replace to overwrite them.`);
    }
  }
  for (const { style, file, svg } of outputs) {
    await fs.writeFile(path.join(destDir, style, file), svg, "utf8");
  }
  return { files: outputs.length, fixCounts, errors, written: true };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const [sourceDir, destDir] = args.filter((arg) => !arg.startsWith("--"));
  if (!sourceDir || !destDir) {
    console.error("Usage: tsx scripts/import-icons.ts <sourceDir> <destDir> [--replace] [--dry-run]");
    process.exit(1);
  }
  const report = await importIcons({
    sourceDir: path.resolve(sourceDir),
    destDir: path.resolve(destDir),
    replace: args.includes("--replace"),
    dryRun: args.includes("--dry-run")
  });
  console.log(`[import icons] ${report.files} files; fixes: ${JSON.stringify(report.fixCounts)}`);
  if (report.errors.length > 0) {
    console.error(`[import icons] ${report.errors.length} errors, nothing written:`);
    for (const error of report.errors.slice(0, 50)) console.error(`  ${error}`);
    process.exit(1);
  }
  console.log(report.written ? "[import icons] written" : "[import icons] dry run, nothing written");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  });
}
