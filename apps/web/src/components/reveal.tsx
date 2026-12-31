"use client";

import { type ReactNode, useLayoutEffect, useRef, useState } from "react";

/**
 * Fades a block in the first time it enters the viewport, then leaves it
 * visible. The first paint stays visible, so a failed script cannot hide the
 * page. Reduced motion and print stay fully shown.
 */
export function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(true);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const visible = () => {
      const rect = node.getBoundingClientRect();
      return rect.top < window.innerHeight * 0.92 && rect.bottom > 64;
    };
    if (visible()) {
      setShown(true);
      return;
    }
    setShown(false);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      { threshold: 0, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`motion-safe:not-print:[transition:opacity_400ms_ease,transform_640ms_var(--ease-out-soft)] ${
        shown
          ? ""
          : "motion-safe:not-print:transform-[translateY(24px)] motion-safe:not-print:opacity-0"
      }`}
    >
      {children}
    </div>
  );
}
