import Link from "next/link";
import { SITE_CONFIG } from "../config/site";
import { BrandLogo } from "./brand-logo";
import { CopyrightYears } from "./copyright-years";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface-subtle pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link
              href="/"
              aria-label={`${SITE_CONFIG.brandName} Home`}
              className="inline-flex items-center"
            >
              <BrandLogo className="h-7 w-auto" />
            </Link>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              {SITE_CONFIG.description}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="rounded-[12px] squircle border border-border bg-surface px-2.5 py-1.5 font-mono font-semibold text-foreground">
                {SITE_CONFIG.license} License
              </span>
              <span className="rounded-[12px] squircle border border-border bg-surface px-2.5 py-1.5 font-mono">
                {SITE_CONFIG.metrics.totalFamiliesLabel} Families · {SITE_CONFIG.metrics.totalVariantsLabel} Variants
              </span>
              <span className="rounded-[12px] squircle border border-border bg-surface px-2.5 py-1.5 font-mono">
                {SITE_CONFIG.metrics.masterGridLabel} Master Grid
              </span>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h2 className="text-sm font-semibold tracking-wide text-foreground uppercase">
                Explore
              </h2>
              <ul className="mt-4 space-y-3 text-base">
                <li>
                  <Link
                    href="/icons"
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    Icon Explorer
                  </Link>
                </li>
                <li>
                  <Link
                    href="/docs"
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    Documentation
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    About Slatico
                  </Link>
                </li>
                <li>
                  <Link
                    href="/license"
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    MIT License
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    Contact &amp; Issues
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold tracking-wide text-foreground uppercase">
                Platform SDKs
              </h2>
              <ul className="mt-4 space-y-3 text-base">
                {SITE_CONFIG.docsGuides.map((guide) => (
                  <li key={guide.slug}>
                    <Link
                      href={guide.href}
                      className="text-muted-foreground transition-colors hover:text-primary"
                    >
                      {guide.shortTitle}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h2 className="text-sm font-semibold tracking-wide text-foreground uppercase">
                Open Source
              </h2>
              <ul className="mt-4 space-y-3 text-base">
                <li>
                  <a
                    href={SITE_CONFIG.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    GitHub Monorepo
                  </a>
                </li>
                <li>
                  <a
                    href={SITE_CONFIG.links.githubIssues}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    Request an Icon
                  </a>
                </li>
                <li>
                  <a
                    href={SITE_CONFIG.links.licenseBlob}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    Source License
                  </a>
                </li>
                <li>
                  <a
                    href="/sitemap.xml"
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    Sitemap XML
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center">
          <p className="leading-relaxed">
            © <CopyrightYears startYear={SITE_CONFIG.launchYear} /> {SITE_CONFIG.publisher.name}.{" "}
            {SITE_CONFIG.brandName} is open-source software released under the{" "}
            <Link href="/license" className="font-medium text-foreground hover:text-primary">
              {SITE_CONFIG.license} License
            </Link>
            .
          </p>
          <p className="leading-relaxed sm:text-right">
            v{SITE_CONFIG.version} · Available on{" "}
            {SITE_CONFIG.registries.map((registry) => registry.label).join(" · ")}
          </p>
        </div>
      </div>
    </footer>
  );
}
