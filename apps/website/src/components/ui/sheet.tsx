"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode
} from "react";
import { createPortal } from "react-dom";

/**
 * App-style modal surface used by the mobile menu and the icon inspector.
 *
 * - Slides up from the bottom (slowly, with an iOS-like ease) and slides back down when closed.
 * - Drag the grab bar or the header downward to dismiss it by hand; a quick flick also closes.
 *   Tapping the grab bar, the dimmed backdrop, the close button, or pressing Esc closes it too.
 * - `desktop="right"` turns it into a side drawer from the `sm` breakpoint up (it still slides in
 *   and out smoothly); `desktop="bottom"` keeps the bottom sheet at every width.
 * - `onClose` runs after the exit animation, so the parent can unmount it right away.
 */

const OPEN_MS = 560;
const CLOSE_MS = 420;
const DISMISS_DISTANCE_PX = 110;
const DISMISS_VELOCITY = 0.6;
const DRAG_START_PX = 6;
const SM_QUERY = "(min-width: 640px)";

interface SheetContextValue {
  readonly requestClose: () => void;
  /** Spread onto the header (or any non-interactive strip) so dragging it moves the sheet. */
  readonly dragProps: {
    readonly onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
    readonly onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void;
    readonly onPointerUp: (event: ReactPointerEvent<HTMLElement>) => void;
    readonly onPointerCancel: (event: ReactPointerEvent<HTMLElement>) => void;
    readonly style: CSSProperties;
  };
}

const SheetContext = createContext<SheetContextValue | null>(null);

/** Close request + drag handlers of the surrounding `Sheet`. */
export function useSheet(): SheetContextValue {
  const value = useContext(SheetContext);
  if (!value) throw new Error("useSheet must be used inside <Sheet>.");
  return value;
}

export interface SheetProps {
  readonly onClose: () => void;
  readonly children: ReactNode;
  readonly desktop?: "right" | "bottom";
  readonly ariaLabel?: string;
  readonly ariaLabelledBy?: string;
  /** Extra classes for the panel (width caps, padding). */
  readonly className?: string;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Sheet({
  onClose,
  children,
  desktop = "bottom",
  ariaLabel,
  ariaLabelledBy,
  className = ""
}: SheetProps) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    setHost(document.body);
  }, []);

  // Enter: mount translated off-screen, then transition in on the next frames.
  useEffect(() => {
    if (!host) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setShown(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [host]);

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setDragging(false);
    setShown(false);
    window.setTimeout(() => onCloseRef.current(), CLOSE_MS);
  }, []);

  // Page scroll lock (scrollbar width reserved so the layout does not shift), Esc, focus handling.
  useEffect(() => {
    if (!host) return;
    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    const panel = panelRef.current;
    const autofocus = panel?.querySelector<HTMLElement>("[data-sheet-autofocus]");
    (autofocus ?? panel)?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        requestClose();
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => el.offsetParent !== null
      );
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
    };
  }, [host, requestClose]);

  // ---- Drag to dismiss (bottom-sheet presentation only) ----
  const gesture = useRef({
    active: false,
    moved: false,
    startY: 0,
    startT: 0,
    pointerId: -1,
    height: 1
  });

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
    const isBottomPresentation = desktop === "bottom" || !window.matchMedia(SM_QUERY).matches;
    if (closingRef.current || !isBottomPresentation) return;
    if ((event.target as HTMLElement).closest("button, a, input, select, textarea, label")) return;
    gesture.current = {
      active: true,
      moved: false,
      startY: event.clientY,
      startT: event.timeStamp,
      pointerId: event.pointerId,
      height: panelRef.current?.offsetHeight ?? 1
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    },
    [desktop]
  );

  const onPointerMove = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    const g = gesture.current;
    if (!g.active) return;
    const dy = event.clientY - g.startY;
    if (!g.moved && Math.abs(dy) < DRAG_START_PX) return;
    g.moved = true;
    setDragging(true);
    setDragY(Math.max(0, dy));
  }, []);

  const finishDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>, cancelled: boolean) => {
      const g = gesture.current;
      if (!g.active) return;
      g.active = false;
      if (event.currentTarget.hasPointerCapture(g.pointerId)) {
        event.currentTarget.releasePointerCapture(g.pointerId);
      }
      if (!g.moved) {
        // A plain tap on the grab bar / header strip dismisses downward.
        if (!cancelled && (event.currentTarget as HTMLElement).dataset.sheetTapClose !== undefined) {
          requestClose();
        }
        return;
      }
      const dy = Math.max(0, event.clientY - g.startY);
      const velocity = dy / Math.max(1, event.timeStamp - g.startT);
      setDragging(false);
      if (!cancelled && (dy > DISMISS_DISTANCE_PX || (velocity > DISMISS_VELOCITY && dy > 30))) {
        requestClose();
      } else {
        setDragY(0);
      }
    },
    [requestClose]
  );

  const context = useMemo<SheetContextValue>(
    () => ({
      requestClose,
      dragProps: {
        onPointerDown,
        onPointerMove,
        onPointerUp: (event) => finishDrag(event, false),
        onPointerCancel: (event) => finishDrag(event, true),
        style: { touchAction: "none" }
      }
    }),
    [requestClose, onPointerDown, onPointerMove, finishDrag]
  );

  if (!host) return null;

  const backdropOpacity = shown ? Math.max(0, 1 - dragY / Math.max(1, gesture.current.height)) : 0;
  const panelStyle = {
    "--sheet-drag": `${dragY}px`,
    "--sheet-open-ms": `${OPEN_MS}ms`,
    "--sheet-close-ms": `${CLOSE_MS}ms`
  } as CSSProperties;

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center ${
        desktop === "right" ? "sm:items-stretch sm:justify-end" : ""
      }`}
    >
      <div
        aria-hidden
        onClick={requestClose}
        className="slatico-sheet-backdrop absolute inset-0 bg-black/45 backdrop-blur-[3px]"
        data-state={shown ? "open" : "closed"}
        data-dragging={dragging ? "true" : "false"}
        style={{ opacity: dragging ? backdropOpacity : undefined }}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        tabIndex={-1}
        data-state={shown ? "open" : "closed"}
        data-dragging={dragging ? "true" : "false"}
        data-desktop={desktop}
        style={panelStyle}
        className={`slatico-sheet relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[32px] squircle border border-b-0 border-border bg-surface outline-none ${
          desktop === "right"
            ? "sm:max-h-none sm:max-w-2xl sm:rounded-t-none sm:rounded-l-[32px] sm:border-r-0 sm:border-b lg:max-w-3xl"
            : "sm:max-w-xl"
        } ${className}`}
      >
        <SheetContext.Provider value={context}>
          {/* Grab bar: drag it down, or tap it, to dismiss. Hidden when shown as a side drawer. */}
          <div
            {...context.dragProps}
            data-sheet-tap-close=""
            aria-hidden
            className={`flex shrink-0 cursor-grab items-center justify-center pt-3 pb-1 active:cursor-grabbing ${
              desktop === "right" ? "sm:hidden" : ""
            }`}
            style={context.dragProps.style}
          >
            <span className="h-1.5 w-11 rounded-full bg-border-strong" />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
            {children}
          </div>
        </SheetContext.Provider>
      </div>
    </div>,
    host
  );
}
