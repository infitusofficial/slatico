"use client";

import { createElement, useRef, type HTMLAttributes, type ReactNode, type RefObject } from "react";
import { useSlidingIndicator } from "./use-sliding-indicator";

export interface SlidingTabsProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Any value that changes whenever the active tab changes. */
  readonly activeId: string;
  /** Classes for the sliding pill (colour, radius, border). */
  readonly indicatorClassName: string;
  readonly as?: "div" | "nav";
  readonly children: ReactNode;
}

/**
 * The site's one segmented-control pattern: a pill that slides to the tab marked
 * `data-tab-active="true"`. Tabs must be `relative z-10` with a transparent active background.
 */
export function SlidingTabs({
  activeId,
  indicatorClassName,
  as = "div",
  className = "",
  children,
  ...rest
}: SlidingTabsProps) {
  const ref = useRef<HTMLElement | null>(null);
  const indicator = useSlidingIndicator(ref as RefObject<HTMLElement | null>, activeId);
  return createElement(
    as,
    { ...rest, ref, className: `relative ${className}` },
    indicator ? (
      <span
        aria-hidden
        className={`slatico-tab-indicator pointer-events-none absolute ${indicatorClassName}`}
        style={indicator}
      />
    ) : null,
    children
  );
}
