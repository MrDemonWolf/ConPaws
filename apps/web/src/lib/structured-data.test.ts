import { describe, expect, it } from "vitest";
import type { SiteMode } from "@/content/launch";
import { getMessages } from "@/i18n";
import { softwareApplicationNode } from "./structured-data";

const STORE_LINKS = {
  appStoreUrl: "https://apps.apple.com/app/id0000000000",
  googlePlayUrl: "https://play.google.com/store/apps/details?id=test",
};

function application(
  mode: SiteMode,
  links = { appStoreUrl: "", googlePlayUrl: "" },
) {
  return softwareApplicationNode("en", getMessages("en"), { mode, ...links });
}

describe("SoftwareApplication offer", () => {
  it("states the free price without claiming availability before launch", () => {
    for (const mode of ["waitlist", "coming-soon", "maintenance"] as const) {
      // Store links can be configured ahead of launch. They are not the launch.
      const node = application(mode, STORE_LINKS);
      expect(node.offers).toEqual({
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      });
      expect(node).not.toHaveProperty("downloadUrl");
    }
  });

  it("claims stock and downloads once the store listings are live", () => {
    const node = application("live", STORE_LINKS);
    expect(node.offers).toMatchObject({
      price: "0",
      availability: "https://schema.org/InStock",
    });
    expect(node.downloadUrl).toEqual(Object.values(STORE_LINKS));
  });

  it("claims neither for the ?mode=live preview, which has no store links", () => {
    const node = application("live");
    expect(node.offers).not.toHaveProperty("availability");
    expect(node).not.toHaveProperty("downloadUrl");
  });
});
