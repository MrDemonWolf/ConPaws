import { getAccessFallbackHTTPStatus } from "next/dist/client/components/http-access-fallback/http-access-fallback";
import { describe, expect, it } from "vitest";
import LocaleHome, { generateStaticParams } from "./page";

/** Next signals a 404 by throwing; the status is in the error. */
function thrownBy(locale: string): Promise<unknown> {
  return LocaleHome({
    params: Promise.resolve({ locale }),
    searchParams: Promise.resolve({}),
  }).then(
    () => null,
    (error: unknown) => error,
  );
}

describe("locale home page", () => {
  it("leaves English to the unprefixed page", async () => {
    expect(getAccessFallbackHTTPStatus((await thrownBy("en")) as never)).toBe(
      404,
    );
    expect(generateStaticParams()).not.toContainEqual({ locale: "en" });
  });

  it("answers 404, not a soft 404, for an unknown segment", async () => {
    const error = await thrownBy("nope");
    expect(getAccessFallbackHTTPStatus(error as never)).toBe(404);
  });

  it("renders a translated locale", async () => {
    expect(await thrownBy("ja")).toBeNull();
  });
});
