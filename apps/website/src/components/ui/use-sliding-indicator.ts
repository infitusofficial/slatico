"use client";

import { useCallback, useEffect, useLayoutEffect, useState, type CSSProperties, type RefObject } from "react";

/**
 * Measures the active tab (the child marked `data-tab-active="true"`) inside a positioned
 * container and returns inline styles for an absolutely positioned "pill" that slides between
 * tabs. The container must be `position: relative`; the pill is only rendered after the first
 * measurement, so there is no slide-in from the corner on first paint.
 */
export function useSlidingIndicator(
  containerRef: RefObject<HTMLElement | null>,
  activeId: string
): CSSProperties | null {
  const [style, setStyle] = useState<CSSProperties | null>(null);

  const measure = useCallback(() => {
    const container = containerRef.current;
    const active = container?.querySelector<HTMLElement>('[data-tab-active="true"]');
    if (!container || !active) {
      setStyle(null);
      return;
    }
    const next = {
      left: active.offsetLeft,
      top: active.offsetTop,
      width: active.offsetWidth,
      height: active.offsetHeight
    };
    setStyle((prev) =>
      prev && prev.left === next.left && prev.top === next.top && prev.width === next.width && prev.height === next.height
        ? prev
        : next
    );
  }, [containerRef]);

  useLayoutEffect(() => {
    measure();
  }, [activeId, measure]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    for (const child of Array.from(container.children)) observer.observe(child);
    return () => observer.disconnect();
  }, [containerRef, measure]);

  return style;
}
