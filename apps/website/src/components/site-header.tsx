"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SITE_CONFIG } from "../config/site";
import { BrandLogo } from "./brand-logo";
import { ThemeToggle } from "./theme-toggle";
import { SlidingTabs } from "./ui/sliding-tabs";
import { Sheet, useSheet } from "./ui/sheet";

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const isActiveRoute = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo referencing centralized SITE_CONFIG.assets.logo & logoDark */}
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            aria-label={`${SITE_CONFIG.brandName} Home`}
            className="inline-flex shrink-0 items-center gap-2.5 rounded-lg py-1 focus-visible:outline-2"
          >
            <BrandLogo className="h-7 w-auto" />
          </Link>
          <span className="hidden rounded-full border border-primary-border bg-primary-soft px-2.5 py-0.5 font-mono text-xs font-semibold text-primary xl:inline-flex">
            v{SITE_CONFIG.version}
          </span>
        </div>

        {/* Desktop Primary Navigation */}
        <SlidingTabs
          as="nav"
          aria-label="Primary navigation"
          activeId={SITE_CONFIG.mainNav.find((item) => isActiveRoute(item.href))?.href ?? ""}
          indicatorClassName="rounded-[20px] squircle bg-primary-soft"
          className="hidden items-center gap-0.5 md:flex lg:gap-1"
        >
          {SITE_CONFIG.mainNav.map((item) => {
            const active = isActiveRoute(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                data-tab-active={active}
                className={`relative z-10 rounded-[20px] squircle px-2.5 py-1.5 text-xs font-medium transition-colors duration-300 lg:px-3 lg:text-sm ${
                  active
                    ? "text-primary font-semibold"
                    : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </SlidingTabs>

        {/* Actions: Theme Toggle, GitHub, Mobile Menu Button */}
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />

          <a
            href={SITE_CONFIG.links.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub — Slatico Repository"
            className="hidden items-center gap-1.5 rounded-[20px] squircle border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-muted sm:inline-flex"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
            </svg>
            <span>GitHub</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-primary-nav"
            aria-label={
              mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            className="inline-flex h-11 w-11 items-center justify-center rounded-[20px] squircle border border-border bg-surface text-foreground md:hidden"
          >
            {mobileMenuOpen ? (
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
            ) : (
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation: bottom sheet (slides up, drag down or tap outside to close) */}
      {mobileMenuOpen && (
        <Sheet
          desktop="bottom"
          ariaLabel="Navigation menu"
          onClose={() => setMobileMenuOpen(false)}
        >
          <MobileMenu isActiveRoute={isActiveRoute} />
        </Sheet>
      )}
    </header>
  );
}

function MobileMenu({ isActiveRoute }: { readonly isActiveRoute: (href: string) => boolean }) {
  const { requestClose, dragProps } = useSheet();
  return (
    <nav id="mobile-primary-nav" aria-label="Mobile navigation" className="px-4 pb-6">
      <div {...dragProps} className="flex items-center justify-between gap-3 pb-3">
        <span className="text-base font-bold text-foreground">Menu</span>
        <button
          type="button"
          data-sheet-autofocus
          onClick={requestClose}
          aria-label="Close navigation menu"
          className="inline-flex h-11 w-11 items-center justify-center rounded-[20px] squircle border border-border bg-surface text-foreground"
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
      </div>
      <div className="flex flex-col gap-1">
        {SITE_CONFIG.mainNav.map((item) => {
          const active = isActiveRoute(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-12 items-center rounded-[20px] squircle px-4 text-base font-medium ${
                active
                  ? "bg-primary-soft font-semibold text-primary"
                  : "text-foreground hover:bg-surface-muted"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
        <a
          href={SITE_CONFIG.links.github}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex min-h-12 items-center justify-center gap-2 rounded-[20px] squircle border border-border bg-surface-muted px-4 text-base font-semibold text-foreground"
        >
          <span>View on GitHub</span>
        </a>
      </div>
    </nav>
  );
}
