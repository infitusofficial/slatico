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
 * App-style notifications ("toasts") for the whole site.
 *
 * - Slide in from the right, stack at the bottom-right (full width on phones).
 * - Hover or keyboard focus pauses the timer; leaving resumes it where it stopped.
 * - Swipe left or right (or press ✕) to dismiss.
 * - Each variant has its own colour; add one by extending `VARIANTS`.
 * - A toast with an `id` that is already on screen is updated in place, so repeated copies
 *   refresh one toast instead of piling up.
 */

export type ToastVariant = "copy" | "success" | "error" | "info" | "warning";

export interface ToastOptions {
  /** Reuse an id to update that toast instead of adding another. */
  readonly id?: string;
  readonly variant?: ToastVariant;
  readonly title: string;
  readonly description?: string;
  /** Milliseconds on screen while not hovered; `0` keeps it until dismissed. Default 3500. */
  readonly duration?: number;
}

export interface ToastApi {
  /** Shows a toast and returns its id. */
  readonly toast: (options: ToastOptions) => string;
  readonly dismiss: (id?: string) => void;
}

interface ToastRecord extends ToastOptions {
  readonly id: string;
  /** Bumped when a toast is updated in place, so its timer and progress bar restart. */
  readonly revision: number;
}

const DEFAULT_DURATION_MS = 3500;
const MAX_VISIBLE = 4;
const EXIT_MS = 320;
const SWIPE_DISMISS_PX = 90;
const SWIPE_DISMISS_VELOCITY = 0.45;

interface VariantStyle {
  readonly accent: string;
  readonly role: "status" | "alert";
  readonly glyph: ReactNode;
}

function Glyph({ children }: { readonly children: ReactNode }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const VARIANTS: Readonly<Record<ToastVariant, VariantStyle>> = {
  copy: {
    accent: "var(--primary)",
    role: "status",
    glyph: (
      <Glyph>
        <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
        <path d="M15.5 8.5V6.5A2 2 0 0 0 13.5 4.5H6.5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
      </Glyph>
    )
  },
  success: {
    accent: "#10b981",
    role: "status",
    glyph: (
      <Glyph>
        <path d="m5 12.5 4.5 4.5L19 7.5" />
      </Glyph>
    )
  },
  error: {
    accent: "#f43f5e",
    role: "alert",
    glyph: (
      <Glyph>
        <path d="M17 7 7 17M7 7l10 10" />
      </Glyph>
    )
  },
  info: {
    accent: "#6366f1",
    role: "status",
    glyph: (
      <Glyph>
        <path d="M12 11v5M12 7.5v.01" />
        <circle cx="12" cy="12" r="9" />
      </Glyph>
    )
  },
  warning: {
    accent: "#f59e0b",
    role: "alert",
    glyph: (
      <Glyph>
        <path d="M12 8v5M12 16.5v.01" />
        <path d="M10.3 4.3 2.8 17.5A2 2 0 0 0 4.5 20.5h15a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0Z" />
      </Glyph>
    )
  }
};

const ToastContext = createContext<ToastApi | null>(null);

/** Toast API; throws when no `ToastProvider` is mounted. */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error("useToast must be used inside <ToastProvider>.");
  return api;
}

/** Same API, or `null` outside a provider (so shared components still work in isolation). */
export function useOptionalToast(): ToastApi | null {
  return useContext(ToastContext);
}

let idCounter = 0;

export function ToastProvider({ children }: { readonly children: ReactNode }) {
  const [toasts, setToasts] = useState<readonly ToastRecord[]>([]);
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setHost(document.body);
  }, []);

  const dismiss = useCallback((id?: string) => {
    setToasts((current) => (id === undefined ? [] : current.filter((t) => t.id !== id)));
  }, []);

  const toast = useCallback((options: ToastOptions): string => {
    const id = options.id ?? `toast-${++idCounter}`;
    setToasts((current) => {
      const existing = current.find((t) => t.id === id);
      if (existing) {
        return current.map((t) =>
          t.id === id ? { ...options, id, revision: existing.revision + 1 } : t
        );
      }
      const next = [...current, { ...options, id, revision: 0 }];
      return next.length > MAX_VISIBLE ? next.slice(next.length - MAX_VISIBLE) : next;
    });
    return id;
  }, []);

  const api = useMemo<ToastApi>(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {host &&
        createPortal(
          <div
            role="region"
            aria-label="Notifications"
            className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] flex flex-col items-center gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:inset-x-auto sm:right-0 sm:items-end sm:p-6"
          >
            {toasts.map((record) => (
              <ToastItem key={record.id} record={record} onDismiss={dismiss} />
            ))}
          </div>,
          host
        )}
    </ToastContext.Provider>
  );
}

interface ToastItemProps {
  readonly record: ToastRecord;
  readonly onDismiss: (id: string) => void;
}

function ToastItem({ record, onDismiss }: ToastItemProps) {
  const { id, revision, title, description } = record;
  const variant = VARIANTS[record.variant ?? "info"];
  const duration = record.duration ?? DEFAULT_DURATION_MS;

  const [leaving, setLeaving] = useState<"left" | "right" | null>(null);
  const [paused, setPaused] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);

  // Timer: counts down only while not paused; a revision bump restarts it.
  const remainingRef = useRef(duration);
  const startedAtRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const dismiss = useCallback(
    (direction: "left" | "right") => {
      setLeaving((current) => current ?? direction);
    },
    []
  );

  useEffect(() => {
    remainingRef.current = duration;
  }, [duration, revision]);

  useEffect(() => {
    if (duration === 0 || leaving || paused || dragging) return;
    startedAtRef.current = performance.now();
    timerRef.current = window.setTimeout(() => dismiss("right"), remainingRef.current);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      remainingRef.current = Math.max(
        0,
        remainingRef.current - (performance.now() - startedAtRef.current)
      );
    };
  }, [duration, revision, leaving, paused, dragging, dismiss]);

  // Remove from the list once the exit animation has played.
  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => onDismiss(id), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [leaving, id, onDismiss]);

  // Swipe left/right to dismiss.
  const gesture = useRef({ startX: 0, startT: 0, lastX: 0, lastT: 0, active: false });

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    gesture.current = {
      startX: event.clientX,
      startT: event.timeStamp,
      lastX: event.clientX,
      lastT: event.timeStamp,
      active: true
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g.active) return;
    g.lastX = event.clientX;
    g.lastT = event.timeStamp;
    setDragX(event.clientX - g.startX);
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g.active) return;
    g.active = false;
    const dx = event.clientX - g.startX;
    const velocity = Math.abs(dx) / Math.max(1, event.timeStamp - g.startT);
    setDragging(false);
    if (Math.abs(dx) > SWIPE_DISMISS_PX || (velocity > SWIPE_DISMISS_VELOCITY && Math.abs(dx) > 24)) {
      setDragX(0);
      dismiss(dx < 0 ? "left" : "right");
    } else {
      setDragX(0);
    }
  };

  const exitTransform =
    leaving === "left" ? "translateX(-130%)" : leaving === "right" ? "translateX(130%)" : undefined;
  const style: CSSProperties & Record<string, string | number | undefined> = {
    "--toast-accent": variant.accent,
    transform: exitTransform ?? (dragX !== 0 ? `translateX(${dragX}px)` : undefined),
    opacity: leaving ? 0 : dragX !== 0 ? Math.max(0.3, 1 - Math.abs(dragX) / 260) : undefined,
    transition: dragging
      ? "none"
      : `transform ${EXIT_MS}ms cubic-bezier(0.32, 0.72, 0, 1), opacity ${EXIT_MS}ms ease`,
    touchAction: "pan-y"
  };

  return (
    <div
      role={variant.role}
      aria-atomic="true"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      style={style}
      className="slatico-toast pointer-events-auto relative w-full max-w-[24rem] cursor-grab overflow-hidden rounded-[24px] squircle border border-[color-mix(in_srgb,var(--toast-accent)_28%,var(--border))] bg-background/80 backdrop-blur-md select-none active:cursor-grabbing sm:w-[24rem]"
    >
      <div className="flex items-start gap-3 p-3.5 pr-2.5">
        <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[14px] squircle bg-[color-mix(in_srgb,var(--toast-accent)_16%,transparent)] text-[var(--toast-accent)]">
          {variant.glyph}
        </span>
        <div className="min-w-0 flex-1 py-0.5">
          <p className="text-sm font-semibold text-foreground">{title}</p>
          {description && (
            <p className="mt-0.5 line-clamp-2 text-xs break-words text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => dismiss("right")}
          aria-label="Dismiss notification"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[14px] squircle text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      {duration > 0 && (
        <span
          key={revision}
          aria-hidden
          className="slatico-toast-progress absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[var(--toast-accent)] opacity-60"
          style={{
            animationDuration: `${duration}ms`,
            animationPlayState: paused || dragging ? "paused" : "running"
          }}
        />
      )}
    </div>
  );
}
