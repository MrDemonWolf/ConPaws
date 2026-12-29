import { CompassPaw } from "@conpaws/ui/components/compass-paw";
import type { ReactNode } from "react";
import type { AppPreviewScreen } from "@/components/app-preview";
import { FaqSection } from "@/components/faq";
import { RoleBoard } from "@/components/how-guide";
import { JsonLd } from "@/components/json-ld";
import { LandingHero } from "@/components/landing-hero";
import { SkipLink, textLink } from "@/components/page-shell";
import { PocketSection } from "@/components/pocket-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Waitlist } from "@/components/waitlist";
import { LINEUP, STEPS } from "@/content/landing";
import { LAUNCH, type LaunchConfig } from "@/content/launch";
import type { Messages } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { actionButton } from "@/lib/action-button";
import {
  faqPageNode,
  graph,
  softwareApplicationNode,
} from "@/lib/structured-data";

/**
 * The pre-release landing page. English and every translated home share it.
 * At go-live the waitlist flag and store links change. The hero stays one
 * layout: the headline, then the phone.
 *
 * The phone shows fictional in-development captures.
 *
 * Copy comes from the locale catalog (`src/i18n/messages/*.json`). What stays
 * in `content/landing.ts` is the part that is structure rather than language:
 * the decorative programme times, the `tag` union and the step numbers. Those are zipped with the
 * translated titles and bodies by index, so the two files must keep the same
 * number of entries — a mismatch is a missing row, not a crash.
 */

/** index.css sets the face and tracking of every heading. */
const SECTION_TITLE =
  "text-balance font-bold text-[clamp(26px,20px+1.875vw,44px)] leading-[1.15]";
const ITEM_TITLE = "font-bold text-lg sm:text-xl";
const ITEM_BODY = "mt-1.5 text-base text-muted-foreground leading-relaxed";

function SectionHeading({ title, blurb }: { title: string; blurb?: string }) {
  return (
    <div className="max-w-[560px]">
      <h2 className={SECTION_TITLE}>{title}</h2>
      {blurb ? (
        <p className="mt-4 text-base text-muted-foreground leading-relaxed sm:text-lg">
          {blurb}
        </p>
      ) : null}
    </div>
  );
}

/** A full-width section. Its tone sets the ground, cards and accent text;
    without one it sits on the plain page. index.css holds the colors. */
function SectionArea({
  id,
  tone,
  children,
}: {
  id?: string;
  tone?: "blue" | "brand";
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      data-tone={tone}
      className="marketing-shell section-area overflow-clip"
    >
      <div className="mx-auto max-w-[1072px]">{children}</div>
    </section>
  );
}

export function Landing({
  locale,
  messages,
  launch = LAUNCH,
}: {
  locale: Locale;
  messages: Messages;
  launch?: LaunchConfig;
}) {
  const live = launch.mode === "live";
  const action = live
    ? (messages.steps.items[0]?.title ?? messages.waitlist.title)
    : messages.nav.joinWaitlist;
  const screens: AppPreviewScreen[] = [
    {
      id: "browse",
      title: messages.showcase.browseTitle,
      description: messages.showcase.browseDescription,
    },
    {
      id: "plan",
      title: messages.showcase.planTitle,
      description: messages.showcase.planDescription,
    },
    {
      id: "reminders",
      title: messages.showcase.remindersTitle,
      description: messages.showcase.remindersDescription,
    },
  ];

  return (
    // No `lang` here any more. It used to be set on this <div> because the
    // single root layout could not see the locale, which left <html lang="en">
    // on all 23 languages -- and that is the attribute browsers use to offer a
    // translation and Google reads as a language signal. `app/[locale]/layout.tsx`
    // is a second root layout and sets it properly; see components/document.tsx.
    // A wrapper, not <main>: <main> used to contain the header nav and the
    // footer, which makes the footer not a contentinfo landmark and leaves the
    // page with no banner landmark at all -- so landmark navigation offered
    // exactly one destination, "main", on every page.
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SkipLink messages={messages} />
      <SiteHeader
        locale={locale}
        messages={messages}
        homePage
        path=""
        showWaitlist={launch.mode === "waitlist"}
      />
      <div className="landing-page relative z-content isolate flex flex-1 flex-col overflow-x-clip">
        <main id="main" className="w-full flex-1">
          <div
            data-tone="blue"
            className="marketing-shell section-area section-area--hero pt-0"
          >
            <div className="mx-auto max-w-[1072px]">
              <LandingHero
                messages={messages}
                action={action}
                platforms={live ? "iOS · Android" : messages.hero.platforms}
                screens={screens}
                previewLabel={messages.showcase.label}
                previewNote={messages.showcase.note}
              />
            </div>
          </div>

          <SectionArea id="pocket">
            <PocketSection
              copy={messages.pocket}
              note={messages.showcase.note}
              heading={
                <SectionHeading
                  title={messages.pocket.title}
                  blurb={messages.pocket.blurb}
                />
              }
            />
          </SectionArea>

          {/* ---- feature lineup ---- */}
          <SectionArea id="features" tone="blue">
            <SectionHeading title={messages.lineup.title} />

            <div className="landing-block mt-8 overflow-hidden rounded-2xl border border-border">
              {LINEUP.map((item, i) => {
                const copy = messages.lineup.items[i];
                if (!copy) return null;
                return (
                  <div
                    key={item.time}
                    className={`grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-2 p-6 sm:grid-cols-[max-content_minmax(0,1fr)_auto] sm:gap-x-6 ${
                      i > 0 ? "border-border border-t" : ""
                    }`}
                  >
                    {/* Decorative, so a screen reader does not announce a
                          session time that is not real. */}
                    <span
                      aria-hidden="true"
                      className="font-tech text-base text-brand-ink tabular-nums"
                    >
                      {item.time}
                    </span>
                    <div className="col-span-2 row-start-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
                      <h3 className={ITEM_TITLE}>{copy.title}</h3>
                      <p className={`max-w-[52ch] ${ITEM_BODY}`}>{copy.body}</p>
                    </div>
                    <span className="col-start-2 row-start-1 font-semibold text-brand-ink text-sm sm:col-start-3">
                      {messages.lineup.tags[item.tag]}
                    </span>
                  </div>
                );
              })}
            </div>
          </SectionArea>

          {/* ---- how it works ---- */}
          <SectionArea>
            <SectionHeading title={messages.steps.title} />
            <div className="mt-8 border-t border-border">
              {STEPS.map((step, i) => {
                const copy = messages.steps.items[i];
                if (!copy) return null;
                return (
                  <div
                    key={step.n}
                    className="grid grid-cols-[minmax(2rem,max-content)_minmax(0,1fr)] items-baseline gap-x-4 border-b border-border py-6"
                  >
                    <span className="font-semibold font-tech text-brand-ink text-xl">
                      {step.n}
                    </span>
                    <div>
                      <h3 className={ITEM_TITLE}>{copy.title}</h3>
                      <p className={`max-w-[62ch] ${ITEM_BODY}`}>{copy.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionArea>

          <SectionArea>
            <SectionHeading
              title={messages.improving.title}
              blurb={messages.improving.body}
            />
            <a href="/updates" className={`mt-6 ${textLink}`}>
              {messages.improving.link}
            </a>
          </SectionArea>

          <SectionArea id="roles">
            <SectionHeading
              title={messages.roles.title}
              blurb={messages.roles.blurb}
            />
            <RoleBoard locale={locale} messages={messages} />
          </SectionArea>

          {/* The lanyard hangs from the top edge, so the section clips it.
              The gutter leaves room for the 4px focus outline. */}
          <section
            id="waitlist"
            data-tone="blue"
            className="marketing-shell section-area isolate overflow-clip pt-0"
            aria-label={action}
          >
            <div className="mx-auto max-w-[1072px]">
              <Waitlist
                messages={{
                  ...messages.waitlist,
                  title: action,
                  titleAccent: "",
                  body: messages.cta.body,
                }}
                launch={launch}
                headingLevel="h2"
              />
            </div>
          </section>

          {/* ---- FAQ ---- */}
          <SectionArea id="faq">
            <SectionHeading title={messages.faq.title} />
            <FaqSection items={messages.faq.items} />
            {/* Derived from the same `messages.faq.items` the accordion just
              rendered, per locale. Structured data has to match the visible
              answers, and a second hardcoded copy is how it stops matching. */}
            <JsonLd
              data={graph(
                softwareApplicationNode(locale, messages, launch),
                faqPageNode(messages),
              )}
            />
          </SectionArea>

          {/* ---- closing CTA ---- */}
          <SectionArea tone="brand">
            <div className="relative text-center">
              {/* A phone is all text, so the marks wait for side room. */}
              <CompassPaw className="-left-10 -bottom-10 absolute hidden h-[200px] w-[200px] rotate-[-15deg] text-brand opacity-30 sm:block" />
              <CompassPaw className="-right-8 -top-32 absolute hidden h-[180px] w-[180px] rotate-[20deg] text-brand opacity-30 sm:block" />
              <h2 className={`relative mx-auto max-w-[18ch] ${SECTION_TITLE}`}>
                {messages.cta.title}
              </h2>
              <p className="relative mx-auto mt-4 max-w-[46ch] text-lg text-muted-foreground leading-relaxed">
                {messages.hero.platforms}
              </p>
              <a
                href="#waitlist"
                className={actionButton({
                  size: "xl",
                  className: "relative mt-8 max-w-full",
                })}
              >
                {action}
              </a>
            </div>
          </SectionArea>
        </main>
      </div>
      <div className="site-footer">
        <div className="marketing-shell mx-auto w-full max-w-[1120px] pb-[max(24px,env(safe-area-inset-bottom))]">
          <SiteFooter messages={messages} locale={locale} />
        </div>
      </div>
    </div>
  );
}
