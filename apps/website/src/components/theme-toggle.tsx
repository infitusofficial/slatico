"use client";

import { useEffect, useState } from "react";
import { SlidingTabs } from "./ui/sliding-tabs";

export type ThemeMode = "light" | "dark" | "system";

const STORAGE_KEY = "slatico-theme";

function resolveEffectiveDark(mode: ThemeMode): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  if (mode === "dark") return true;
  if (mode === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyThemeToDocument(mode: ThemeMode): void {
  if (typeof document === "undefined") {
    return;
  }
  const isDark = resolveEffectiveDark(mode);
  const root = document.documentElement;
  root.classList.toggle("dark", isDark);
  root.style.colorScheme = isDark ? "dark" : "light";
  root.setAttribute("data-theme-preference", mode);
}

export function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>("system");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
      const initial: ThemeMode =
        saved === "light" || saved === "dark" || saved === "system"
          ? saved
          : "system";
      setMode(initial);
      applyThemeToDocument(initial);
    } catch {
      applyThemeToDocument("system");
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = () => {
      try {
        const current =
          (window.localStorage.getItem(STORAGE_KEY) as ThemeMode | null) ??
          "system";
        if (current === "system") {
          applyThemeToDocument("system");
        }
      } catch {
        applyThemeToDocument("system");
      }
    };

    mediaQuery.addEventListener("change", handleMediaChange);
    return () => mediaQuery.removeEventListener("change", handleMediaChange);
  }, []);

  const selectMode = (nextMode: ThemeMode) => {
    setMode(nextMode);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
    applyThemeToDocument(nextMode);
  };

  const options: ReadonlyArray<{
    readonly id: ThemeMode;
    readonly label: string;
    readonly icon: React.ReactNode;
  }> = [
    {
      id: "light",
      label: "Light mode",
      icon: (
        <svg
          className="h-3.5 w-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      )
    },
    {
      id: "dark",
      label: "Dark mode",
      icon: (
        <svg
          className="h-3.5 w-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      )
    },
    {
      id: "system",
      label: "System theme",
      icon: (
        <svg
          className="h-3.5 w-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      )
    }
  ];

  // Phones: one button that cycles Dark -> Light -> System (the icon shows the active mode).
  const CYCLE: readonly ThemeMode[] = ["dark", "light", "system"];
  const cycleMode = () => {
    const next = CYCLE[(CYCLE.indexOf(mode) + 1) % CYCLE.length] ?? "dark";
    selectMode(next);
  };
  const active = options.find((opt) => opt.id === mode) ?? options[2]!;
  const nextLabel = options.find((opt) => opt.id === (CYCLE[(CYCLE.indexOf(mode) + 1) % CYCLE.length] ?? "dark"))?.label;

  return (
    <>
    <button
      type="button"
      onClick={cycleMode}
      aria-label={`Theme: ${active.label}. Switch to ${nextLabel ?? "dark mode"}`}
      title={`${active.label} (tap to change)`}
      className="inline-flex h-11 w-11 items-center justify-center rounded-[20px] squircle border border-border bg-surface text-foreground transition-colors hover:bg-surface-muted md:hidden"
    >
      <span key={mode} className="slatico-theme-icon inline-flex [&>svg]:h-[18px] [&>svg]:w-[18px]">
        {active.icon}
      </span>
    </button>
    <SlidingTabs
      role="group"
      aria-label="Color theme selector"
      activeId={mode}
      indicatorClassName="rounded-[16px] squircle bg-surface"
      className="hidden items-center rounded-[20px] squircle border border-border bg-surface-muted p-0.5 md:inline-flex"
    >
      {options.map((opt) => {
        const active = mode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => selectMode(opt.id)}
            aria-pressed={active}
            data-tab-active={active}
            aria-label={opt.label}
            title={opt.label}
            className={`relative z-10 inline-flex items-center gap-1 rounded-[16px] squircle px-2 py-1 text-xs font-medium transition-colors duration-300 ${
              active
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {opt.icon}
            <span className="hidden lg:inline capitalize">{opt.id}</span>
          </button>
        );
      })}
    </SlidingTabs>
    </>
  );
}
