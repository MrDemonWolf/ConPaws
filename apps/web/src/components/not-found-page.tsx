import { CompassPaw } from "@conpaws/ui/components/compass-paw";
import { ArrowLeft, PawPrint } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { NavPill, PageShell } from "@/components/page-shell";
import { getMessages } from "@/i18n";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { actionButton } from "@/lib/action-button";

/**
 * 404. Reached for any unmatched path, so it renders for people who mistyped,
 * followed a stale link, or found an old preview URL — with no session, no
 * query params, and no JS.
 *
 * It is a component rather than a `not-found.tsx` because the route file that
 * renders it is `app/global-not-found.tsx`, which supplies its own `<html>`.
 * A plain `not-found.tsx` does not work here: with two root layouts there is
 * no `app/layout.tsx` for one to be wrapped in, and Next serves it inside its
 * own bare error shell — no stylesheet, no fonts, no `lang`, black text on
 * white. Nothing warns about that; it was found by fetching `/foo/bar` and
 * looking at the markup.
 *
 * Renders in English regardless of the URL. Every string still comes from the
 * catalog rather than being typed inline, so translating it later is a change
 * to which catalog is read and not a copy migration. The catalogs are already
 * translated.
 */
const messages = getMessages(DEFAULT_LOCALE);

export const notFoundMetadata: Metadata = {
  // The template is applied here rather than inherited. `global-not-found.tsx`
  // is not nested under either root layout -- that is the whole point of it --
  // so it never sees the layout's `%s · ConPaws` template, and the tab read
  // "Page not found" with no idea which site it belonged to.
  title: {
    absolute: messages.meta.titleTemplate.replace(
      "%s",
      messages.notFound.title,
    ),
  },
  description: messages.notFound.description,
  robots: { index: false, follow: true },
};

// Hrefs are structure and stay in code; the words come from the catalog, in
// the order the catalog lists them.
const ELSEWHERE = (["/", "/support", "/privacy"] as const).map((href, i) => ({
  href,
  ...messages.notFound.links[i],
}));

export function NotFoundPage() {
  return (
    <PageShell messages={messages} navAside={<NavPill>404</NavPill>}>
      <section className="landing-block relative mt-8 overflow-hidden rounded-3xl border border-border px-5 py-12 text-center sm:px-12 sm:py-16">
        <CompassPaw
          aria-hidden="true"
          className="-left-10 -bottom-10 absolute h-[180px] w-[180px] rotate-[-15deg] text-muted-foreground opacity-[0.06]"
        />
        <CompassPaw
          aria-hidden="true"
          className="-right-8 -top-12 absolute h-[160px] w-[160px] rotate-[20deg] text-muted-foreground opacity-[0.06]"
        />

        <p className="font-tech text-[11px] text-brand-ink uppercase tracking-[0.24em] sm:text-[12px] sm:tracking-[0.3em]">
          {messages.notFound.eyebrow}
        </p>
        <div
          aria-hidden="true"
          className="mx-auto mt-5 flex w-fit items-center gap-3 text-brand-ink"
        >
          <span className="font-tech font-bold text-[clamp(54px,15vw,112px)] tabular-nums leading-[0.8] tracking-[-0.1em]">
            404
          </span>
          <CompassPaw className="h-12 w-12 rotate-[-18deg] sm:h-16 sm:w-16" />
        </div>
        <p className="mx-auto mt-5 inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-background px-4 py-2 font-tech text-[10px] text-muted-foreground uppercase tracking-[0.14em] sm:text-[11px]">
          <PawPrint
            aria-hidden="true"
            className="size-4 shrink-0 text-brand-ink"
          />
          Last seen sprinting toward a squirrel
        </p>
        <h1 className="mx-auto mt-5 max-w-[18ch] text-balance font-bold text-[clamp(32px,5.2vw,56px)] leading-[1.02]">
          {messages.notFound.heading}
        </h1>
        <p className="mx-auto mt-5 max-w-[48ch] text-[16px] text-muted-foreground leading-relaxed">
          {messages.notFound.body}
        </p>

        <Link
          href="/"
          className={actionButton({ size: "lg", className: "mt-8" })}
        >
          <ArrowLeft aria-hidden="true" className="size-5 shrink-0" />
          {messages.notFound.cta}
        </Link>
      </section>

      <section className="mt-16 pb-12">
        <h2 className="font-bold text-xl">{messages.notFound.tryThese}</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-3">
          {ELSEWHERE.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="landing-block block h-full rounded-2xl border border-border px-5 py-5 transition-colors hover:border-ring dark:hover:border-ring"
              >
                <span className="font-bold text-[15px]">{item.label}</span>
                <span className="mt-1 block text-[14px] text-muted-foreground leading-relaxed">
                  {item.hint}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
