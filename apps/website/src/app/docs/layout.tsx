"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SITE_CONFIG } from "../../config/site";
import { SlidingTabs } from "../../components/ui/sliding-tabs";
import { useSlidingIndicator } from "../../components/ui/use-sliding-indicator";

const CORE_CONCEPT_LINKS = [
  { label: "Installation", href: "/docs#installation" },
  { label: "Seven Icon Styles", href: "/docs#seven-styles" },
  { label: "Customization & Colors", href: "/docs#customization" },
  { label: "Accessibility", href: "/docs#accessibility" },
  { label: "Import Optimization & Tree Shaking", href: "/docs#tree-shaking" },
  { label: "Troubleshooting", href: "/docs#troubleshooting" },
  { label: "License (MIT)", href: "/license" }
] as const;

const SECTION_IDS = CORE_CONCEPT_LINKS.filter((item) => item.href.startsWith("/docs#")).map((item) =>
  item.href.slice("/docs#".length)
);

/** Scroll-spy: the section whose heading most recently passed the sticky header. */
function useActiveDocsSection(enabled: boolean): string | null {
  const [active, setActive] = useState<string | null>(null);
  const frame = useRef(0);

  useEffect(() => {
    if (!enabled) {
      setActive(null);
      return;
    }
    const compute = () => {
      frame.current = 0;
      const line = 140; // just below the sticky header
      let current: string | null = null;
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      // At the very bottom, the last section wins even if it is too short to reach the line.
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) {
        const lastVisible = [...SECTION_IDS].reverse().find((id) => {
          const el = document.getElementById(id);
          return el && el.getBoundingClientRect().top < window.innerHeight;
        });
        current = lastVisible ?? current;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame.current) frame.current = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [enabled]);

  return active;
}

export default function DocsLayout({
  children
}: {
  readonly children: React.ReactNode;
}) {
  const pathname = usePathname() || "/docs";
  const activeSection = useActiveDocsSection(pathname === "/docs");
  const sidebarRef = useRef<HTMLElement | null>(null);
  const sidebarIndicator = useSlidingIndicator(sidebarRef, `${pathname}|${activeSection ?? ""}`);

  // Keep the highlighted link visible inside the sidebar's own scroll area.
  useEffect(() => {
    if (!activeSection) return;
    const link = sidebarRef.current?.querySelector<HTMLElement>('[aria-current="location"]');
    const nav = sidebarRef.current;
    if (!link || !nav) return;
    const top = link.offsetTop - nav.offsetTop;
    if (top < nav.scrollTop || top + link.offsetHeight > nav.scrollTop + nav.clientHeight) {
      nav.scrollTo({ top: Math.max(0, top - 48), behavior: "smooth" });
    }
  }, [activeSection]);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Release Status Banner */}
      <div className="mb-8 rounded-[24px] squircle border border-primary-border bg-primary-soft px-4 py-3 text-xs leading-relaxed text-foreground">
        <strong className="font-semibold text-primary">
          {SITE_CONFIG.releaseStatus.badgeLabel}:
        </strong>{" "}
        {SITE_CONFIG.releaseStatus.notice} Registries:{" "}
        {SITE_CONFIG.registries.map((registry, index) => (
          <span key={registry.href}>
            <a
              href={registry.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary"
            >
              {registry.label}
            </a>
            {index < SITE_CONFIG.registries.length - 1 ? " · " : ". "}
          </span>
        ))}
        Report bugs on{" "}
        <a
          href={SITE_CONFIG.links.githubIssues}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-primary"
        >
          GitHub Issues
        </a>
        .
      </div>

      {/* Mobile-Friendly Quick Navigation (<lg) */}
      <nav
        aria-label="Mobile documentation navigation"
        className="mb-6 rounded-[24px] squircle border border-border bg-surface p-3.5 lg:hidden"
      >
        <div className="mb-2 text-xs font-semibold text-muted-foreground uppercase">
          Documentation Guides
        </div>
        <SlidingTabs
          activeId={pathname}
          indicatorClassName="rounded-[14px] squircle bg-primary"
          className="flex flex-wrap gap-1.5"
        >
          <Link
            href="/docs"
            aria-current={pathname === "/docs" ? "page" : undefined}
            data-tab-active={pathname === "/docs"}
            className={`relative z-10 rounded-[14px] squircle border px-3 py-1.5 text-xs font-medium transition-colors duration-300 ${
              pathname === "/docs"
                ? "border-transparent text-primary-foreground font-semibold"
                : "border-border bg-surface-subtle text-foreground hover:border-primary"
            }`}
          >
            Overview
          </Link>
          {SITE_CONFIG.docsGuides.map((guide) => {
            const active = pathname === guide.href;
            return (
              <Link
                key={guide.slug}
                href={guide.href}
                aria-current={active ? "page" : undefined}
                data-tab-active={active}
                className={`relative z-10 rounded-[14px] squircle border px-3 py-1.5 text-xs font-medium transition-colors duration-300 ${
                  active
                    ? "border-transparent text-primary-foreground font-semibold"
                    : "border-border bg-surface-subtle text-foreground hover:border-primary"
                }`}
              >
                {guide.shortTitle}
              </Link>
            );
          })}
        </SlidingTabs>
        <div className="mt-3 border-t border-border pt-2.5">
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {CORE_CONCEPT_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-primary"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar Navigation */}
        <aside className="hidden min-w-0 lg:col-span-3 lg:block">
          <nav
            ref={sidebarRef}
            aria-label="Documentation guides"
            className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-[28px] squircle border border-border bg-surface p-4"
          >
            {sidebarIndicator && (
              <span
                aria-hidden
                className="slatico-tab-indicator pointer-events-none absolute rounded-[18px] squircle bg-primary-soft"
                style={sidebarIndicator}
              />
            )}
            <div className="mb-2 px-2 text-xs font-semibold text-muted-foreground uppercase">
              Getting Started
            </div>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  href="/docs"
                  aria-current={pathname === "/docs" && !activeSection ? "page" : undefined}
                  data-tab-active={pathname === "/docs" && !activeSection}
                  className={`relative z-10 block rounded-[18px] squircle px-3 py-2 font-medium transition-colors duration-300 ${
                    pathname === "/docs" && !activeSection
                      ? "text-primary font-semibold"
                      : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                  }`}
                >
                  Overview &amp; Architecture
                </Link>
              </li>
              {CORE_CONCEPT_LINKS.map((item) => {
                const current = activeSection !== null && item.href === `/docs#${activeSection}`;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={current ? "location" : undefined}
                      data-tab-active={current}
                      className={`relative z-10 block rounded-[18px] squircle px-3 py-1.5 text-xs transition-colors duration-300 ${
                        current
                          ? "font-semibold text-primary"
                          : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 mb-2 px-2 text-xs font-semibold text-muted-foreground uppercase">
              Platform SDK Guides
            </div>
            <ul className="space-y-1 text-sm">
              {SITE_CONFIG.docsGuides.map((guide) => {
                const active = pathname === guide.href;
                return (
                  <li key={guide.slug}>
                    <Link
                      href={guide.href}
                      aria-current={active ? "page" : undefined}
                      data-tab-active={active}
                      className={`relative z-10 block rounded-[18px] squircle px-3 py-2 font-medium transition-colors duration-300 ${
                        active
                          ? "text-primary font-semibold"
                          : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                      }`}
                    >
                      <span className="block">{guide.shortTitle}</span>
                      <span
                        className={`block truncate font-mono text-xs ${
                          active
                            ? "text-primary/80"
                            : "text-muted-foreground"
                        }`}
                      >
                        {guide.packageName}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* Main Documentation Article */}
        <div className="min-w-0 lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
