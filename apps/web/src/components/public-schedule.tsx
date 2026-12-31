import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import {
  PageLead,
  PageShell,
  PageTitle,
  textLink,
} from "@/components/page-shell";
import { getMessages, type Messages } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { localeHref } from "@/i18n/routing";
import { actionButton } from "@/lib/action-button";
import {
  appFindLink,
  type PublicCatalogConvention,
  readPublishedConvention,
  readPublishedConventions,
} from "@/lib/public-catalog";

function place(convention: PublicCatalogConvention): string {
  return [convention.venue, convention.city, convention.region]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" · ");
}

/** Published links are http(s) only. `javascript:` is a valid URL and must not be clickable. */
function externalHttpUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.href;
  } catch {
    return null;
  }
}

function clock(locale: Locale, wall: string): string {
  const hour = Number(wall.slice(11, 13));
  const minute = Number(wall.slice(14, 16));
  const day = wall.slice(0, 10);
  const [year, month, date] = day.split("-").map(Number);
  if (!year || !month || !date || Number.isNaN(hour) || Number.isNaN(minute)) {
    return wall.slice(11, 16);
  }
  return new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(Date.UTC(year, month - 1, date, hour, minute));
}

function dayLabel(locale: Locale, day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  if (!year || !month || !date) return day;
  return new Intl.DateTimeFormat(locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(Date.UTC(year, month - 1, date));
}

/** The published list, or the unavailable state when the catalog cannot be read. */
export async function PublishedScheduleIndex({ locale }: { locale: Locale }) {
  const result = await readPublishedConventions();
  return (
    <ScheduleIndex
      locale={locale}
      messages={getMessages(locale)}
      conventions={result.ok ? result.data : []}
      unavailable={!result.ok}
    />
  );
}

/** One published convention. A missing slug is a 404. Any other failure is the unavailable list. */
export async function PublishedConvention({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const result = await readPublishedConvention(slug);
  const messages = getMessages(locale);
  if (!result.ok) {
    if (result.status === 404) notFound();
    return (
      <ScheduleIndex
        locale={locale}
        messages={messages}
        conventions={[]}
        unavailable
      />
    );
  }
  return (
    <ScheduleDetail
      locale={locale}
      messages={messages}
      convention={result.data}
    />
  );
}

/** One convention in the list. The whole card is the link. */
function LinkCard({
  href,
  title,
  children,
}: {
  href: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <li>
      {/* In dark, landing-block lights the top edge, so the hover color needs
          the second class to win. The focus ring is wider than the site's
          unlayered default, which only an important utility can beat. */}
      <a
        href={href}
        className="landing-block flex h-full flex-col gap-[8px] rounded-2xl border border-border p-[24px] hover:border-brand-ink focus-visible:outline-3! focus-visible:outline-offset-4! dark:hover:border-brand-ink"
      >
        <div className="flex items-center justify-between gap-[16px]">
          {/* Titles sit in narrow cards, so a long compound gets a real
              hyphen. */}
          <h2 className="min-w-0 hyphens-auto font-bold text-xl leading-tight">
            {title}
          </h2>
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

export function ScheduleIndex({
  locale,
  messages,
  conventions,
  unavailable = false,
}: {
  locale: Locale;
  messages: Messages;
  conventions: PublicCatalogConvention[];
  unavailable?: boolean;
}) {
  return (
    <PageShell locale={locale} messages={messages} path="/c">
      <section className="py-12">
        <PageTitle className="max-w-[16ch]">
          {messages.catalog.indexTitle}
        </PageTitle>
        {conventions.length > 0 ? (
          <PageLead>{messages.catalog.indexBody}</PageLead>
        ) : null}
        {unavailable ? (
          <p className="mt-8 text-lg" role="status">
            {messages.catalog.unavailable}
          </p>
        ) : conventions.length === 0 ? (
          <p className="mt-8 text-lg">{messages.catalog.empty}</p>
        ) : (
          <ul className="mt-8 grid gap-3 min-[720px]:grid-cols-2">
            {conventions.map((convention) => (
              <LinkCard
                key={convention.slug}
                href={localeHref(locale, `/c/${convention.slug}`)}
                title={convention.name}
              >
                {convention.startsOn} – {convention.endsOn}
                {place(convention) ? ` · ${place(convention)}` : ""}
              </LinkCard>
            ))}
          </ul>
        )}
      </section>
    </PageShell>
  );
}

export function ScheduleDetail({
  locale,
  messages,
  convention,
}: {
  locale: Locale;
  messages: Messages;
  convention: PublicCatalogConvention;
}) {
  const open = appFindLink(convention.slug);
  const official = externalHttpUrl(convention.officialUrl);
  const credit =
    convention.providedBy === "organizer"
      ? messages.catalog.providedOrganizer
      : messages.catalog.providedStaff;
  const days = new Map<string, PublicCatalogConvention["sessions"]>();
  for (const session of [...convention.sessions].sort((a, b) =>
    a.startsAt.localeCompare(b.startsAt),
  )) {
    const day = session.startsAt.slice(0, 10);
    const group = days.get(day) ?? [];
    group.push(session);
    days.set(day, group);
  }

  return (
    <PageShell
      locale={locale}
      messages={messages}
      path={`/c/${convention.slug}`}
    >
      <article className="py-12">
        <a href={localeHref(locale, "/c")} className={textLink}>
          {messages.catalog.back}
        </a>
        <PageTitle className="mt-6 max-w-[18ch]">{convention.name}</PageTitle>
        <p className="mt-4 max-w-[65ch] text-lg leading-relaxed">
          {convention.startsOn} – {convention.endsOn}
          {place(convention) ? ` · ${place(convention)}` : ""}
        </p>
        <p className="mt-2 text-muted-foreground">{credit}</p>
        <p className="mt-4 max-w-[65ch] text-muted-foreground leading-relaxed">
          {messages.catalog.timesNote} {convention.timezone}.{" "}
          {messages.catalog.onThisPage}
        </p>
        {open ? (
          <a href={open} className={actionButton({ className: "mt-6" })}>
            {messages.catalog.openApp}
          </a>
        ) : null}
        {official ? (
          <p className="mt-4">
            <a href={official} className={textLink} rel="noopener noreferrer">
              {messages.catalog.officialSite}
            </a>
          </p>
        ) : null}
        {days.size === 0 ? (
          <p className="mt-10 text-lg">{messages.catalog.noSessions}</p>
        ) : (
          [...days.entries()].map(([day, sessions]) => (
            <section key={day} className="mt-10">
              <h2 className="font-bold text-2xl">{dayLabel(locale, day)}</h2>
              <ul className="mt-4 border-t border-border">
                {sessions.map((session) => {
                  const details = [
                    session.room.trim(),
                    session.status === "cancelled"
                      ? messages.catalog.cancelled
                      : "",
                  ].filter(Boolean);
                  return (
                    <li
                      key={session.id}
                      className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-x-4 border-b border-border py-4"
                    >
                      <span className="font-tech text-sm font-semibold">
                        {clock(locale, session.startsAt)}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-bold text-xl">{session.title}</h3>
                        {details.length > 0 ? (
                          <p className="mt-1 text-muted-foreground">
                            {details.join(" · ")}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </article>
    </PageShell>
  );
}
