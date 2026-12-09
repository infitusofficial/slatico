import fs from "node:fs/promises";
import path from "node:path";
import { XMLParser } from "fast-xml-parser";
import { SLATICO_STYLES, type SlaticoStyle } from "../packages/core/src/types.js";
import type { DiscoveredIconFamily } from "./icon-pipeline.js";

const ORDERED_XML_PARSER = new XMLParser({
  preserveOrder: true,
  ignoreAttributes: false,
  attributeNamePrefix: "@_"
});

interface OrderedXmlNode {
  [key: string]: unknown;
  ":@"?: Record<string, string>;
}

export const SWIFT_RESERVED_WORDS = new Set([
  "Any",
  "Self",
  "Type",
  "as",
  "associatedtype",
  "break",
  "case",
  "catch",
  "class",
  "continue",
  "default",
  "defer",
  "deinit",
  "do",
  "else",
  "enum",
  "extension",
  "fallthrough",
  "false",
  "fileprivate",
  "for",
  "func",
  "guard",
  "if",
  "import",
  "in",
  "init",
  "inout",
  "internal",
  "is",
  "let",
  "nil",
  "open",
  "operator",
  "precedencegroup",
  "private",
  "protocol",
  "public",
  "repeat",
  "rethrows",
  "return",
  "self",
  "static",
  "struct",
  "subscript",
  "super",
  "switch",
  "throw",
  "throws",
  "true",
  "try",
  "typealias",
  "var",
  "where",
  "while"
]);

export const SWIFT_UNSUPPORTED_SVG_TAGS = new Set([
  "filter",
  "feBlend",
  "feColorMatrix",
  "feComponentTransfer",
  "feComposite",
  "feConvolveMatrix",
  "feDiffuseLighting",
  "feDisplacementMap",
  "feDropShadow",
  "feFlood",
  "feGaussianBlur",
  "feImage",
  "feMerge",
  "feMorphology",
  "feOffset",
  "feSpecularLighting",
  "feTile",
  "feTurbulence",
  "foreignObject",
  "image",
  "mask",
  "pattern",
  "switch",
  "text",
  "tspan",
  "use"
]);

export function toSwiftIdentifier(kebab: string): string {
  const parts = kebab.split("-").filter(Boolean);
  if (parts.length === 0) {
    throw new Error(`Invalid empty icon name "${kebab}".`);
  }
  const camel =
    parts[0]!.toLowerCase() +
    parts
      .slice(1)
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase())
      .join("");
  if (/^[0-9]/.test(camel)) {
    return `icon${camel.charAt(0).toUpperCase()}${camel.slice(1)}`;
  }
  if (SWIFT_RESERVED_WORDS.has(camel)) {
    return `${camel}Icon`;
  }
  return camel;
}

export type SwiftLayerColorRole =
  | { readonly kind: "primary" }
  | { readonly kind: "secondary" }
  | {
      readonly kind: "fixed";
      readonly hex: string;
      readonly red: number;
      readonly green: number;
      readonly blue: number;
    };

export interface SwiftVectorLayerSpec {
  readonly pathData: string;
  readonly role: SwiftLayerColorRole;
  readonly defaultOpacity: number;
  readonly isEvenOdd: boolean;
}

interface InheritedSvgStyle {
  readonly fill?: string | undefined;
  readonly opacity?: string | undefined;
  readonly fillOpacity?: string | undefined;
  readonly fillRule?: string | undefined;
  readonly clipRule?: string | undefined;
}

const NAMED_HEX_COLORS: Readonly<Record<string, string>> = {
  black: "#000000",
  white: "#FFFFFF",
  red: "#FF0000",
  green: "#008000",
  blue: "#0000FF"
};

function normalizeHex6(rawColor: string | undefined): string {
  if (!rawColor) {
    return "#000000";
  }
  const trimmed = rawColor.trim();
  const varFallbackMatch = trimmed.match(
    /^var\(--slatico-(?:primary|secondary)-color\s*,\s*([^)]+)\)$/
  );
  if (varFallbackMatch && varFallbackMatch[1]) {
    const fb = varFallbackMatch[1].trim();
    if (fb !== "currentColor") {
      return normalizeHex6(fb);
    }
    return "#000000";
  }
  if (
    trimmed === "currentColor" ||
    trimmed.startsWith("var(--slatico-secondary-color")
  ) {
    return "#000000";
  }
  const lower = trimmed.toLowerCase();
  if (lower in NAMED_HEX_COLORS) {
    return NAMED_HEX_COLORS[lower]!;
  }
  const hex3 = trimmed.match(/^#([0-9a-fA-F])([0-9a-fA-F])([0-9a-fA-F])$/);
  if (hex3) {
    return `#${hex3[1]}${hex3[1]}${hex3[2]}${hex3[2]}${hex3[3]}${hex3[3]}`.toUpperCase();
  }
  const hex6 = trimmed.match(/^#([0-9a-fA-F]{6})$/);
  if (hex6) {
    return `#${hex6[1]!.toUpperCase()}`;
  }
  return "#000000";
}

function hex6ToNormalizedRgb(hex6: string): {
  red: number;
  green: number;
  blue: number;
} {
  const clean = hex6.replace(/^#/, "");
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  return {
    red: Number(r.toFixed(6)),
    green: Number(g.toFixed(6)),
    blue: Number(b.toFixed(6))
  };
}

function resolveNumericOpacity(raw: string | undefined): number {
  if (!raw) {
    return 1;
  }
  const trimmed = raw.trim();
  const varMatch = trimmed.match(
    /^var\(--slatico-secondary-opacity\s*,\s*([0-9.]+)\)$/
  );
  if (varMatch && varMatch[1]) {
    const parsed = Number.parseFloat(varMatch[1]);
    return Number.isFinite(parsed) ? parsed : 0.2;
  }
  const parsed = Number.parseFloat(trimmed);
  if (Number.isFinite(parsed)) {
    return Math.max(0, Math.min(1, parsed));
  }
  return 1;
}

function walkOrderedXmlNodesForSwift(
  nodes: readonly OrderedXmlNode[],
  inherited: InheritedSvgStyle,
  style: SlaticoStyle,
  outLayers: SwiftVectorLayerSpec[],
  unsupportedFeatures: string[]
): void {
  for (const node of nodes) {
    const tagNames = Object.keys(node).filter((k) => k !== ":@" && k !== "#text");
    const tagName = tagNames[0];
    if (!tagName) {
      continue;
    }

    if (SWIFT_UNSUPPORTED_SVG_TAGS.has(tagName)) {
      unsupportedFeatures.push(`Unsupported SVG element <${tagName}>`);
      continue;
    }

    const attrs = node[":@"] ?? {};
    const mergedStyle: InheritedSvgStyle = {
      fill: (attrs["@_fill"] as string | undefined) ?? inherited.fill,
      opacity: (attrs["@_opacity"] as string | undefined) ?? inherited.opacity,
      fillOpacity:
        (attrs["@_fill-opacity"] as string | undefined) ?? inherited.fillOpacity,
      fillRule:
        (attrs["@_fill-rule"] as string | undefined) ?? inherited.fillRule,
      clipRule:
        (attrs["@_clip-rule"] as string | undefined) ?? inherited.clipRule
    };

    if (tagName === "g" || tagName === "svg") {
      if (attrs["@_transform"]) {
        unsupportedFeatures.push(
          `Transform attribute on <${tagName}> is not supported without flattening`
        );
      }
      const children = (node[tagName] as OrderedXmlNode[] | undefined) ?? [];
      walkOrderedXmlNodesForSwift(
        children,
        mergedStyle,
        style,
        outLayers,
        unsupportedFeatures
      );
      continue;
    }

    if (tagName === "path") {
      const d = String(attrs["@_d"] ?? "").trim();
      if (!d) {
        continue;
      }

      const rawFill = mergedStyle.fill;
      if (rawFill?.trim().toLowerCase() === "none") {
        continue;
      }

      const op1 = resolveNumericOpacity(mergedStyle.opacity);
      const op2 = resolveNumericOpacity(mergedStyle.fillOpacity);
      const combinedOpacity = Number((op1 * op2).toFixed(4));

      const rawRule = (
        mergedStyle.fillRule ??
        mergedStyle.clipRule ??
        "nonzero"
      ).toLowerCase();
      const isEvenOdd = rawRule === "evenodd";

      const isSecondary =
        style === "duotone" &&
        (combinedOpacity < 1 ||
          Boolean(rawFill?.includes("--slatico-secondary-color")) ||
          Boolean(mergedStyle.opacity?.includes("--slatico-secondary-opacity")) ||
          Boolean(
            mergedStyle.fillOpacity?.includes("--slatico-secondary-opacity")
          ));

      let role: SwiftLayerColorRole;
      if (style === "color") {
        const hex6 = normalizeHex6(rawFill);
        const { red, green, blue } = hex6ToNormalizedRgb(hex6);
        role = { kind: "fixed", hex: hex6, red, green, blue };
      } else if (isSecondary) {
        role = { kind: "secondary" };
      } else {
        role = { kind: "primary" };
      }

      outLayers.push({
        pathData: d,
        role,
        defaultOpacity: combinedOpacity,
        isEvenOdd
      });
      continue;
    }

    unsupportedFeatures.push(`Unsupported SVG element <${tagName}>`);
  }
}

export function extractSwiftLayersFromSvg(
  svgString: string,
  style: SlaticoStyle
): {
  readonly layers: readonly SwiftVectorLayerSpec[];
  readonly unsupportedFeatures: readonly string[];
} {
  const parsed = ORDERED_XML_PARSER.parse(svgString) as OrderedXmlNode[];
  const svgNode = parsed.find((n) => "svg" in n);
  if (!svgNode) {
    throw new Error("Missing <svg> root element when extracting Swift vector layers.");
  }

  const outLayers: SwiftVectorLayerSpec[] = [];
  const unsupportedFeatures: string[] = [];
  const children = (svgNode.svg as OrderedXmlNode[] | undefined) ?? [];

  walkOrderedXmlNodesForSwift(
    children,
    {},
    style,
    outLayers,
    unsupportedFeatures
  );

  return {
    layers: outLayers,
    unsupportedFeatures
  };
}

export function generateSwiftIconNameModule(
  families: readonly DiscoveredIconFamily[]
): string {
  const enumCases = families.map((fam) => {
    const swiftId = toSwiftIdentifier(fam.name);
    return `    /// The \`${fam.name}\` production icon family.\n    case ${swiftId} = "${fam.name}"`;
  });

  return `// AUTO-GENERATED BY scripts/generate-swift.ts — DO NOT EDIT MANUALLY
import Foundation

/// Strongly-typed identifier for all ${families.length} Slatico production icon families.
public enum SlaticoIconName: String, CaseIterable, Codable, Sendable, Identifiable {
${enumCases.join("\n\n")}

    /// Canonical kebab-case identifier matching \`@slatico/core\` and master SVG filenames.
    public var slug: String { rawValue }

    /// Unique identifier for SwiftUI \`ForEach\` and \`Identifiable\` conformance.
    public var id: String { rawValue }

    /// Resolves a \`SlaticoIconName\` by its canonical kebab-case slug, or returns \`nil\`.
    public init?(slug: String) {
        self.init(rawValue: slug.lowercased())
    }

    /// Relative bundle subpath for the optimized SVG asset in \`Bundle.module\`.
    public func resourceSubpath(for style: SlaticoStyle) -> String {
        "svg/\\(style.rawValue)/\\(rawValue).svg"
    }
}
`;
}

/**
 * Vector geometry ships as one data file per style (`Resources/catalog/<style>.txt`) instead of
 * Swift literals, so compile time does not grow with the number of icons. One line per icon:
 * `slug <TAB> layer <TAB> layer …`, each layer being `role|opacity|evenOdd|pathData` where role is
 * `p` (primary), `s` (secondary) or a fixed `#RRGGBB` color.
 */
export function generateSwiftCatalogData(
  families: readonly DiscoveredIconFamily[],
  layerMap: ReadonlyMap<string, readonly SwiftVectorLayerSpec[]>,
  style: SlaticoStyle
): string {
  const lines = families.map((fam) => {
    const layers = (layerMap.get(`${fam.name}:${style}`) ?? []).map((layer) => {
      if (/[\t\r\n|]/.test(layer.pathData)) {
        throw new Error(`${style}/${fam.name}.svg: path data contains a reserved separator.`);
      }
      const role =
        layer.role.kind === "fixed" ? layer.role.hex : layer.role.kind === "primary" ? "p" : "s";
      return `${role}|${layer.defaultOpacity}|${layer.isEvenOdd ? 1 : 0}|${layer.pathData}`;
    });
    return [fam.name, ...layers].join("\t");
  });
  return `${lines.join("\n")}\n`;
}

export function generateSwiftVectorCatalogModule(
  families: readonly DiscoveredIconFamily[]
): string {
  const tables = SLATICO_STYLES.map(
    (style) => `    private static let ${style}Table = loadTable("${style}")`
  );
  const tableCases = SLATICO_STYLES.map(
    (style) => `        case .${style}: return ${style}Table`
  );

  return `// AUTO-GENERATED BY scripts/generate-swift.ts — DO NOT EDIT MANUALLY
import Foundation

/// Generated 24×24 vector geometry catalog for all ${families.length} Slatico icon families
/// across all ${SLATICO_STYLES.length} architectural styles (${
    families.length * SLATICO_STYLES.length
  } total variants).
///
/// Geometry is read from \`Bundle.module\`, one file per style, the first time that style is used.
public enum SlaticoVectorCatalog {
    /// Total number of production icon families.
    public static let familyCount: Int = ${families.length}

    /// Total number of official Slatico styles.
    public static let styleCount: Int = ${SLATICO_STYLES.length}

    /// Total number of generated vector variants (${families.length} × ${SLATICO_STYLES.length}).
    public static let totalVariants: Int = ${families.length * SLATICO_STYLES.length}

    /// Returns the 24×24 vector layer specification for \`icon\` and \`style\`.
    public static func spec(for icon: SlaticoIconName, style: SlaticoStyle) -> SlaticoVectorIconSpec {
        SlaticoVectorIconSpec(name: icon, style: style, layers: layers(for: icon, style: style))
    }

    private static func layers(for icon: SlaticoIconName, style: SlaticoStyle) -> [SlaticoVectorLayerSpec] {
        guard let record = table(for: style)[icon.rawValue] else {
            assertionFailure("SlaticoIcons: no vector data for \\(icon.rawValue) (\\(style.rawValue))")
            return []
        }
        return record.split(separator: "\\t").compactMap(decodeLayer)
    }

    // \`static let\` is initialized lazily and exactly once, even across threads.
${tables.join("\n")}

    private static func table(for style: SlaticoStyle) -> [String: Substring] {
        switch style {
${tableCases.join("\n")}
        }
    }

    private static func loadTable(_ styleName: String) -> [String: Substring] {
        guard
            let url = Bundle.module.url(forResource: styleName, withExtension: "txt", subdirectory: "catalog"),
            let text = try? String(contentsOf: url, encoding: .utf8)
        else {
            assertionFailure("SlaticoIcons: missing bundled vector data for style \\(styleName)")
            return [:]
        }
        var table: [String: Substring] = [:]
        // \`isNewline\` also matches CRLF, which Swift treats as a single character.
        for line in text.split(whereSeparator: { $0.isNewline }) {
            guard let tab = line.firstIndex(of: "\\t") else { continue }
            table[String(line[..<tab])] = line[line.index(after: tab)...]
        }
        return table
    }

    private static func decodeLayer(_ field: Substring) -> SlaticoVectorLayerSpec? {
        let parts = field.split(separator: "|", maxSplits: 3, omittingEmptySubsequences: false)
        guard parts.count == 4, let opacity = Double(parts[1]) else { return nil }

        let role: SlaticoLayerRole
        switch parts[0] {
        case "p":
            role = .primary
        case "s":
            role = .secondary
        default:
            let hex = String(parts[0])
            guard let value = UInt32(hex.dropFirst(), radix: 16) else { return nil }
            role = .fixedColor(
                hex: hex,
                red: Double((value >> 16) & 0xFF) / 255,
                green: Double((value >> 8) & 0xFF) / 255,
                blue: Double(value & 0xFF) / 255
            )
        }

        return SlaticoVectorLayerSpec(
            pathData: String(parts[3]),
            role: role,
            defaultOpacity: opacity,
            isEvenOdd: parts[2] == "1"
        )
    }
}
`;
}

export async function generateSwiftPackageArtifacts(
  repoRoot: string,
  families: readonly DiscoveredIconFamily[]
): Promise<{
  totalVariants: number;
  unsupportedFeatures: string[];
}> {
  const swiftRoot = path.join(repoRoot, "packages", "swift");
  const generatedDir = path.join(
    swiftRoot,
    "Sources",
    "SlaticoIcons",
    "Generated"
  );
  const resourcesSvgDir = path.join(
    swiftRoot,
    "Sources",
    "SlaticoIcons",
    "Resources",
    "svg"
  );

  const catalogDir = path.join(swiftRoot, "Sources", "SlaticoIcons", "Resources", "catalog");

  await fs.rm(generatedDir, { recursive: true, force: true });
  await fs.rm(catalogDir, { recursive: true, force: true });
  await fs.mkdir(catalogDir, { recursive: true });
  await fs.rm(resourcesSvgDir, { recursive: true, force: true });
  await fs.mkdir(generatedDir, { recursive: true });

  const layerMap = new Map<string, readonly SwiftVectorLayerSpec[]>();
  const allUnsupported: string[] = [];
  let totalVariants = 0;

  for (const style of SLATICO_STYLES) {
    await fs.mkdir(path.join(resourcesSvgDir, style), { recursive: true });
  }

  for (const fam of families) {
    for (const style of SLATICO_STYLES) {
      const variant = fam.variants[style];
      const { layers, unsupportedFeatures } = extractSwiftLayersFromSvg(
        variant.optimizedSvg,
        style
      );
      if (unsupportedFeatures.length > 0) {
        for (const msg of unsupportedFeatures) {
          allUnsupported.push(`${style}/${fam.name}.svg: ${msg}`);
        }
      }
      layerMap.set(`${fam.name}:${style}`, layers);

      await fs.writeFile(
        path.join(resourcesSvgDir, style, `${fam.name}.svg`),
        `${variant.optimizedSvg}\n`,
        "utf8"
      );
      totalVariants++;
    }
  }

  await fs.writeFile(
    path.join(generatedDir, "SlaticoIconName.generated.swift"),
    generateSwiftIconNameModule(families),
    "utf8"
  );

  await fs.writeFile(
    path.join(generatedDir, "SlaticoVectorCatalog.generated.swift"),
    generateSwiftVectorCatalogModule(families),
    "utf8"
  );

  for (const style of SLATICO_STYLES) {
    await fs.writeFile(
      path.join(catalogDir, `${style}.txt`),
      generateSwiftCatalogData(families, layerMap, style),
      "utf8"
    );
  }

  return {
    totalVariants,
    unsupportedFeatures: allUnsupported
  };
}
