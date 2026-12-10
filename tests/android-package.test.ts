import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { XMLParser, XMLValidator } from "fast-xml-parser";
import { describe, expect, it } from "vitest";
import { ICON_NAMES, SLATICO_STYLES } from "../packages/core/src/index.js";
import {
  convertSvgToAndroidVectorDrawableXml,
  DRAWABLE_TABLE_CHUNK_SIZE,
  extractAndroidPathsFromSvg,
  generateKotlinSources,
  getAndroidDrawableResourceName,
  VECTOR_CHUNK_MAX_ICONS,
  type AndroidVectorPathSpec,
  toEnumConstantName,
  toKotlinPropertyName,
  toSnakeCase
} from "../scripts/generate-android.js";
import { discoverAndValidateIcons } from "../scripts/icon-pipeline.js";

const REPO_ROOT = process.cwd();
const ANDROID_ROOT = path.join(REPO_ROOT, "packages", "android");
const DRAWABLE_DIR = path.join(
  ANDROID_ROOT,
  "library",
  "src",
  "main",
  "res",
  "drawable"
);
const GENERATED_KOTLIN_DIR = path.join(
  ANDROID_ROOT,
  "library",
  "src",
  "main",
  "kotlin",
  "com",
  "infitus",
  "slatico",
  "generated"
);

const XML_PARSER = new XMLParser({
  preserveOrder: true,
  ignoreAttributes: false,
  attributeNamePrefix: "@_"
});

describe("com.infitus.slatico Android Native Library (Phase 3B)", () => {
  it("contains complete Gradle Kotlin DSL, AndroidManifest, Compose, and sample app structure", async () => {
    const requiredFiles = [
      "settings.gradle.kts",
      "build.gradle.kts",
      "gradle.properties",
      "gradlew",
      "gradlew.bat",
      "gradle/wrapper/gradle-wrapper.properties",
      "gradle/wrapper/gradle-wrapper.jar",
      "README.md",
      "CHANGELOG.md",
      "LICENSE",
      "library/build.gradle.kts",
      "library/consumer-rules.pro",
      "library/src/main/AndroidManifest.xml",
      "library/src/main/kotlin/com/infitus/slatico/SlaticoStyle.kt",
      "library/src/main/kotlin/com/infitus/slatico/SlaticoTheme.kt",
      "library/src/main/kotlin/com/infitus/slatico/SlaticoIcon.kt",
      "library/src/test/kotlin/com/infitus/slatico/SlaticoAndroidTest.kt",
      "sample/build.gradle.kts",
      "sample/src/main/AndroidManifest.xml",
      "sample/src/main/res/layout/activity_xml_preview.xml",
      "sample/src/main/kotlin/com/infitus/slatico/sample/MainActivity.kt"
    ];

    for (const rel of requiredFiles) {
      const stat = await fs.stat(path.join(ANDROID_ROOT, rel));
      expect(stat.isFile(), `Expected ${rel} to exist`).toBe(true);
    }

    const wrapperProps = await fs.readFile(
      path.join(ANDROID_ROOT, "gradle", "wrapper", "gradle-wrapper.properties"),
      "utf8"
    );
    expect(wrapperProps).toContain("gradle-8.11.1-bin.zip");
    expect(wrapperProps).toContain(
      "distributionSha256Sum=f397b287023acdba1e9f6fc5ea72d22dd63669d59ed4a289a29b1a76eee151c6"
    );

    const wrapperJarBuf = await fs.readFile(
      path.join(ANDROID_ROOT, "gradle", "wrapper", "gradle-wrapper.jar")
    );
    const wrapperJarSha256 = crypto
      .createHash("sha256")
      .update(wrapperJarBuf)
      .digest("hex");
    expect(wrapperJarSha256).toBe(
      "2db75c40782f5e8ba1fc278a5574bab070adccb2d21ca5a6e5ed840888448046"
    );

    const gradlewSh = await fs.readFile(path.join(ANDROID_ROOT, "gradlew"), "utf8");
    expect(gradlewSh.includes("\r\n")).toBe(false);

    const gradleProps = await fs.readFile(
      path.join(ANDROID_ROOT, "gradle.properties"),
      "utf8"
    );
    expect(gradleProps).toContain("GROUP=dev.slatico");
    expect(gradleProps).toContain("POM_ARTIFACT_ID=slatico-android");
    expect(gradleProps).toContain("VERSION_NAME=0.2.0");
    expect(gradleProps).toContain("POM_URL=https://slatico.dev");

    const libGradle = await fs.readFile(
      path.join(ANDROID_ROOT, "library", "build.gradle.kts"),
      "utf8"
    );
    expect(libGradle).toContain('group = findProperty("GROUP")?.toString() ?: "dev.slatico"');
    expect(libGradle).toContain('namespace = "com.infitus.slatico"');
    expect(libGradle).toContain("minSdk = 24");
    expect(libGradle).toContain("compileSdk = 35");
    expect(libGradle).toContain("JvmTarget.JVM_17");
    expect(libGradle).toContain("isIncludeAndroidResources = true");
    expect(libGradle).toContain("maven-publish");
    expect(libGradle).toContain("isRequired = hasSigningCredentials");
    expect(libGradle).toContain("packageCentralPortalBundle");
    expect(libGradle).toContain("uploadCentralPortalBundle");
    expect(libGradle).toContain("publishingType=USER_MANAGED");
    expect(libGradle).not.toContain("oss.sonatype.org");
    expect(libGradle).not.toContain("s01.oss.sonatype.org");

    const ciYaml = await fs.readFile(
      path.join(REPO_ROOT, ".github", "workflows", "ci.yml"),
      "utf8"
    );
    expect(ciYaml).toContain("contents: read");
    expect(ciYaml).toContain(":library:assembleRelease");
    expect(ciYaml).toContain(":library:testDebugUnitTest");
    expect(ciYaml).toContain(":sample:assembleDebug");
  });

  it("generates exactly 12,586 valid Android VectorDrawable XML resources (1,798 families × 7 styles)", async () => {
    const files = (await fs.readdir(DRAWABLE_DIR))
      .filter((f) => f.endsWith(".xml"))
      .sort();

    expect(files.length).toBe(12586);
    expect(ICON_NAMES.length).toBe(1798);
    expect(ICON_NAMES.length * SLATICO_STYLES.length).toBe(12586);

    for (const iconName of ICON_NAMES) {
      for (const style of SLATICO_STYLES) {
        const resName = getAndroidDrawableResourceName(iconName, style);
        const fileName = `${resName}.xml`;
        expect(files).toContain(fileName);

        const xmlContent = await fs.readFile(
          path.join(DRAWABLE_DIR, fileName),
          "utf8"
        );
        const validation = XMLValidator.validate(xmlContent);
        expect(validation, `Invalid XML in ${fileName}`).toBe(true);

        expect(xmlContent).not.toContain("currentColor");
        expect(xmlContent).not.toContain("var(--slatico");

        const parsed = XML_PARSER.parse(xmlContent) as Array<Record<string, unknown>>;
        const vectorNode = parsed.find((n) => "vector" in n);
        expect(vectorNode, `Missing <vector> in ${fileName}`).toBeDefined();

        const vectorAttrs = (vectorNode?.[":@"] ?? {}) as Record<string, string>;
        expect(vectorAttrs["@_xmlns:android"]).toBe(
          "http://schemas.android.com/apk/res/android"
        );
        expect(vectorAttrs["@_android:width"]).toBe("24dp");
        expect(vectorAttrs["@_android:height"]).toBe("24dp");
        expect(vectorAttrs["@_android:viewportWidth"]).toBe("24");
        expect(vectorAttrs["@_android:viewportHeight"]).toBe("24");

        const children = (vectorNode?.vector ?? []) as Array<Record<string, unknown>>;
        const pathNodes = children.filter((c) => "path" in c);
        expect(
          pathNodes.length,
          `Expected at least 1 <path> in ${fileName}`
        ).toBeGreaterThan(0);

        for (const pNode of pathNodes) {
          const pAttrs = (pNode[":@"] ?? {}) as Record<string, string>;
          expect(pAttrs["@_android:pathData"]?.length).toBeGreaterThan(0);
          expect(pAttrs["@_android:fillColor"]).toMatch(/^#[0-9A-F]{8}$/);
        }
      }
    }
  });

  it("preserves Duotone secondary layer alpha and group fill-rule propagation", async () => {
    const bellDuotone = await fs.readFile(
      path.join(DRAWABLE_DIR, "slatico_bell_duotone.xml"),
      "utf8"
    );
    expect(bellDuotone).toContain('android:fillAlpha="0.2"');
    expect(bellDuotone).toContain('android:fillType="evenOdd"');

    const walletDuotone = await fs.readFile(
      path.join(DRAWABLE_DIR, "slatico_wallet_duotone.xml"),
      "utf8"
    );
    expect(walletDuotone).toContain('android:fillAlpha="0.2"');
    expect(walletDuotone).toContain('android:fillType="evenOdd"');
  });

  it("preserves multi-tone semantic colors in every Color style VectorDrawable without flattening", async () => {
    for (const iconName of ICON_NAMES) {
      const resName = getAndroidDrawableResourceName(iconName, "color");
      const xmlContent = await fs.readFile(
        path.join(DRAWABLE_DIR, `${resName}.xml`),
        "utf8"
      );
      expect(xmlContent).not.toContain("currentColor");
      expect(xmlContent).toMatch(/android:fillColor="#[0-9A-F]{8}"/);
      if (iconName === "bell") expect(xmlContent).toContain("#FFFF6040");
    }
  });

  it("generates deterministic Kotlin APIs matching on-disk files with zero demo icons", async () => {
    const discovery = await discoverAndValidateIcons(
      path.join(REPO_ROOT, "icons"),
      REPO_ROOT
    );
    expect(discovery.valid).toBe(true);
    expect(discovery.families.length).toBe(1798);

    const layerMap = (style: "duotone" | "color") =>
      new Map(
        discovery.families.map((fam) => [
          fam.name,
          extractAndroidPathsFromSvg(fam.variants[style].optimizedSvg, fam.name, style).paths
        ])
      );
    const expected = generateKotlinSources(discovery.families, layerMap("duotone"), layerMap("color"));

    expect((await fs.readdir(GENERATED_KOTLIN_DIR)).sort()).toEqual([...expected.keys()].sort());
    for (const [fileName, content] of expected) {
      expect(await fs.readFile(path.join(GENERATED_KOTLIN_DIR, fileName), "utf8"), fileName).toBe(content);
    }
    expect(expected.get("SlaticoDuotoneVectors.kt")).toContain("object SlaticoDuotoneVectors");

    const actualIconNamesKt = expected.get("SlaticoIconName.kt")!;
    const actualDrawablesKt = expected.get("SlaticoDrawables.kt")!;
    for (const demoSlug of ["cube", "sparkles", "sparkles-demo"]) {
      expect(actualIconNamesKt).not.toContain(`"${demoSlug}"`);
      expect(actualDrawablesKt).not.toContain(`slatico_${toSnakeCase(demoSlug)}_`);
    }
  });

  it("splits large catalogs into functions that stay under the JVM method size limit", () => {
    const layer: AndroidVectorPathSpec = {
      pathData: "M0 0h1v1z",
      fillColor: "#FF000000",
      fillAlpha: 1,
      fillType: "nonZero",
      strokeColor: null,
      strokeWidth: null,
      strokeAlpha: 1,
      strokeLineCap: null,
      strokeLineJoin: null,
      isSecondaryLayer: false
    };
    const families = Array.from({ length: DRAWABLE_TABLE_CHUNK_SIZE * 2 + 1 }, (_, i) => ({
      name: `icon-${String(i).padStart(5, "0")}`
    })) as unknown as Parameters<typeof generateKotlinSources>[0];
    const layers = new Map(families.map((fam) => [fam.name, [layer, layer]]));
    const sources = generateKotlinSources(families, layers, layers);

    // No single `when` over every icon remains, and the flat per-variant getters are gone.
    expect(sources.get("SlaticoDrawables.kt")).not.toContain("when (name)");
    expect(sources.get("SlaticoDrawables.kt")).not.toContain("val icon00000Regular");

    const table = sources.get("SlaticoDrawableTableRegular.kt")!;
    expect(table.match(/private fun fill\d{3}/g)).toHaveLength(3);
    expect(table.match(/table\[\d+\] = R\.drawable\./g)).toHaveLength(families.length);
    expect(table).toContain("table[1000] = R.drawable.slatico_icon_01000_regular");

    for (const kind of ["Duotone", "Color"]) {
      const chunks = [...sources].filter(([file]) => new RegExp(`^Slatico${kind}Layers\\d{3}\\.kt$`).test(file));
      const ordinals = chunks.flatMap(([, content]) =>
        [...content.matchAll(/^ {4}(\d+) -> listOf\($/gm)].map((m) => Number(m[1]))
      );
      expect(ordinals).toEqual(families.map((_, i) => i));
      expect(chunks).toHaveLength(Math.ceil(families.length / VECTOR_CHUNK_MAX_ICONS));
    }
    expect(sources.get("SlaticoDuotoneVectors.kt")).toContain("in 0 until 100 -> slaticoDuotoneLayers000(index)");
  });

  it("safely handles Kotlin reserved identifiers and detects unsupported SVG elements", () => {
    expect(toKotlinPropertyName("class")).toBe("classIcon");
    expect(toKotlinPropertyName("object")).toBe("objectIcon");
    expect(toKotlinPropertyName("when")).toBe("whenIcon");
    expect(toKotlinPropertyName("3d-cube")).toBe("icon3dCube");
    expect(toEnumConstantName("3d-cube")).toBe("ICON_3D_CUBE");

    const svgWithFilter =
      '<svg viewBox="0 0 24 24"><filter id="f1"><feGaussianBlur stdDeviation="2"/></filter><path d="M0 0h24v24H0z" fill="#000"/></svg>';
    const res = convertSvgToAndroidVectorDrawableXml(
      svgWithFilter,
      "test-icon",
      "regular"
    );
    expect(res.unsupportedFeatures.length).toBeGreaterThan(0);
    expect(res.unsupportedFeatures.join(" ")).toContain("<filter>");
  });
});
