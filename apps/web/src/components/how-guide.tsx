import { cn } from "@conpaws/ui/lib/utils";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  PageLead,
  PageShell,
  PageTitle,
  textLink,
} from "@/components/page-shell";
import { ROLE_SLUGS, type RoleSlug } from "@/content/roles";
import { getMessages, type Messages } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { localeHref } from "@/i18n/routing";
import { actionButton } from "@/lib/action-button";
import { pageMetadata } from "@/lib/root-metadata";

export const CARD_GRID = "mt-8 grid gap-3 min-[720px]:grid-cols-2";

/** One cell of a CARD_GRID. The whole card is the link. */
export function LinkCard({
  href,
  title,
  heading: Heading = "h2",
  className,
  titleClassName,
  children,
}: {
  href: string;
  title: string;
  heading?: "h2" | "h3";
  className?: string;
  titleClassName?: string;
  children: ReactNode;
}) {
  return (
    <li className={className}>
      {/* In dark, landing-block lights the top edge, so the hover color needs
          the second class to win. The focus ring is wider than the site's
          unlayered default, which only an important utility can beat. */}
      <a
        href={href}
        className="landing-block flex h-full flex-col gap-[8px] rounded-2xl border border-border p-[24px] hover:border-brand-ink focus-visible:outline-3! focus-visible:outline-offset-4! dark:hover:border-brand-ink"
      >
        <div className="flex items-center justify-between gap-[16px]">
          {/* Titles sit in narrow cards, so a long compound gets a real
              hyphen, on the homepage too. */}
          <Heading
            className={cn(
              "min-w-0 hyphens-auto font-bold text-xl leading-tight",
              Heading === "h3" && "max-[640px]:text-lg",
              titleClassName,
            )}
          >
            {title}
          </Heading>
          <ArrowRight
            aria-hidden="true"
            className="size-4 shrink-0 text-brand-ink"
          />
        </div>
        <p className="max-w-[62ch] text-muted-foreground leading-[1.45]">
          {children}
        </p>
      </a>
    </li>
  );
}

export function RoleBoard({
  locale,
  messages,
  heading = "h3",
  omit,
}: {
  locale: Locale;
  messages: Messages;
  heading?: "h2" | "h3";
  omit?: RoleSlug;
}) {
  return (
    <ul className={`${CARD_GRID} min-[960px]:grid-cols-3`}>
      {ROLE_SLUGS.map((slug, index) => {
        if (slug === omit) return null;
        const copy = messages.roles.items[index];
        if (!copy) return null;
        return (
          <LinkCard
            key={slug}
            href={localeHref(locale, `/how/${slug}`)}
            title={copy.title}
            heading={heading}
            // Attendees lead, and the three behind-the-scenes jobs share a row.
            // A related list leaves one role out: with two columns, its three
            // cards need one full row.
            className={
              omit
                ? "min-[720px]:max-[960px]:first:col-span-full"
                : "min-[960px]:first:col-span-full"
            }
            titleClassName={
              !omit && index === 0
                ? "min-[960px]:text-[clamp(1.5rem,2.5vw,2rem)]"
                : undefined
            }
          >
            {copy.summary}
          </LinkCard>
        );
      })}
    </ul>
  );
}

export function howHubMetadata(locale: Locale): Metadata {
  const messages = getMessages(locale);
  return pageMetadata({
    path: "/how",
    title: messages.nav.how,
    description: messages.roles.blurb,
    locale,
    translated: true,
  });
}

export function howRoleMetadata(locale: Locale, slug: RoleSlug): Metadata {
  const messages = getMessages(locale);
  const copy = messages.roles.items[ROLE_SLUGS.indexOf(slug)];
  return pageMetadata({
    path: `/how/${slug}`,
    title: copy?.title ?? messages.nav.how,
    description: copy?.lede ?? messages.roles.blurb,
    locale,
    translated: true,
  });
}

export function HowHub({
  locale,
  messages,
}: {
  locale: Locale;
  messages: Messages;
}) {
  return (
    <PageShell locale={locale} messages={messages} path="/how">
      <section className="py-12">
        <PageTitle className="max-w-[16ch]">
          {messages.roles.hubTitle}
        </PageTitle>
        <PageLead>{messages.roles.hubBody}</PageLead>
        <RoleBoard locale={locale} messages={messages} heading="h2" />
      </section>
    </PageShell>
  );
}

export function HowRole({
  locale,
  messages,
  slug,
}: {
  locale: Locale;
  messages: Messages;
  slug: RoleSlug;
}) {
  const index = ROLE_SLUGS.indexOf(slug);
  const copy = messages.roles.items[index];
  if (!copy) return null;

  return (
    <PageShell locale={locale} messages={messages} path={`/how/${slug}`}>
      <article className="py-12">
        <a href={localeHref(locale, "/how")} className={textLink}>
          {messages.roles.back}
        </a>
        <PageTitle className="mt-6 max-w-[16ch]">{copy.title}</PageTitle>
        <p className="mt-5 max-w-[65ch] text-lg leading-relaxed">{copy.lede}</p>
        <div className="mt-11 grid gap-8">
          {copy.steps.map((step) => (
            <section key={step.title} className="max-w-[65ch]">
              <h2 className="font-bold text-[clamp(1.35rem,2vw,1.7rem)]">
                {step.title}
              </h2>
              <p className="mt-[0.4rem] text-muted-foreground leading-normal">
                {step.body}
              </p>
            </section>
          ))}
        </div>
        <p className="mt-11 max-w-[65ch] border-border border-t pt-6 leading-normal">
          {copy.limit}
        </p>
        <h2 className="mt-12 font-bold text-2xl">{messages.roles.related}</h2>
        <RoleBoard locale={locale} messages={messages} omit={slug} />
        <a
          href={`${localeHref(locale)}#waitlist`}
          className={actionButton({ className: "mt-10" })}
        >
          {messages.roles.waitlistCta}
        </a>
      </article>
    </PageShell>
  );
}
