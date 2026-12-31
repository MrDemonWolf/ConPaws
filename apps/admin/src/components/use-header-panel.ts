"use client";

import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent, useRef } from "react";

/**
 * The box a header control opens. It scrolls inside the space between the two
 * bars. On short screens the page scrolls it with the header instead: at large
 * font sizes, reserving both bars can leave no room for a single control.
 * scripts/worker-journey.ts finds panels by the unstyled admin-header-panel.
 */
export const headerPanelClassName =
  "admin-header-panel absolute z-30 mt-2 max-h-[calc(100dvh-var(--admin-header-height)-var(--admin-nav-space)-8px)] max-w-[calc(100vw-32px-env(safe-area-inset-left)-env(safe-area-inset-right))] overflow-y-auto overscroll-contain short:max-h-none short:overflow-visible";

/** Close on navigation or leaving the panel. Only Escape takes focus back. */
export function useHeaderPanel<T extends HTMLElement>(
  close: (panel: T, restoreFocus: boolean) => void,
) {
  const panel = useRef<T>(null);
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const dismiss = useEffectEvent(
    (event?: KeyboardEvent | PointerEvent | FocusEvent) => {
      const root = panel.current;
      if (!root) return;
      if (event instanceof KeyboardEvent) {
        if (event.key === "Escape") close(root, true);
      } else if (!event || !root.contains(event.target as Node)) {
        close(root, false);
      }
    },
  );

  useEffect(() => {
    if (pathname === previousPath.current) return;
    previousPath.current = pathname;
    dismiss();
  }, [pathname]);

  useEffect(() => {
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);
  return panel;
}
