// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import {
  BRAND_COLORS,
  BrandKitPage,
  LOGOS,
  SCREENSHOTS,
} from "./brand-kit-page";

vi.mock("next/navigation", () => ({
  usePathname: () => "/brand",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), "utf8");
const paths = (svg: string) =>
  [...svg.matchAll(/ d="([^"]+)"/g)].map(([, d]) => d);

it("lists colors the site itself uses", () => {
  const css = read("../index.css").toLowerCase();
  for (const [name, hex] of BRAND_COLORS) expect(css, name).toContain(hex);
});

it("offers the same mark as the site icon, in the listed colors", () => {
  const mark = paths(read("../app/icon.svg"));
  expect(mark.length).toBeGreaterThan(0);
  for (const { title, tile, files } of LOGOS) {
    const svg = files.find(([format]) => format === "SVG")?.[1];
    if (!svg) continue;
    const source = read(`../../public${svg}`);
    expect(paths(source), title).toEqual(mark);
    const [, ink] = tile.match(/text-\[(#[0-9a-f]{6})\]/) ?? [];
    expect(source, title).toContain(ink);
    expect(BRAND_COLORS.map(([, hex]) => hex)).toContain(ink);
  }
});

it("links only to files that exist", () => {
  const files = [
    ...LOGOS.flatMap((logo) => logo.files.map(([, href]) => href)),
    ...SCREENSHOTS.map(([, src]) => src),
  ];
  const html = renderToStaticMarkup(<BrandKitPage />);
  for (const file of files) {
    expect(html).toContain(`href="${file}"`);
    expect(
      existsSync(new URL(`../../public${file}`, import.meta.url)),
      file,
    ).toBe(true);
  }
});
