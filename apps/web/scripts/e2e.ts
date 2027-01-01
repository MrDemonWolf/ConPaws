import assert from "node:assert/strict";
import { LAUNCH } from "../src/content/launch";
import { LOCALE_CODES } from "../src/i18n/config";
import { releaseSha } from "../src/lib/release-sha";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:8787");
assert(
  ["localhost", "127.0.0.1"].includes(origin.hostname),
  "Run against a local preview; this check sends a disposable signup request.",
);

async function get(path: string) {
  const response = await fetch(new URL(path, origin));
  assert.equal(response.status, 200, path);
  return response.text();
}

for (const locale of LOCALE_CODES) {
  const html = await get(locale === "en" ? "/" : `/${locale}`);
  assert(html.includes(`<html lang="${locale}"`), locale);
  assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, locale);
  assert(html.includes('href="/updates"'), locale);
  assert(html.includes('href="#waitlist"'), locale);
  assert(/hreflang="x-default"/i.test(html), locale);
  assert.equal(
    html.includes("https://schema.org/InStock"),
    LAUNCH.mode === "live",
    locale,
  );
}

for (const path of [
  "/privacy",
  "/terms",
  "/support",
  "/confirmed",
  "/brand",
  // Rendered per request, and a 200 even when the catalog API is down.
  "/c",
  "/de/c",
  "/robots.txt",
]) {
  await get(path);
}
assert.deepEqual(JSON.parse(await get("/api/health")), {
  ok: true,
  // CI builds the triggering commit. A stale rollback override must fail
  // this check even when the build and the test see the same environment.
  release: process.env.GITHUB_SHA ?? releaseSha(process.env),
});
assert((await get("/updates")).includes("Release notes are on their way"));
for (const path of ["/sitemap.xml", "/llms.txt"]) {
  const content = await get(path);
  assert(content.includes("/updates") && content.includes("/brand"), path);
}
const missing = await fetch(new URL("/missing-e2e-page", origin));
assert.equal(missing.status, 404);
// The bare Next shell has the right status but no styles and no language.
const missingHtml = await missing.text();
assert(missingHtml.includes('<html lang="en"'), "404 language");
assert(missingHtml.includes('rel="stylesheet"'), "404 styles");
for (const [from, to] of [
  ["/en?utm_source=flyer", "/?utm_source=flyer"],
  ["/design-system", "/brand"],
  ["/how", "/#how"],
  ["/how/goers?utm_source=flyer", "/?utm_source=flyer#how"],
  ["/how/runners", "/#organizers"],
  ["/ja/how", "/ja#how"],
  ["/es-419/how/admins", "/es-419#organizers"],
] as const) {
  const response = await fetch(new URL(from, origin), { redirect: "manual" });
  assert.equal(response.status, 308, from);
  assert.equal(
    new URL(response.headers.get("location") ?? "", origin).href,
    new URL(to, origin).href,
    from,
  );
}

for (const screen of ["browse", "plan", "reminders"]) {
  for (const suffix of ["", "-dark"]) {
    const path = `/app-preview/${screen}${suffix}.webp`;
    const response = await fetch(new URL(path, origin));
    assert.equal(response.status, 200, path);
    assert(
      response.headers.get("content-type")?.startsWith("image/webp"),
      path,
    );
  }
}

const count = JSON.parse(await get("/api/waitlist/count"));
assert.equal(count.count, null, "Unconfigured preview must not invent a count");
// A valid body reaches the closed preview. Over-limit fields fail before storage.
const email = `${"a".repeat(64)}@${"b".repeat(60)}.${"c".repeat(60)}.${"d".repeat(62)}.test`;
assert.equal(email.length, 254);
const name = "N".repeat(32);
for (const [address, badge, status] of [
  ["e2e@example.test", "E2E", 503],
  [email, name, 503],
  [`${email}x`, name, 400],
  [email, `${name}x`, 400],
] as const) {
  const response = await fetch(new URL("/api/waitlist", origin), {
    method: "POST",
    redirect: "error",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: address, name: badge, elapsedMs: 3000 }),
  });
  assert.equal(response.status, status);
}
console.log(
  `PASS: ${LOCALE_CODES.length} locales, release stamp, routes, SEO, previews, 404 and fail-closed signup`,
);
