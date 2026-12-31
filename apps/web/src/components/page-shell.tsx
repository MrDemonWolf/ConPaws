import { cn } from "@conpaws/ui/lib/utils";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Messages } from "@/i18n";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";

/** A text link that stands on its own line. */
export const textLink =
  "inline-flex min-h-11 min-w-11 items-center font-bold text-foreground underline decoration-2 underline-offset-4";

/** The first stop for keyboard users. It shows only while focused. */
export function SkipLink({ messages }: { messages: Messages }) {
  return (
    <a
      href="#main"
      className="sr-only rounded-lg bg-primary px-4 py-2 font-tech text-primary-foreground text-[12px] uppercase tracking-[0.18em] focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-skip focus:inline-flex focus:min-h-11 focus:min-w-11 focus:items-center"
    >
      {messages.nav.skipToContent}
    </a>
  );
}

/**
 * Shared chrome for pages that use the standard content shell. The landing
 * page uses the same SiteHeader and SiteFooter around its custom layout.
 */
export function PageShell({
  locale = DEFAULT_LOCALE,
  messages,
  navAside,
  narrow = false,
  path = "",
  children,
}: {
  locale?: Locale;
  messages: Messages;
  /**
   * Optional page-specific marker above the page content.
   */
  navAside?: ReactNode;
  /** Legal pages read as prose and use a 760px measure, not the 1120px grid. */
  narrow?: boolean;
  /** Current path so the language menu stays on this page. */
  path?: string;
  children: ReactNode;
}) {
  return (
    // See landing.tsx: <main> wrapping the header and footer left the page with
    // no banner landmark and no contentinfo, so landmark navigation offered
    // only "main" -- on the legal pages and the 404 as well.
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SkipLink messages={messages} />
      <SiteHeader locale={locale} messages={messages} path={path} />
      <div
        lang={locale}
        className="marketing-shell relative z-content isolate mx-auto flex w-full max-w-[1120px] flex-1 flex-col"
      >
        <main
          id="main"
          className={cn("w-full flex-1", narrow && "mx-auto max-w-[760px]")}
        >
          {navAside ? <div className="pt-6">{navAside}</div> : null}
          {children}
        </main>
      </div>
      <div className="site-footer">
        <div className="marketing-shell mx-auto w-full max-w-[1120px] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <SiteFooter messages={messages} locale={locale} />
        </div>
      </div>
    </div>
  );
}

/** The opening heading of a content page. index.css sets its face and tracking. */
export function PageTitle({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <h1
      className={cn(
        "text-balance font-bold text-[clamp(2.4rem,6vw,4.25rem)] leading-[0.98]",
        className,
      )}
    >
      {children}
    </h1>
  );
}

/** The paragraph under a page title. */
export function PageLead({ children }: { children: ReactNode }) {
  return (
    <p className="mt-5 max-w-[62ch] text-lg text-muted-foreground leading-relaxed">
      {children}
    </p>
  );
}

/** A restrained pill for page-specific navigation markers. */
export function NavPill({ children }: { children: ReactNode }) {
  return (
    <span className="hidden rounded-full border border-border px-3 py-1 font-tech text-[11px] text-muted-foreground uppercase tracking-[0.2em] sm:inline-flex">
      {children}
    </span>
  );
}
