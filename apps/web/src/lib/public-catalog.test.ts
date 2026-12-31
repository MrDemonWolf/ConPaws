import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ScheduleDetail } from "@/components/public-schedule";
import { getMessages } from "@/i18n";
import {
  appFindLink,
  type PublicCatalogConvention,
  readPublishedConvention,
  readPublishedConventions,
} from "./public-catalog";

const session = {
  id: "panel",
  title: "Night panel",
  description: "",
  room: "A",
  status: "scheduled",
  startsAt: "2027-01-01T23:45",
  endsAt: "2027-01-02T00:15",
} as const;
const convention: PublicCatalogConvention = {
  id: "sample",
  slug: "sample-con",
  name: "Sample Con",
  city: "",
  region: "",
  venue: "",
  officialUrl: "",
  providedBy: "organizer",
  revision: 1,
  startsOn: "2027-01-01",
  endsOn: "2027-01-02",
  timezone: "Asia/Tokyo",
  scheduleStatus: "complete",
  sessions: [session],
};

describe("app deep link", () => {
  it("opens the catalog find screen for a published slug", () => {
    expect(appFindLink("sample-con")).toBe(
      "conpaws://convention/find/sample-con",
    );
  });

  it("refuses a slug the public API would reject", () => {
    expect(appFindLink("Sample Con")).toBeNull();
    expect(appFindLink("../admin")).toBeNull();
    expect(appFindLink("x")).toBeNull();
    expect(appFindLink("x".repeat(97))).toBeNull();
    expect(appFindLink("x".repeat(96))).not.toBeNull();
  });
});

describe("published schedules", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("bypasses the read-only build cache for both index and detail", async () => {
    const fetch = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async () =>
        Response.json({ conventions: [], convention }),
      );
    expect((await readPublishedConventions()).ok).toBe(true);
    expect((await readPublishedConvention(convention.slug)).ok).toBe(true);
    expect(fetch.mock.calls.map(([, init]) => init?.cache)).toEqual([
      "no-store",
      "no-store",
    ]);
  });

  it.each(["2027-02-29T14:00", "2027-01-01T24:30", "2027-01-01T15:00Z"])(
    "rejects a malformed wall time %s",
    async (startsAt) => {
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        Response.json({
          convention: { ...convention, sessions: [{ ...session, startsAt }] },
        }),
      );
      await expect(readPublishedConvention(convention.slug)).resolves.toEqual({
        ok: false,
        status: 503,
      });
    },
  );

  it("keeps a late convention time on the right day without a formatter per row", () => {
    const format = vi.spyOn(Intl, "DateTimeFormat");
    const html = renderToStaticMarkup(
      createElement(ScheduleDetail, {
        locale: "en",
        messages: getMessages("en"),
        convention: {
          ...convention,
          sessions: Array.from({ length: 60 }, (_, i) => ({
            ...session,
            id: String(i),
          })),
        },
      }),
    );
    expect(html).toContain("Friday, January 1");
    expect(html).toContain("11:45 PM");
    expect(html.match(/<h3/g)).toHaveLength(60);
    expect(format.mock.calls.length).toBeLessThanOrEqual(2);
  });
});
