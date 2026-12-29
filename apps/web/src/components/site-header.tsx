import { CompassPaw } from "@conpaws/ui/components/compass-paw";
import { cn } from "@conpaws/ui/lib/utils";
import { LAUNCH, pausedMode } from "@/content/launch";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/index";
import { localeHref } from "@/i18n/routing";
import { actionButton } from "@/lib/action-button";
import { AppearancePicker } from "./appearance-picker";
import { LanguageSwitcher } from "./language-switcher";
import { SiteHeaderMenu } from "./site-header-menu";

type SiteHeaderProps = {
  locale: Locale;
  messages: Messages;
  homePage?: boolean;
  showWaitlist?: boolean;
  /** Current path, with a leading slash, so the language menu stays on it. */
  path?: string;
};

/** The widest link row plus waitlist button that still fits one desktop row,
    in average letters. scripts/overflow.ts fails if any language needs two. */
const LINK_ROW_LETTERS = 64;

/** Chinese, Japanese and Korean characters take about two letters of room. */
function letters(text: string) {
  return [...text].reduce(
    (sum, char) =>
      sum +
      (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(
        char,
      )
        ? 2
        : 1),
    0,
  );
}

/** The waitlist button at the size of the bar's other controls. */
const compact = "rounded-[0.75rem] px-4 py-3 text-sm leading-[1.4]";

/** Render outside the page's constrained shell so the header spans it. */
export function SiteHeader({
  locale,
  messages,
  homePage = false,
  showWaitlist,
  path = "",
}: SiteHeaderProps) {
  const showCta = showWaitlist ?? LAUNCH.mode === "waitlist";
  const home = localeHref(locale);
  const anchor = (id: string) => `${homePage ? "" : home}#${id}`;
  const links = [
    { href: localeHref(locale, "/how"), label: messages.nav.how },
    { href: localeHref(locale, "/c"), label: messages.nav.schedules },
    { href: anchor("pocket"), label: messages.nav.inside },
    { href: anchor("features"), label: messages.nav.features },
    { href: anchor("faq"), label: messages.nav.faq },
    { href: "/updates", label: messages.nav.updates },
  ];
  const linksFit =
    letters(
      links.map((link) => link.label).join("") + messages.nav.joinWaitlist,
    ) <= LINK_ROW_LETTERS;
  const brand = (drawer = false) => (
    <a
      className="inline-flex min-h-[44px] min-w-[44px] max-w-full shrink-0 items-center gap-[8px] font-bold font-display text-[min(1.5rem,6vw)] leading-[1.15] tracking-tight"
      href={home}
      aria-label="ConPaws"
    >
      <CompassPaw className="size-[32px] shrink-0 text-brand-ink" />
      <span
        className={cn(
          "whitespace-nowrap",
          // Keep the full touch targets when text is enlarged on a narrow
          // phone. The named home link still has its mark, and the drawer its
          // full wordmark.
          !drawer && "@max-[14em]/site-header:hidden",
        )}
      >
        ConPaws
      </span>
    </a>
  );
  const navigation = (mobile = false) =>
    pausedMode ? null : (
      <nav
        aria-label={messages.nav.primaryLabel}
        className={
          mobile
            ? "flex flex-col"
            : "me-auto hidden min-w-0 flex-wrap items-center justify-start gap-x-5 gap-y-1 @min-[64em]/site-header:in-data-links:flex"
        }
      >
        {links.map((link) => (
          <a
            key={link.href}
            className={cn(
              "items-center wrap-anywhere leading-[1.4] hyphens-auto hover:text-brand-ink hover:[box-shadow:inset_0_-2px_0_var(--brand-ink)]",
              mobile
                ? "flex min-h-[56px] py-3 font-semibold text-[1.375rem]"
                : "inline-flex min-h-[44px] font-medium text-[0.9375rem] transition-[color,background-color,box-shadow] duration-160 ease-[ease]",
            )}
            href={link.href}
          >
            {link.label}
          </a>
        ))}
      </nav>
    );
  const waitlist = (className: string) =>
    showCta ? (
      <a
        className={cn(
          actionButton({ size: null }),
          "min-h-[44px] min-w-[44px] wrap-anywhere text-center transition-[filter] duration-180 ease-[ease]",
          className,
        )}
        href={anchor("waitlist")}
      >
        {messages.nav.joinWaitlist}
      </a>
    ) : null;

  return (
    <header
      className={cn(
        "site-chrome @container/site-header sticky top-0 z-nav w-full border-b bg-background text-foreground backdrop-blur-[18px]",
        // 95% keeps every label at AAA even with pure black or white behind.
        "supports-[(background:color-mix(in_srgb,black_85%,transparent))_and_((backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px)))]:bg-[color-mix(in_srgb,var(--background)_var(--bar-tint,95%),transparent)]",
        "opaque:bg-background opaque:backdrop-filter-none",
        // Without JavaScript the <noscript> branch renders the whole menu in
        // here; a sticky header that tall would cover half a phone screen.
        "noscript:static",
        homePage && "program-sky",
      )}
      data-links={linksFit ? "" : undefined}
    >
      {/* The breakpoints below follow the header's own text size. At double
          size, full desktop controls could otherwise take up almost half a
          tablet screen. */}
      <div
        className={cn(
          "relative mx-auto flex min-h-[68px] max-w-[1120px] flex-wrap items-center justify-between gap-x-[8px] gap-y-[4px] px-(--site-gutter) py-[12px]",
          "@min-[64em]/site-header:min-h-[76px] @min-[64em]/site-header:gap-x-[24px]",
          // Without JavaScript, Tab leaves the native disclosure open. Reserve
          // the list's space above the fallback navigation without moving the
          // globe on open.
          "noscript:has-[details[open]]:mb-[calc(var(--list-height)+16px)] noscript:has-[details[open]]:[--list-height:min(50dvh,32rem)]",
        )}
      >
        {brand()}
        <div className="ms-auto flex shrink-0 items-center gap-[4px] @min-[40em]/site-header:gap-[12px] @min-[64em]/site-header:min-w-0 @min-[64em]/site-header:flex-[1_1_0] @min-[64em]/site-header:flex-wrap @min-[64em]/site-header:justify-end @min-[64em]/site-header:gap-x-5 @min-[64em]/site-header:gap-y-3">
          {navigation()}
          <div className="flex shrink-0 items-center rounded-full border bg-wash p-[4px]">
            {!pausedMode && (
              <LanguageSwitcher
                current={locale}
                label={messages.nav.languageLabel}
                path={path}
              />
            )}
            <AppearancePicker
              labels={messages.appearance}
              presentation="button"
            />
          </div>
          {/* A tablet can show the waitlist without the full link row. The menu
              stays until the header is wide enough for every link. */}
          {waitlist(`${compact} hidden @min-[40em]/site-header:inline-flex`)}
          {!pausedMode && (
            <SiteHeaderMenu
              brand={brand(true)}
              menuLabel={messages.nav.menu}
              closeLabel={messages.nav.closeMenu}
            >
              {navigation(true)}
              {/* The drawer has room for the full-size button the page uses. */}
              {waitlist("py-4 text-lg leading-tight")}
            </SiteHeaderMenu>
          )}
        </div>
      </div>
      {!pausedMode && (
        <noscript>
          <div className="px-6 pb-6 @min-[64em]/site-header:in-data-links:hidden">
            {navigation(true)}
            {waitlist(compact)}
          </div>
        </noscript>
      )}
    </header>
  );
}
