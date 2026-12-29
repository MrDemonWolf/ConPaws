"use client";

import { cn } from "@conpaws/ui/lib/utils";
import { Contrast, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import type { Messages } from "@/i18n";
import {
  menuPanel,
  menuRow,
  menuRowCurrent,
  menuRowIdle,
  menuTrigger,
} from "@/lib/header-menu";

const choices = ["system", "light", "dark"] as const;

const icons = { system: Contrast, light: Sun, dark: Moon };

export function AppearancePicker({
  labels,
  presentation = "inline",
}: {
  labels: Messages["appearance"];
  presentation?: "inline" | "button";
}) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const menuRef = useRef<HTMLDetailsElement>(null);
  // The server cannot read the saved preference; keep hydration consistent.
  useEffect(() => setMounted(true), []);
  const choice =
    mounted && (theme === "light" || theme === "dark") ? theme : "system";
  const compact = presentation === "button";
  const Icon = icons[choice];
  const title = `${labels.label}: ${labels[choice]}`;

  if (compact) {
    return (
      <details
        ref={menuRef}
        data-theme-menu
        // On a phone the list lines up with the page edge, like the languages:
        // hung from the moon, large text pushes it off the left side. With
        // room, this becomes the anchor and the list hangs from the moon.
        className="not-first:ms-[2px] flex items-center not-first:border-s not-first:ps-[2px] @min-[40em]/site-header:relative noscript:hidden"
      >
        <summary className={menuTrigger} aria-label={title} title={title}>
          <Icon aria-hidden="true" className="size-[20px]" />
          <span className="sr-only">{labels.label}</span>
        </summary>
        {/* biome-ignore lint/a11y/useSemanticElements: a fieldset brings its own box. */}
        <div
          className={cn(
            menuPanel,
            "w-max min-w-[min(11.5rem,calc(100%-2*var(--site-gutter)))] max-w-[calc(100%-2*var(--site-gutter))] bg-popover p-[8px] [box-shadow:0_16px_40px_-20px_rgb(0_0_0/55%)]",
            // Level with the languages.
            "@min-[40em]/site-header:end-[-4px] @min-[40em]/site-header:top-[calc(100%+25px)] @min-[40em]/site-header:min-w-46 @min-[40em]/site-header:max-w-none",
          )}
          role="group"
          aria-label={labels.label}
        >
          {choices.map((value) => (
            <button
              key={value}
              type="button"
              className={cn(
                menuRow,
                "w-full cursor-pointer gap-[12px] text-start",
                choice === value ? menuRowCurrent : menuRowIdle,
              )}
              aria-pressed={choice === value}
              onClick={() => {
                setTheme(value);
                const menu = menuRef.current;
                if (!menu) return;
                menu.open = false;
                // The button's name carries the new choice, so it is read out.
                menu.querySelector("summary")?.focus();
              }}
            >
              {labels[value]}
            </button>
          ))}
        </div>
      </details>
    );
  }

  return (
    <label className="grid min-w-0 gap-2 text-base text-foreground">
      <span className="wrap-anywhere">{labels.label}</span>
      <select
        className="h-[max(2.75rem,1.8em)] w-full min-w-0 max-w-full rounded-lg border border-border bg-background px-3 text-base text-foreground disabled:opacity-60"
        value={choice}
        disabled={!mounted}
        onChange={(event) => setTheme(event.target.value)}
      >
        {choices.map((value) => (
          <option key={value} value={value}>
            {labels[value]}
          </option>
        ))}
      </select>
    </label>
  );
}
