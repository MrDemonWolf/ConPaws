"use client";

import { cn } from "@conpaws/ui/lib/utils";
import { Menu, X } from "lucide-react";
import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

type SiteHeaderMenuProps = {
  brand: ReactNode;
  menuLabel: string;
  closeLabel: string;
  children: ReactNode;
};

const iconButton =
  "inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-[8px] rounded-[0.5rem]";

/** The element the current URL fragment points at, if any. */
function fragmentTarget() {
  const fragment = location.hash.slice(1);
  if (!fragment) return null;
  try {
    return document.getElementById(decodeURIComponent(fragment));
  } catch {
    return document.getElementById(fragment);
  }
}

/** The mobile navigation dialog and the shared header's scroll offsets. */
export function SiteHeaderMenu({
  brand,
  menuLabel,
  closeLabel,
  children,
}: SiteHeaderMenuProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const focusAfterClose = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);

  // The header grows to extra rows for long locale labels and enlarged text,
  // so no constant scroll offset can clear it. Publish the measured height as
  // --site-header-height on <html>: index.css turns it into scroll-padding and
  // scripts/overflow.ts waits for it. A fresh navigation to a fragment has
  // already scrolled with the CSS fallback by the time this runs, so re-apply
  // it once; reloads and history navigation keep their restored position.
  useEffect(() => {
    const button = trigger.current;
    const header = button?.closest("header");
    if (!button || !header) return;
    const root = document.documentElement;
    const syncHeader = () => {
      // A font change can switch navigation modes without a window resize.
      if (dialog.current?.open && !button.getClientRects().length) {
        focusAfterClose.current = header.querySelector("a");
        dialog.current.close();
      }
      const height = `${Math.ceil(header.getBoundingClientRect().height)}px`;
      if (root.style.getPropertyValue("--site-header-height") !== height) {
        root.style.setProperty("--site-header-height", height);
      }
    };
    syncHeader();
    const [navigation] = performance.getEntriesByType("navigation");
    if (
      navigation instanceof PerformanceNavigationTiming &&
      navigation.type === "navigate"
    ) {
      fragmentTarget()?.scrollIntoView({ block: "start", behavior: "instant" });
    }
    const observer = new ResizeObserver(syncHeader);
    observer.observe(header);
    observer.observe(button);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--site-header-height");
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const htmlOverflow = document.documentElement.style.overflow;
    const bodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = htmlOverflow;
      document.body.style.overflow = bodyOverflow;
      const target = focusAfterClose.current ?? trigger.current;
      focusAfterClose.current = null;
      target?.focus({ preventScroll: true });
    };
  }, [open]);

  const show = () => {
    if (!dialog.current || dialog.current.open) return;
    dialog.current.showModal();
    setOpen(true);
    closeButton.current?.focus({ preventScroll: true });
  };
  const close = () => dialog.current?.close();
  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    const element = dialog.current;
    if (!element) return;
    if (event.key !== "Tab") return;
    const targets = Array.from(
      element.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
    ).filter((target) => target.getClientRects().length > 0);
    const first = targets[0];
    const last = targets.at(-1);
    if (
      (event.shiftKey && document.activeElement === first) ||
      (!event.shiftKey && document.activeElement === last)
    ) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  };
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    const element = dialog.current;
    if (!element) return;
    if (event.target === element) {
      const bounds = element.getBoundingClientRect();
      if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      ) {
        close();
      }
      return;
    }
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const link = (event.target as Element).closest<HTMLAnchorElement>(
      "a[href]",
    );
    if (!link || link.target === "_blank" || link.hasAttribute("download"))
      return;
    const destination = new URL(link.href);
    if (
      destination.origin === location.origin &&
      destination.pathname === location.pathname &&
      destination.search === location.search &&
      destination.hash
    ) {
      const target = document.getElementById(
        decodeURIComponent(destination.hash.slice(1)),
      );
      if (target) {
        focusAfterClose.current = target;
        if (!target.hasAttribute("tabindex")) {
          target.tabIndex = -1;
          target.addEventListener(
            "blur",
            () => target.removeAttribute("tabindex"),
            {
              once: true,
            },
          );
        }
      }
    }
    close();
  };

  return (
    // The icon is narrower than its touch target, so the negative margins here
    // and on the close button pull it to the page edge.
    <div className="-me-[12px] flex @min-[46em]/site-header:me-0 @min-[64em]/site-header:in-data-links:hidden noscript:hidden">
      <button
        ref={trigger}
        className={cn(
          iconButton,
          "transition-[color,background-color,box-shadow] duration-160 ease-[ease] hover:bg-muted",
          // With room beside it, the button says what it is. Any earlier, and
          // it pushes the bar onto two rows in half of the languages.
          "@min-[46em]/site-header:rounded-full @min-[46em]/site-header:border @min-[46em]/site-header:bg-wash @min-[46em]/site-header:px-[16px] @min-[46em]/site-header:font-medium @min-[46em]/site-header:text-[0.9375rem]",
        )}
        type="button"
        // The same word people see on wider screens, so voice control finds it.
        aria-label={menuLabel}
        aria-haspopup="dialog"
        aria-controls={id}
        aria-expanded={open}
        onClick={show}
      >
        <Menu
          aria-hidden="true"
          className="size-[24px] shrink-0 @min-[46em]/site-header:size-[20px]"
        />
        <span className="hidden @min-[46em]/site-header:inline">
          {menuLabel}
        </span>
      </button>
      <dialog
        ref={dialog}
        id={id}
        className={cn(
          "site-panel fixed inset-y-0 right-0 left-auto h-dvh max-h-none w-[min(26rem,calc(100%-1rem))] max-w-none overflow-hidden border-s bg-background text-foreground open:flex open:flex-col backdrop:bg-[rgb(0_0_0/60%)]",
          // The drawer slides in and back out. Browsers without discrete
          // transitions simply show and hide it.
          "motion-safe:[transition:transform_280ms_var(--ease-out-soft),opacity_200ms_ease,display_280ms_allow-discrete,overlay_280ms_allow-discrete] motion-safe:not-open:transform-[translateX(100%)] motion-safe:open:starting:transform-[translateX(100%)]",
          "motion-safe:backdrop:[transition:transform_280ms_var(--ease-out-soft),opacity_200ms_ease,display_280ms_allow-discrete,overlay_280ms_allow-discrete] motion-safe:not-open:backdrop:opacity-0 motion-safe:open:starting:backdrop:opacity-0",
        )}
        aria-label={menuLabel}
        onClose={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        onClick={handleClick}
      >
        <div className="flex min-h-[76px] shrink-0 flex-wrap items-center justify-between gap-x-[16px] gap-y-[4px] border-b px-(--site-gutter) py-[12px]">
          {brand}
          <button
            ref={closeButton}
            type="button"
            className={cn(iconButton, "-me-[12px] ms-auto")}
            aria-label={closeLabel}
            onClick={close}
          >
            <X aria-hidden="true" className="size-[24px] shrink-0" />
          </button>
        </div>
        {/* This is the scroll container, so its items must keep their size: a
            column flexbox otherwise squeezes the last control to its min-height
            and a two-line label at 200% text spills outside the filled button. */}
        <div className="flex min-h-0 min-w-0 flex-col gap-[24px] overflow-y-auto overscroll-contain px-(--site-gutter) pt-[24px] pb-[max(24px,env(safe-area-inset-bottom))] *:shrink-0">
          {children}
        </div>
      </dialog>
    </div>
  );
}
