import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import * as launch from "@/content/launch";
import { getMessages } from "@/i18n";
import { LOCALES } from "@/i18n/config";
import { publishedLocales } from "@/i18n/routing";
import { SiteHeader } from "./site-header";

describe("site header", () => {
  it.each(LOCALES)(
    "renders a single pair of preferences outside the drawer in $code",
    ({ code, nativeName }) => {
      const messages = getMessages(code);
      const html = renderToStaticMarkup(
        <SiteHeader homePage locale={code} messages={messages} />,
      );
      expect(html).toContain("program-sky");
      expect(html.match(/data-lang-menu/g)).toHaveLength(1);
      expect(html.match(/data-theme-menu/g)).toHaveLength(1);
      expect(html).not.toContain("<select");
      expect(html.match(/data-locale=/g)).toHaveLength(
        publishedLocales().length,
      );
      expect(html).toContain(
        `data-locale="${code}" aria-current="true">${nativeName}</a>`,
      );
      const trigger = html.match(
        /<button[^>]*aria-haspopup="dialog"[^>]*>(.*?)<\/button>/,
      )?.[1];
      // Voice control needs the name to be the word people see on the button.
      expect(html).toContain(
        `aria-label="${messages.nav.menu}" aria-haspopup="dialog"`,
      );
      expect(trigger).toMatch(/^<svg .*<\/svg><span [^>]*>[^<]+<\/span>$/);
      expect(trigger).toContain(`>${messages.nav.menu}</span>`);
      expect(html.match(/<dialog[\s\S]*?<\/dialog>/)?.[0]).not.toMatch(
        /<select|data-lang-menu/,
      );
    },
  );

  it("shows the link row only in languages where it fits on one line", () => {
    const inline = publishedLocales().filter((code) =>
      renderToStaticMarkup(
        <SiteHeader homePage locale={code} messages={getMessages(code)} />,
      ).includes('data-links=""'),
    );
    expect(inline.sort()).toEqual(["en", "ko", "zh-CN", "zh-TW"]);
  });

  it("keeps the theme control without empty navigation or links to paused translations", () => {
    const paused = vi
      .spyOn(launch, "pausedMode", "get")
      .mockReturnValue("maintenance");
    try {
      const html = renderToStaticMarkup(
        <SiteHeader
          locale="en"
          messages={getMessages("en")}
          showWaitlist={false}
        />,
      );
      expect(html).toContain("data-theme-menu");
      expect(html).not.toMatch(/<dialog|data-lang-menu|program-sky|#waitlist/);
    } finally {
      paused.mockRestore();
    }
  });
});
