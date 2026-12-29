import { describe, expect, it } from "vitest";
import { languageAlternates, localeHref, publishedLocales } from "./routing";

describe("language alternates", () => {
  it("annotates the /es-419 page as es, which Google can read", () => {
    const alternates = languageAlternates("/how");

    expect(alternates.es).toBe("/es-419/how");
    expect(alternates["es-ES"]).toBe("/es-ES/how");
    expect(alternates["x-default"]).toBe("/how");
    // Google only accepts ISO 3166-1 regions, never a UN M49 number.
    for (const code of Object.keys(alternates)) expect(code).not.toMatch(/\d/);
  });

  it("still points at every published locale", () => {
    const { "x-default": fallback, ...languages } = languageAlternates();

    expect(fallback).toBe("/");
    expect(Object.values(languages)).toEqual(
      publishedLocales().map((locale) => localeHref(locale)),
    );
  });
});
