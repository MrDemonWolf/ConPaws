import { afterEach, describe, expect, it, vi } from "vitest";
import { languageAlternates, prefixedLocales } from "@/i18n/routing";
import { absoluteUrl } from "@/lib/site";
import { dynamic, fetchCache, GET, sitemap } from "./sitemap.xml/route";

const ENGLISH_ONLY = [
  "/privacy",
  "/terms",
  "/support",
  "/updates",
  "/brand",
] as const;

function mockCatalog(response: () => Promise<Response>) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(response);
}

function published(...slugs: string[]) {
  return Response.json({
    version: 1,
    conventions: slugs.map((slug) => ({
      id: slug,
      slug,
      name: "Test Con",
      city: "Test City",
      region: "",
      startsOn: "2026-12-16",
      endsOn: "2026-12-17",
      timezone: "America/Chicago",
      venue: "",
      scheduleStatus: "complete",
      revision: 1,
    })),
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("sitemap hreflang alternates", () => {
  it("includes the English brand kit without invented translations", () => {
    const reference = sitemap().find((entry) => entry.url.endsWith("/brand"));
    expect(reference).toBeDefined();
    expect(reference?.alternates).toBeUndefined();
  });

  it("uses absolute site URLs for every language alternate", () => {
    const landing = sitemap().find((entry) => entry.url === absoluteUrl("/"));
    const languages = landing?.alternates?.languages;

    expect(languages).toBeDefined();
    for (const url of Object.values(languages ?? {})) {
      expect(url).toMatch(/^https?:\/\//);
    }
    expect(languages).toEqual(
      Object.fromEntries(
        Object.entries(languageAlternates("/")).map(([language, href]) => [
          language,
          absoluteUrl(href),
        ]),
      ),
    );
  });

  it("repeats the same hreflang map on every translation of a route", () => {
    const entries = sitemap();
    const english = entries.find((entry) => entry.url === absoluteUrl("/how"));
    const japanese = entries.find(
      (entry) => entry.url === absoluteUrl("/ja/how"),
    );
    expect(english?.alternates?.languages).toEqual(
      japanese?.alternates?.languages,
    );
    expect(english?.alternates?.languages?.en).toBe(absoluteUrl("/how"));
    expect(english?.alternates?.languages?.ja).toBe(absoluteUrl("/ja/how"));
    expect(english?.alternates?.languages).toMatchObject({
      es: absoluteUrl("/es-419/how"),
      "es-ES": absoluteUrl("/es-ES/how"),
    });
    expect(english?.alternates?.languages).not.toHaveProperty("es-419");
  });

  it("lists legal, updates, and the brand kit once, with no locale prefix", () => {
    const entries = sitemap();
    for (const path of ENGLISH_ONLY) {
      const matches = entries.filter(
        (entry) => entry.url === absoluteUrl(path),
      );
      expect(matches).toHaveLength(1);
      expect(matches[0]?.alternates).toBeUndefined();
      for (const locale of prefixedLocales()) {
        expect(
          entries.some(
            (entry) => entry.url === absoluteUrl(`/${locale}${path}`),
          ),
        ).toBe(false);
      }
    }
  });

  it("caches sitemap.xml for an hour without changing the document", async () => {
    const { resolveSitemap } = await import(
      "next/dist/build/webpack/loaders/metadata/resolve-route-data"
    );
    mockCatalog(async () => published("test-con"));
    const response = await GET();

    // No stale-while-revalidate: a withdrawn convention must drop out.
    expect(response.headers.get("cache-control")).toBe("public, max-age=3600");
    expect(response.headers.get("content-type")).toBe("application/xml");
    expect(await response.text()).toBe(
      resolveSitemap(sitemap([{ slug: "test-con" }])),
    );
  });
});

describe("published conventions in the sitemap", () => {
  it("lists what the public catalog returns, in every locale", async () => {
    const fetch = mockCatalog(async () => published("test-con"));
    const body = await (await GET()).text();

    expect(fetch).toHaveBeenCalledOnce();
    expect(String(fetch.mock.calls[0]?.[0])).toMatch(/\/v1\/conventions$/);
    expect(body).toContain(`<loc>${absoluteUrl("/c/test-con")}</loc>`);
    expect(body).toContain(`<loc>${absoluteUrl("/ja/c/test-con")}</loc>`);
    expect(
      sitemap([{ slug: "test-con" }]).find(
        (entry) => entry.url === absoluteUrl("/c/test-con"),
      )?.alternates?.languages,
    ).toMatchObject({
      en: absoluteUrl("/c/test-con"),
      es: absoluteUrl("/es-419/c/test-con"),
    });
  });

  it("reads the catalog per request, not from the build", () => {
    // The Worker's incremental cache is read-only, so either default would
    // freeze the list, withdrawn conventions included, at the last deploy.
    expect(dynamic).toBe("force-dynamic");
    expect(fetchCache).toBe("force-no-store");
  });

  it.each([
    ["is unreachable", () => Promise.reject(new Error("offline"))],
    ["answers 503", async () => new Response(null, { status: 503 })],
    ["answers something else", async () => Response.json({ nope: true })],
  ])(
    "serves the static sitemap, uncached, when the catalog %s",
    async (_, response) => {
      mockCatalog(response);
      const result = await GET();
      const body = await result.text();

      expect(result.status).toBe(200);
      expect(result.headers.get("cache-control")).toBe("no-store");
      expect(body.match(/<loc>/g)).toHaveLength(sitemap().length);
      expect(body).toContain(`<loc>${absoluteUrl("/how")}</loc>`);
    },
  );
});
