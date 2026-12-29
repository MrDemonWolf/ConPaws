import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { getMessages } from "@/i18n";
import { AppPreview } from "./app-preview";
import { LandingHero, longestWord } from "./landing-hero";

vi.mock("next/image", () => ({
  default: ({
    fill,
    alt,
    src,
    className,
    ...props
  }: {
    fill?: boolean;
    alt: string;
    src: string;
    className?: string;
    "data-capture-theme"?: string;
  }) =>
    createElement("img", {
      alt,
      src,
      className,
      "data-capture-theme": props["data-capture-theme"],
      "data-fill": fill ? "true" : undefined,
    }),
}));

const screens = [
  {
    id: "browse" as const,
    title: "Browse",
    description: "Every panel.",
  },
  {
    id: "plan" as const,
    title: "My plan",
    description: "Your panels.",
  },
  {
    id: "reminders" as const,
    title: "Reminders",
    description: "A nudge.",
  },
];

describe("app preview", () => {
  it("renders one phone, the screen tabs, and both theme captures", () => {
    const html = renderToStaticMarkup(
      <AppPreview
        id="inside"
        label="App preview screens"
        note="In-development app preview. Fictional data."
        screens={screens}
      />,
    );
    expect(html).toContain('id="inside"');
    expect(html).toContain('data-phone-clip=""');
    expect(html).toContain('role="tablist"');
    expect(html).toContain('aria-selected="true"');
    expect(html).toContain(">Browse</span>");
    expect(html).toContain(">My plan</span>");
    expect(html).toContain(">Reminders</span>");
    expect(html).toContain('src="/app-preview/browse.webp"');
    expect(html).toContain('alt="Every panel."');
    expect(html).toContain('src="/app-preview/browse-dark.webp"');
    expect(html).toContain('src="/app-preview/plan.webp"');
    expect(html).toContain('src="/app-preview/reminders-dark.webp"');
    expect(html).toContain("In-development app preview. Fictional data.");
    expect(html.match(/data-phone-clip/g)).toHaveLength(1);
  });

  it("puts that phone in the hero instead of the sample schedule", () => {
    const messages = getMessages("en");
    const html = renderToStaticMarkup(
      <LandingHero
        messages={messages}
        action={messages.nav.joinWaitlist}
        platforms={messages.hero.platforms}
        screens={screens}
        previewLabel={messages.showcase.label}
        previewNote={messages.showcase.note}
      />,
    );
    expect(html).toContain("Your furry con weekend,");
    expect(html).toContain('href="#waitlist"');
    expect(html).toContain('href="#inside"');
    expect(html).toContain('id="inside"');
    expect(html).toContain("data-phone-clip");
    expect(html).not.toContain("Sample schedule");
    expect(html).not.toContain("<fieldset");
  });
});

describe("longestWord", () => {
  it("counts the longest word that cannot wrap", () => {
    expect(longestWord("Your con weekend, even when the Wi-Fi drops.")).toBe(8);
    expect(longestWord("Ditt konventprogram.")).toBe(15);
  });

  it("ignores Chinese and Japanese, which wrap anywhere", () => {
    expect(longestWord("为展会现场而生")).toBe(1);
    expect(longestWord("会場で使うために Wi-Fi")).toBe(2);
  });
});
