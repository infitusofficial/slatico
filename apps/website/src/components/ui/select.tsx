"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

export interface SelectOption<T extends string | number> {
  readonly value: T;
  readonly label: string;
  /** Optional right-aligned hint, e.g. a hex value. */
  readonly hint?: string;
}

export interface SelectProps<T extends string | number> {
  readonly value: T;
  readonly options: ReadonlyArray<SelectOption<T>>;
  readonly onChange: (value: T) => void;
  /** Accessible name (or pass `labelledBy`). */
  readonly ariaLabel?: string;
  readonly labelledBy?: string;
  readonly className?: string;
  readonly mono?: boolean;
}

/**
 * Brand-styled listbox that replaces the native <select>. Keyboard: Enter/Space/ArrowDown open,
 * arrows/Home/End move, Enter selects, Esc closes, typing jumps. The chevron rotates smoothly with
 * the open state, and the menu flips upward when there is not enough room below.
 */
export function Select<T extends string | number>({
  value,
  options,
  onChange,
  ariaLabel,
  labelledBy,
  className = "",
  mono = false
}: SelectProps<T>) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const typeahead = useRef({ text: "", timer: 0 });
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<"down" | "up">("down");
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const [active, setActive] = useState(selectedIndex);
  const selected = options[selectedIndex];

  const close = useCallback((refocus: boolean) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  }, []);

  const openMenu = useCallback(() => {
    setActive(selectedIndex);
    setOpen(true);
  }, [selectedIndex]);

  const choose = useCallback(
    (index: number) => {
      const option = options[index];
      if (option) onChange(option.value);
      close(true);
    },
    [options, onChange, close]
  );

  // Flip upward when the list would run past the bottom of the viewport.
  useLayoutEffect(() => {
    if (!open) return;
    const trigger = buttonRef.current?.getBoundingClientRect();
    const listHeight = listRef.current?.offsetHeight ?? 0;
    if (!trigger) return;
    const below = window.innerHeight - trigger.bottom;
    setPlacement(below < listHeight + 16 && trigger.top > below ? "up" : "down");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const last = options.length - 1;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openMenu();
      }
      return;
    }
    switch (event.key) {
      case "Escape":
        // Keep an enclosing sheet from also treating this Esc as "close the drawer".
        event.preventDefault();
        event.stopPropagation();
        close(true);
        break;
      case "ArrowDown":
        event.preventDefault();
        setActive((i) => Math.min(last, i + 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActive((i) => Math.max(0, i - 1));
        break;
      case "Home":
        event.preventDefault();
        setActive(0);
        break;
      case "End":
        event.preventDefault();
        setActive(last);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(active);
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
        if (event.key.length === 1 && !event.metaKey && !event.ctrlKey) {
          window.clearTimeout(typeahead.current.timer);
          typeahead.current.text += event.key.toLowerCase();
          typeahead.current.timer = window.setTimeout(() => {
            typeahead.current.text = "";
          }, 600);
          const hit = options.findIndex((o) => o.label.toLowerCase().startsWith(typeahead.current.text));
          if (hit >= 0) setActive(hit);
        }
    }
  };

  return (
    <div ref={rootRef} className={`relative inline-block ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={labelledBy ? undefined : ariaLabel}
        aria-labelledby={labelledBy}
        onClick={() => (open ? close(false) : openMenu())}
        onKeyDown={onKeyDown}
        className={`inline-flex min-h-10 w-full items-center justify-between gap-2 rounded-[14px] squircle border bg-surface-muted px-3 text-xs font-medium text-foreground transition-colors lg:min-h-9 ${
          open ? "border-primary" : "border-border hover:border-border-strong"
        } ${mono ? "font-mono" : ""}`}
      >
        <span className="truncate">{selected?.label}</span>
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
          className={`shrink-0 text-muted-foreground transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            open ? "rotate-180 text-primary" : "rotate-0"
          }`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        data-state={open ? "open" : "closed"}
        data-placement={placement}
        onKeyDown={onKeyDown}
        className={`slatico-select-menu absolute z-30 max-h-64 min-w-full overflow-y-auto overscroll-contain rounded-[18px] squircle border border-border bg-background/97 p-1 backdrop-blur-md ${
          placement === "down" ? "top-full mt-1.5" : "bottom-full mb-1.5"
        } ${open ? "" : "pointer-events-none"}`}
      >
        {options.map((option, index) => {
          const isSelected = option.value === value;
          return (
            <li
              key={String(option.value)}
              role="option"
              aria-selected={isSelected}
              data-index={index}
              onPointerEnter={() => setActive(index)}
              onClick={() => choose(index)}
              className={`flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-[12px] squircle px-3 text-xs whitespace-nowrap transition-colors lg:min-h-8 ${
                mono ? "font-mono" : ""
              } ${
                index === active ? "bg-primary-soft text-primary" : "text-foreground"
              } ${isSelected ? "font-semibold" : "font-medium"}`}
            >
              <span>{option.label}</span>
              {isSelected ? (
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
                  <path d="m5 12 5 5 9-10" />
                </svg>
              ) : option.hint ? (
                <span className="text-muted-foreground">{option.hint}</span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
