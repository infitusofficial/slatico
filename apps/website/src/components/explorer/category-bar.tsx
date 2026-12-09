"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { IconCategoryDefinition, IconCategoryId } from "../../data/icon-taxonomy";
import { useSlidingIndicator } from "../ui/use-sliding-indicator";

export interface CategoryBarProps {
  readonly categories: readonly IconCategoryDefinition[];
  readonly value: IconCategoryId;
  readonly onChange: (id: IconCategoryId) => void;
}

function Chevron({ direction }: { readonly direction: "left" | "right" }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction === "left" ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7"} />
    </svg>
  );
}

/**
 * Single-row, horizontally scrolling category filter: swipeable on touch screens, with edge fades
 * and scroll buttons on wider screens. The selected category is kept in view.
 */
export function CategoryBar({ categories, value, onChange }: CategoryBarProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const indicator = useSlidingIndicator(scrollerRef, value);
  const [edges, setEdges] = useState({ start: false, end: false });

  const updateEdges = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const start = el.scrollLeft > 2;
    const end = el.scrollLeft < el.scrollWidth - el.clientWidth - 2;
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateEdges();
    el.addEventListener("scroll", updateEdges, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updateEdges);
    observer?.observe(el);
    return () => {
      el.removeEventListener("scroll", updateEdges);
      observer?.disconnect();
    };
  }, [updateEdges]);

  // Keep the selected pill visible (centered) without moving the page.
  const firstRenderRef = useRef(true);
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const active = el.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!active) return;
    const left = active.offsetLeft - (el.clientWidth - active.offsetWidth) / 2;
    el.scrollTo({
      left: Math.max(0, left),
      behavior: firstRenderRef.current ? "auto" : "smooth"
    });
    firstRenderRef.current = false;
  }, [value]);

  const scrollByPage = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.7, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={scrollerRef}
        role="group"
        aria-label="Filter icons by category"
        className="scrollbar-none relative flex items-center gap-1.5 overflow-x-auto overscroll-x-contain scroll-smooth px-0.5 py-0.5"
      >
        {indicator && (
          <span
            aria-hidden
            className="slatico-tab-indicator pointer-events-none absolute rounded-[20px] squircle border border-primary bg-primary-soft"
            style={indicator}
          />
        )}
        {categories.map((cat) => {
          const active = value === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onChange(cat.id)}
              aria-pressed={active}
              data-tab-active={active}
              className={`relative z-10 inline-flex min-h-10 shrink-0 items-center rounded-[20px] squircle border px-3.5 text-xs font-medium whitespace-nowrap transition-colors duration-300 lg:min-h-8 lg:px-3 ${
                active
                  ? "border-transparent bg-transparent font-semibold text-primary"
                  : "border-border bg-surface-subtle text-muted-foreground hover:border-border-strong hover:text-foreground"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      <div
        aria-hidden
        className={`pointer-events-none absolute inset-y-0 left-0 w-10 bg-linear-to-r from-surface to-transparent transition-opacity ${
          edges.start ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-surface to-transparent transition-opacity ${
          edges.end ? "opacity-100" : "opacity-0"
        }`}
      />
      {edges.start && (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Scroll categories left"
          onClick={() => scrollByPage(-1)}
          className="absolute top-1/2 left-0 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-foreground hover:border-border-strong md:inline-flex"
        >
          <Chevron direction="left" />
        </button>
      )}
      {edges.end && (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Scroll categories right"
          onClick={() => scrollByPage(1)}
          className="absolute top-1/2 right-0 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-foreground hover:border-border-strong md:inline-flex"
        >
          <Chevron direction="right" />
        </button>
      )}
    </div>
  );
}
