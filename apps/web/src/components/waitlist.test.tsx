import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { getMessages } from "@/i18n";
import { LOCALE_CODES } from "@/i18n/config";
import { CONSENT_COPY } from "@/lib/consent";
import { Landing } from "./landing";

vi.mock("@conpaws/env/web", () => ({
  env: {
    NEXT_PUBLIC_SITE_URL: "https://example.com",
    NEXT_PUBLIC_SITE_MODE: "waitlist",
    NEXT_PUBLIC_WAITLIST_ACCEPTING_SIGNUPS: "true",
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: "test",
  },
}));

it("leaves translation catalogs out of the waitlist client graph", async () => {
  const { metafile } = await build({
    entryPoints: [fileURLToPath(new URL("./waitlist.tsx", import.meta.url))],
    bundle: true,
    write: false,
    platform: "browser",
    packages: "external",
    metafile: true,
  });
  expect(
    Object.keys(metafile.inputs).filter((path) =>
      path.includes("i18n/messages/"),
    ),
  ).toEqual([]);
});

it.each(LOCALE_CODES)(
  "preserves the exact consent and localized summary for %s",
  (locale) => {
    const messages = getMessages(locale);
    const html = renderToStaticMarkup(
      <Landing locale={locale} messages={messages} />,
    );
    expect(html).toContain(`<span lang="en">${CONSENT_COPY}</span>`);
    const summary = renderToStaticMarkup(
      <span> {messages.waitlist.consentSummary}</span>,
    );
    expect(html.includes(summary)).toBe(locale !== "en");
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html).toContain('href="#main"');
    expect(html).toContain('<main id="main"');
  },
);
