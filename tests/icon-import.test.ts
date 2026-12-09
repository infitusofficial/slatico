import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SLATICO_STYLES } from "../packages/core/src/index.js";
import { applyImportFixes, importIcons } from "../scripts/import-icons.js";

const svg = (body: string, rootAttributes = "") =>
  `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"${rootAttributes}>${body}</svg>`;

describe("icon importer", () => {
  it("converts circles to equivalent paths and keeps their paint attributes", () => {
    const result = applyImportFixes(svg('<circle cx="12" cy="5" r="1.5" fill="black"/>'), "dots", "regular");
    expect(result.fixes).toEqual(["circle-to-path"]);
    expect(result.svg).toContain('<path d="M10.5 5a1.5 1.5 0 1 1 3 0a1.5 1.5 0 1 1 -3 0Z" fill="black"/>');
  });

  it("inlines <use> references to paths in <defs>", () => {
    const result = applyImportFixes(
      svg(
        '<use xlink:href="#a" fill="black"/><defs><path id="a" d="M1 1h2v2z"/></defs>',
        ' xmlns:xlink="http://www.w3.org/1999/xlink"'
      ),
      "sync",
      "regular"
    );
    expect(result.fixes).toEqual(["inlined-use"]);
    expect(result.svg).toBe(svg('<path d="M1 1h2v2z" fill="black"/>'));
  });

  it("leaves <use> it cannot reproduce exactly for validation to reject", () => {
    const input = svg('<use href="#a" x="4"/><defs><path id="a" d="M1 1h2v2z"/></defs>');
    expect(applyImportFixes(input, "offset", "regular").svg).toBe(input);
  });

  it("normalizes duotone opacity to 0.2 except for the exempt brand logos", () => {
    const input = svg('<path d="M1 1h2v2z" opacity="0.1" fill="black"/><path d="M4 4h2v2z" fill-opacity="0.5"/>');
    const fixed = applyImportFixes(input, "balloon", "duotone").svg;
    expect(fixed).toContain('opacity="0.2"');
    expect(fixed).toContain('fill-opacity="0.2"');

    for (const name of ["infitusicon-logo", "infituswordmark-logo", "slatico-logo"]) {
      expect(applyImportFixes(input, name, "duotone").svg).toBe(input);
    }
    expect(applyImportFixes(input, "balloon", "color").svg).toBe(input);
  });

  it("writes nothing if any file fails, and never modifies the source", async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), "slatico-import-"));
    const source = path.join(root, "source");
    const dest = path.join(root, "dest");
    try {
      for (const style of SLATICO_STYLES) {
        await fs.mkdir(path.join(source, style), { recursive: true });
        await fs.writeFile(
          path.join(source, style, "dot.svg"),
          svg('<circle cx="12" cy="12" r="2" fill="black"/>')
        );
      }
      const stroked = path.join(source, "thin", "dot.svg");
      await fs.writeFile(stroked, svg('<path d="M4 12h16" stroke="black"/>'));

      const failed = await importIcons({ sourceDir: source, destDir: dest });
      expect(failed.written).toBe(false);
      expect(failed.errors.join("\n")).toContain("Un-outlined stroke");
      await expect(fs.stat(dest)).rejects.toThrow();

      await fs.writeFile(stroked, svg('<path d="M4 11h16v2H4z" fill="black"/>'));
      const passed = await importIcons({ sourceDir: source, destDir: dest });
      expect(passed.errors).toEqual([]);
      expect(passed.fixCounts).toEqual({ "circle-to-path": 6 });
      expect(await fs.readFile(path.join(dest, "bold", "dot.svg"), "utf8")).toContain("<path");
      expect(await fs.readFile(path.join(source, "bold", "dot.svg"), "utf8")).toContain("<circle");
      await expect(importIcons({ sourceDir: source, destDir: dest })).rejects.toThrow("--replace");
    } finally {
      await fs.rm(root, { recursive: true, force: true });
    }
  });
});
