import { cn } from "@conpaws/ui/lib/utils";
import { Globe } from "lucide-react";
import type { CSSProperties } from "react";
import { LOCALES, type Locale } from "@/i18n/config";
import { localeHref, publishedLocales } from "@/i18n/routing";
import {
  menuPanel,
  menuRow,
  menuRowCurrent,
  menuRowIdle,
  menuTrigger,
} from "@/lib/header-menu";

/**
 * Keep the globe and native language names usable before hydration and
 * without JavaScript. LocaleDetect uses data-lang-menu and data-locale for
 * dismissal and recording the visitor's explicit choice.
 */
export function LanguageSwitcher({
  current,
  label,
  path = "",
}: {
  current: Locale;
  label: string;
  /** Stay on this path when the visitor changes language. Empty means home. */
  path?: string;
}) {
  const active =
    LOCALES.find((locale) => locale.code === current) ?? LOCALES[0];
  const title = `${label}: ${active.nativeName}`;
  // A configured locale without a published catalog has no route.
  const published = new Set(publishedLocales());
  const shown = LOCALES.filter(({ code }) => published.has(code));

  return (
    <details data-lang-menu className="flex items-center">
      <summary className={menuTrigger} aria-label={title} title={title}>
        <Globe aria-hidden="true" className="size-[20px]" />
      </summary>
      <nav
        aria-label={label}
        className={cn(
          menuPanel,
          // A gap on every side, so the current language and the one under the
          // pointer never merge into a single bar.
          "grid w-[min(320px,calc(100%-2*var(--site-gutter)))] gap-x-[8px] gap-y-[4px] overflow-y-auto overscroll-contain p-[12px] [box-shadow:0_16px_48px_-16px_rgb(0_0_0/50%)]",
          "max-h-[min(65dvh,calc(100dvh-var(--site-header-height,96px)-24px-env(safe-area-inset-bottom)))] noscript:max-h-(--list-height)",
          // A shade at the bottom edge until the last language is in view,
          // because phones hide the scrollbar.
          "[background:linear-gradient(transparent,var(--popover)_70%)_bottom/100%_32px_no-repeat_local,linear-gradient(transparent,color-mix(in_srgb,var(--foreground)_22%,transparent))_bottom/100%_12px_no-repeat_scroll,var(--popover)]",
          "@min-[64em]/site-header:w-[min(44rem,calc(100%-2*var(--site-gutter)))] @min-[64em]/site-header:auto-cols-[1fr] @min-[64em]/site-header:grid-flow-col @min-[64em]/site-header:grid-rows-[repeat(var(--rows),auto)]",
        )}
        // Three columns on a wide header, read from top to bottom.
        style={{ "--rows": Math.ceil(shown.length / 3) } as CSSProperties}
      >
        {shown.map(({ code, nativeName }) => (
          <a
            key={code}
            className={cn(
              menuRow,
              "gap-[8px] wrap-anywhere",
              code === current ? menuRowCurrent : menuRowIdle,
            )}
            href={localeHref(code, path)}
            hrefLang={code}
            lang={code}
            data-locale={code}
            aria-current={code === current ? "true" : undefined}
          >
            {nativeName}
          </a>
        ))}
      </nav>
    </details>
  );
}
