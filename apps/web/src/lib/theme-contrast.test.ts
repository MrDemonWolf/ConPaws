import { readFileSync } from "node:fs";
import { Badge } from "@conpaws/ui/components/badge";
import { buttonVariants } from "@conpaws/ui/components/button";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

const css = readFileSync(
  new URL("../../../../packages/ui/src/styles/globals.css", import.meta.url),
  "utf8",
);

type Rgb = [number, number, number];

function color(block: string, name: string): Rgb {
  const hex = [
    ...block.matchAll(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "gi")),
  ].at(-1)?.[1];
  if (!hex) throw new Error(`Missing --${name}`);
  const channel = (offset: number) =>
    Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
  return [channel(1), channel(3), channel(5)];
}

function luminance(channels: Rgb): number {
  const linear = (value: number) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  return (
    0.2126 * linear(channels[0]) +
    0.7152 * linear(channels[1]) +
    0.0722 * linear(channels[2])
  );
}

function contrast(first: Rgb, second: Rgb): number {
  const firstLight = luminance(first);
  const secondLight = luminance(second);
  return (
    (Math.max(firstLight, secondLight) + 0.05) /
    (Math.min(firstLight, secondLight) + 0.05)
  );
}

/** Hue in degrees, or null for a gray. Brand blues sit between 195 and 230. */
function hue([red, green, blue]: Rgb): number | null {
  const max = Math.max(red, green, blue);
  const spread = max - Math.min(red, green, blue);
  if (spread < 0.012) return null;
  if (max === red) return (60 * ((green - blue) / spread) + 360) % 360;
  if (max === green) return 60 * ((blue - red) / spread) + 120;
  return 60 * ((red - green) / spread) + 240;
}

/** The logo and Frost sit just under 200. A dark color there reads as teal. */
function expectBrandBlue(value: Rgb, name: string) {
  const degrees = hue(value);
  if (degrees === null) return;
  expect(degrees, name).toBeGreaterThanOrEqual(
    luminance(value) < 0.2 ? 205 : 195,
  );
  expect(degrees, name).toBeLessThanOrEqual(230);
}

/** WCAG 2.2: AAA text, and AA for edges, icons and focus rings. */
const TEXT = 7;
const EDGE = 3;

function expectVisibleFocus(theme: string) {
  const ring = color(theme, "ring");
  for (const surface of [
    "background",
    "card",
    "popover",
    "secondary",
    "muted",
    "accent",
  ]) {
    expect(
      contrast(ring, color(theme, surface)),
      surface,
    ).toBeGreaterThanOrEqual(3);
  }
}

const lightTheme = /:root\s*\{([\s\S]*?)\}/;
const darkTheme = /\.dark\s*\{([\s\S]*?)\}/;

it("keeps keyboard focus visible on admin surfaces", () => {
  const adminCss = readFileSync(
    new URL("../../../admin/src/app/globals.css", import.meta.url),
    "utf8",
  );
  const shared = css.match(lightTheme)?.[1];
  const admin = adminCss.match(lightTheme)?.[1];
  if (!shared || !admin) throw new Error("Missing admin theme");
  expectVisibleFocus(`${shared}\n${admin}`);
});

describe.each([
  ["light", lightTheme],
  ["dark", darkTheme],
] as const)("shared web %s theme", (_, pattern) => {
  const block = css.match(pattern)?.[1];
  if (!block) throw new Error(`Missing theme: ${pattern}`);

  it("keeps keyboard focus visible on shared surfaces", () => {
    expectVisibleFocus(block);
  });

  it("keeps filled action labels above AA contrast", () => {
    for (const name of ["primary", "destructive"]) {
      expect(
        contrast(color(block, name), color(block, `${name}-foreground`)),
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("keeps destructive button hover labels above AA on page and card", () => {
    for (const surface of ["background", "card"]) {
      const backdrop = color(block, surface);
      const fill = color(block, "destructive");
      const hover: Rgb = [
        fill[0] * 0.9 + backdrop[0] * 0.1,
        fill[1] * 0.9 + backdrop[1] * 0.1,
        fill[2] * 0.9 + backdrop[2] * 0.1,
      ];
      expect(
        contrast(hover, color(block, "destructive-foreground")),
      ).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe.each([
  ["light", lightTheme, /html\.light\s*\{([\s\S]*?)\}/],
  ["dark", darkTheme, /html\.dark\s*\{([\s\S]*?)\}/],
] as const)("website %s surfaces", (_, sharedPattern, websitePattern) => {
  const websiteCss = readFileSync(
    new URL("../index.css", import.meta.url),
    "utf8",
  );
  const sharedTheme = css.match(sharedPattern)?.[1];
  const websiteTheme = websiteCss.match(websitePattern)?.[1];
  if (!sharedTheme || !websiteTheme) throw new Error("Missing website theme");
  const resolved = `${sharedTheme}\n${websiteTheme}`;

  it("uses only the brand blues, never teal, green or violet", () => {
    for (const name of [
      "background",
      "foreground",
      "card",
      "popover",
      "secondary",
      "muted",
      "muted-foreground",
      "accent",
      "border",
      "input",
      "ring",
    ]) {
      expectBrandBlue(color(resolved, name), name);
    }
  });

  it("keeps amber for the button to press", () => {
    for (const name of ["primary", "primary-edge", "primary-foreground"]) {
      const degrees = hue(color(resolved, name));
      expect(degrees, name).toBeGreaterThanOrEqual(30);
      expect(degrees, name).toBeLessThanOrEqual(42);
    }
  });

  it("keeps foreground pairs readable on page, raised and supporting surfaces", () => {
    for (const surface of [
      "background",
      "card",
      "popover",
      "secondary",
      "muted",
      "accent",
    ])
      for (const text of ["foreground", "muted-foreground"])
        expect(
          contrast(color(resolved, surface), color(resolved, text)),
        ).toBeGreaterThanOrEqual(TEXT);
  });

  it("keeps paired actions and semantic text readable on the website", () => {
    for (const name of ["primary", "destructive"])
      expect(
        contrast(color(resolved, name), color(resolved, `${name}-foreground`)),
      ).toBeGreaterThanOrEqual(TEXT);
    for (const surface of ["background", "card", "secondary", "muted"]) {
      const backdrop = color(resolved, surface);
      // Amber is pale, so its edge is what separates a button from the page.
      expect(
        contrast(color(resolved, "primary-edge"), backdrop),
        surface,
      ).toBeGreaterThanOrEqual(EDGE);
      expect(
        contrast(color(resolved, "destructive"), backdrop),
      ).toBeGreaterThanOrEqual(4.5);
      for (const name of ["primary", "destructive"]) {
        const fill = color(resolved, name);
        // The shared buttons fade their fill on hover, so that state is AA.
        const hover: Rgb = [
          fill[0] * 0.9 + backdrop[0] * 0.1,
          fill[1] * 0.9 + backdrop[1] * 0.1,
          fill[2] * 0.9 + backdrop[2] * 0.1,
        ];
        expect(
          contrast(hover, color(resolved, `${name}-foreground`)),
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("keeps input boundaries visible on page and card", () => {
    for (const surface of ["background", "card"])
      expect(
        contrast(color(resolved, surface), color(resolved, "input")),
      ).toBeGreaterThanOrEqual(EDGE);
  });

  it("keeps focus rings visible on page and supporting surfaces", () => {
    expectVisibleFocus(resolved);
  });

  it("keeps sticky header labels readable over light or dark scrolling content", () => {
    const header = readFileSync(
      new URL("../components/site-header.tsx", import.meta.url),
      "utf8",
    );
    const tint = header.match(/var\(--bar-tint,(\d+)%\)/)?.[1];
    if (!tint) throw new Error("Missing header tint");
    const opacity = Number(tint) / 100;
    const canvas = color(resolved, "background");
    for (const channel of [0, 1]) {
      const backdrop = canvas.map(
        (value) => value * opacity + channel * (1 - opacity),
      ) as Rgb;
      // Accent labels in the bar use --brand-ink, the same blue as the ring.
      for (const text of ["foreground", "muted-foreground", "ring"])
        expect(
          contrast(color(resolved, text), backdrop),
        ).toBeGreaterThanOrEqual(TEXT);
      expect(
        contrast(color(resolved, "ring"), backdrop),
      ).toBeGreaterThanOrEqual(EDGE);
    }
  });
});

it("uses the tested foreground pair for destructive Button and Badge", () => {
  expect(css).toContain(
    "--color-destructive-foreground: var(--destructive-foreground)",
  );
  expect(buttonVariants({ variant: "destructive" })).toContain(
    "text-destructive-foreground",
  );
  const badge = renderToStaticMarkup(
    createElement(Badge, { variant: "destructive" }, "Delete"),
  );
  expect(badge).toContain("text-destructive-foreground");
  expect(badge).not.toContain("text-white");
});

describe("dark website layers", () => {
  const websiteCss = readFileSync(
    new URL("../index.css", import.meta.url),
    "utf8",
  );
  const block = (pattern: RegExp) => {
    const match = websiteCss.match(pattern)?.[1];
    if (!match) throw new Error(`Missing ${pattern}`);
    return match;
  };
  const dark = block(/html\.dark\s*\{([\s\S]*?)\}/);
  const wash = color(dark, "wash");

  it("gets lighter from the header and footer up to menus", () => {
    expect(wash).toEqual(color(dark, "card"));
    const layers = ["chrome", "background", "card", "popover"].map((name) =>
      luminance(color(dark, name)),
    );
    expect(layers).toEqual([...layers].sort((a, b) => a - b));
    expect(new Set(layers).size).toBe(layers.length);
  });

  it("stops text at about 90% white", () => {
    const text = color(dark, "foreground");
    const white = (text[0] + text[1] + text[2]) / 3;
    expect(white).toBeGreaterThan(0.87);
    expect(white).toBeLessThan(0.93);
  });

  it("keeps text readable on the header and homepage cards", () => {
    for (const surface of [color(dark, "chrome"), wash])
      for (const text of [
        color(dark, "foreground"),
        color(dark, "muted-foreground"),
        color(dark, "brand-ink"),
      ])
        expect(contrast(text, surface)).toBeGreaterThanOrEqual(TEXT);
  });
});

describe.each(["light", "dark"] as const)("homepage %s sections", (theme) => {
  const websiteCss = readFileSync(
    new URL("../index.css", import.meta.url),
    "utf8",
  );
  const block = (selector: string) => {
    const start = websiteCss.indexOf(`${selector} {`);
    if (start === -1) throw new Error(`Missing ${selector}`);
    return websiteCss.slice(start, websiteCss.indexOf("}", start));
  };
  const page = block(`html.${theme}`);

  it.each(["blue"])("keeps text, fields and buttons clear on %s", (tone) => {
    const section = `${page}\n${block(`html.${theme} [data-tone="${tone}"]`)}`;
    for (const surface of ["area", "wash", "card"]) {
      const ground = color(section, surface);
      for (const text of [
        "foreground",
        "muted-foreground",
        "brand-ink",
        "destructive",
      ])
        expect(
          contrast(color(section, text), ground),
          `${text} on ${surface}`,
        ).toBeGreaterThanOrEqual(TEXT);
      for (const edge of ["input", "ring", "primary-edge"])
        expect(
          contrast(color(section, edge), ground),
          `${edge} on ${surface}`,
        ).toBeGreaterThanOrEqual(EDGE);
    }
  });

  it("keeps plain sections, other pages and menus readable", () => {
    for (const surface of ["background", "card", "wash", "popover"]) {
      const ground = color(page, surface);
      for (const text of ["foreground", "muted-foreground", "brand-ink"])
        expect(
          contrast(color(page, text), ground),
          `${text} on ${surface}`,
        ).toBeGreaterThanOrEqual(TEXT);
      // Menus hold no form fields, so only the focus ring applies there.
      for (const edge of surface === "popover"
        ? ["ring", "primary-edge"]
        : ["input", "ring", "primary-edge"])
        expect(
          contrast(color(page, edge), ground),
          `${edge} on ${surface}`,
        ).toBeGreaterThanOrEqual(EDGE);
    }
  });

  it("keeps the closing section readable and its button visible", () => {
    // The gradient only gets darker below its starting color.
    const section = `${page}\n${block('\n[data-tone="brand"]')}`;
    const ground = color(section, "area");
    for (const text of ["foreground", "muted-foreground"])
      expect(contrast(color(section, text), ground)).toBeGreaterThanOrEqual(
        TEXT,
      );
    for (const edge of ["primary", "ring"])
      expect(contrast(color(section, edge), ground)).toBeGreaterThanOrEqual(
        EDGE,
      );
  });

  it("keeps every section color a brand blue", () => {
    const scopes: [string, string[]][] = [
      [`html.${theme}`, ["brand", "brand-ink", "wash"]],
      [`html.${theme} [data-tone="blue"]`, ["area", "card", "wash"]],
      [
        '\n[data-tone="brand"]',
        ["area", "foreground", "muted-foreground", "ring"],
      ],
      [
        "@utility site-footer",
        ["background", "foreground", "muted-foreground", "border", "ring"],
      ],
    ];
    for (const [selector, names] of scopes)
      for (const name of names)
        expectBrandBlue(color(block(selector), name), `${selector} ${name}`);
  });

  it("keeps every line on the badge readable", () => {
    const badge = block("@utility badge-stage");
    for (const [text, surface] of [
      ["foreground", "background"],
      ["foreground", "secondary"],
      ["card-foreground", "card"],
      ["muted-foreground", "card"],
      ["card-foreground", "brand"],
    ] as const)
      expect(
        contrast(color(badge, text), color(badge, surface)),
        `${text} on ${surface}`,
      ).toBeGreaterThanOrEqual(TEXT);
  });

  it("keeps header links readable as sections scroll under the dark bar", () => {
    if (theme === "light") return;
    const tint = websiteCss.match(/--bar-tint: (\d+)%/)?.[1];
    if (!tint) throw new Error("Missing the homepage bar tint");
    const opacity = Number(tint) / 100;
    const bar = color(page, "chrome");
    const behind = [
      color(block("@utility section-area--hero"), "photo"),
      color(block('\n[data-tone="brand"]'), "area"),
      color(page, "primary"),
      // A headline is the brightest thing that slides under the bar.
      color(page, "foreground"),
      color(block('html.dark [data-tone="blue"]'), "wash"),
    ];
    for (const layer of behind) {
      const blended = bar.map(
        (value, index) => value * opacity + (layer[index] ?? 0) * (1 - opacity),
      ) as Rgb;
      for (const text of ["foreground", "brand-ink"])
        expect(
          contrast(color(page, text), blended),
          text,
        ).toBeGreaterThanOrEqual(TEXT);
    }
  });

  it("keeps hero text readable over the brightest navy", () => {
    if (theme === "light") return;
    const hero = block("@utility section-area--hero");
    const section = `${page}\n${block('html.dark [data-tone="blue"]')}`;
    for (const text of ["foreground", "muted-foreground", "brand-ink"])
      expect(
        contrast(color(section, text), color(hero, "photo")),
        text,
      ).toBeGreaterThanOrEqual(TEXT);
  });
});

it("keeps the navy footer readable in both themes", () => {
  const websiteCss = readFileSync(
    new URL("../index.css", import.meta.url),
    "utf8",
  );
  const start = websiteCss.indexOf("@utility site-footer {");
  if (start === -1) throw new Error("Missing site-footer");
  const footer = websiteCss.slice(start, websiteCss.indexOf("}", start));
  const ground = color(footer, "background");
  for (const text of ["foreground", "muted-foreground", "brand-ink"])
    expect(contrast(color(footer, text), ground), text).toBeGreaterThanOrEqual(
      TEXT,
    );
  expect(contrast(color(footer, "ring"), ground)).toBeGreaterThanOrEqual(EDGE);
});
