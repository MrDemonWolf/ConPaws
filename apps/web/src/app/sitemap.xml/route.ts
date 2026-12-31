import type { MetadataRoute } from "next";

import { languageAlternates, prefixedLocales } from "@/i18n/routing";
import { LEGAL_LAST_UPDATED } from "@/lib/constants";
import {
  type PublicCatalogConvention,
  readPublishedConventions,
} from "@/lib/public-catalog";
import { absoluteUrl, PUBLIC_ROUTES, type PublicRoute } from "@/lib/site";

const LEGAL_PATHS = new Set(["/privacy", "/terms", "/support"]);

/**
 * Serves /sitemap.xml from the same route list llms.txt reads, plus every
 * published convention from the public catalog the /c pages read.
 *
 * A metadata `sitemap.ts` cannot set a cache header. Next 16.4.6 hardcodes
 * `Cache-Control: public, max-age=0, must-revalidate` on that route, so the
 * Worker runs on every crawl. This handler sends an hour-long public cache. It
 * has no `stale-while-revalidate`, unlike `/llms.txt`, so a convention taken
 * out of the catalog leaves the sitemap within that hour.
 *
 * `lastModified` is only set where we actually know it — the legal pages carry
 * a real reviewed date. The landing page gets none rather than a build
 * timestamp, which would claim the content changed every time we deployed and
 * teach crawlers to ignore the field.
 *
 * The landing page is emitted once per translated locale, and every one of
 * those entries carries the *same* full `alternates.languages` map. That
 * repetition is the specification, not an oversight: hreflang annotations have
 * to be reciprocal, and a set where `/de` points at `/` but `/` does not point
 * back at `/de` is discarded wholesale by Google rather than partially honoured.
 *
 * Translated routes carry reciprocal hreflang. Legal pages are English-only
 * MDX, so they appear once and carry no language alternates — claiming
 * alternates that do not exist is worse than claiming none.
 */
const EDGE_CACHE = "public, max-age=3600";

/**
 * Read the catalog on each request. The Worker's incremental cache is the
 * read-only copy made at build time, so a prerendered sitemap or a cached
 * fetch would list the conventions of the last deploy until the next one.
 * `force-dynamic` alone does not override the `revalidate` on that fetch.
 */
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

function alternatesFor(path: string) {
  return {
    languages: Object.fromEntries(
      Object.entries(languageAlternates(path)).map(([language, href]) => [
        language,
        absoluteUrl(href),
      ]),
    ),
  };
}

function localizedEntries(
  route: Pick<PublicRoute, "path" | "changeFrequency" | "priority">,
): MetadataRoute.Sitemap {
  const alternates = alternatesFor(route.path);
  const english: MetadataRoute.Sitemap[number] = {
    url: absoluteUrl(route.path),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
    alternates,
  };
  return [
    english,
    ...prefixedLocales().map((locale) => ({
      url: absoluteUrl(`/${locale}${route.path === "/" ? "" : route.path}`),
      changeFrequency: route.changeFrequency,
      priority: Math.max(0.5, route.priority - 0.1),
      alternates,
    })),
  ];
}

export function sitemap(
  conventions: readonly Pick<PublicCatalogConvention, "slug">[] = [],
): MetadataRoute.Sitemap {
  const legalDate = new Date(LEGAL_LAST_UPDATED);

  const pages = PUBLIC_ROUTES.flatMap((route) => {
    if (route.translated) return localizedEntries(route);
    return [
      {
        url: absoluteUrl(route.path),
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        ...(LEGAL_PATHS.has(route.path) ? { lastModified: legalDate } : {}),
      },
    ];
  });
  const schedules = conventions.flatMap(({ slug }) =>
    localizedEntries({
      path: `/c/${slug}`,
      changeFrequency: "daily",
      priority: 0.7,
    }),
  );
  return [...pages, ...schedules];
}

export async function GET(): Promise<Response> {
  // The API lists published conventions only. When it cannot be read, serve
  // the static pages and do not let the shorter list be cached.
  const published = await readPublishedConventions();
  return new Response(
    renderSitemap(sitemap(published.ok ? published.data : [])),
    {
      headers: {
        "content-type": "application/xml",
        "cache-control": published.ok ? EDGE_CACHE : "no-store",
      },
    },
  );
}

/** Same bytes as Next's metadata sitemap renderer for the fields we emit. */
function renderSitemap(data: MetadataRoute.Sitemap): string {
  const hasAlternates = data.some(
    (item) => Object.keys(item.alternates ?? {}).length > 0,
  );
  let content = '<?xml version="1.0" encoding="UTF-8"?>\n';
  content += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
  content += hasAlternates
    ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
    : ">\n";

  for (const item of data) {
    content += "<url>\n";
    content += `<loc>${item.url}</loc>\n`;
    const languages = item.alternates?.languages;
    if (languages) {
      for (const [language, href] of Object.entries(languages)) {
        if (!href) continue;
        content += `<xhtml:link rel="alternate" hreflang="${language}" href="${href}" />\n`;
      }
    }
    if (item.lastModified) {
      const serialized =
        item.lastModified instanceof Date
          ? item.lastModified.toISOString()
          : item.lastModified;
      content += `<lastmod>${serialized}</lastmod>\n`;
    }
    if (item.changeFrequency) {
      content += `<changefreq>${item.changeFrequency}</changefreq>\n`;
    }
    if (typeof item.priority === "number") {
      content += `<priority>${item.priority}</priority>\n`;
    }
    content += "</url>\n";
  }

  content += "</urlset>\n";
  return content;
}
