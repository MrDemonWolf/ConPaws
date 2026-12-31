import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Landing } from "@/components/landing";
import { LAUNCH, launchForPreview } from "@/content/launch";
import { getMessages } from "@/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config";
import { prefixedLocales } from "@/i18n/routing";
import { homePageMetadata } from "@/lib/root-metadata";

/**
 * Landing page for every locale except the default. next.config.ts redirects
 * `/en` to `/`.
 *
 * The locale checks in the page are load-bearing: without them `/nonsense`
 * would render English with a 200, a soft-404 on an unbounded number of URLs.
 * `dynamicParams = false` does not cover this in a build. The page reads
 * `searchParams`, so Next renders it per request and leaves it out of the
 * prerender manifest that `dynamicParams` is enforced from. Only `next dev`
 * enforces it here, so a dev 404 is not evidence for the Worker.
 *
 * Static segments win over dynamic ones in the App Router, so `/privacy`,
 * `/confirmed` and `/api/*` keep resolving to their own routes and never reach
 * this one.
 */

export const dynamicParams = false;

export function generateStaticParams(): { locale: Locale }[] {
  return prefixedLocales().map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ mode?: string | string[] }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};

  const preview =
    (await searchParams).mode === "live" && LAUNCH.mode !== "live";
  return {
    ...homePageMetadata(locale),
    ...(preview ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function LocaleHome({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ mode?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale) || locale === DEFAULT_LOCALE) notFound();

  const launch = launchForPreview((await searchParams).mode);
  return (
    <Landing
      locale={locale}
      messages={getMessages(locale, launch.mode)}
      launch={launch}
    />
  );
}
