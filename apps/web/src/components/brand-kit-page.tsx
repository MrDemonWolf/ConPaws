import { CompassPaw } from "@conpaws/ui/components/compass-paw";
import { Check, Download, X } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { CopyValue } from "@/components/copy-value";
import { PageLead, PageShell, PageTitle } from "@/components/page-shell";
import { getMessages } from "@/i18n";

const sections = [
  ["logo", "Logo"],
  ["colors", "Colors"],
  ["type", "Type"],
  ["screenshots", "Screenshots"],
  ["name", "Name and facts"],
] as const;

/** Every logo file is drawn from src/app/icon.svg; the app icon is the app's own. */
export const LOGOS = [
  {
    title: "On light backgrounds",
    tile: "bg-white text-[#0a1633]",
    files: [
      ["SVG", "/brand/conpaws-mark-navy.svg"],
      ["PNG", "/brand/conpaws-mark-navy.png"],
    ],
  },
  {
    title: "On dark backgrounds",
    tile: "bg-[#0a1633] text-[#0faced]",
    files: [
      ["SVG", "/brand/conpaws-mark-blue.svg"],
      ["PNG", "/brand/conpaws-mark-blue.png"],
    ],
  },
  {
    title: "App icon",
    tile: "bg-muted",
    files: [["PNG", "/brand/conpaws-app-icon.png"]],
  },
] as const;

/** The site's own values from src/index.css. brand-kit-page.test.tsx compares them. */
export const BRAND_COLORS = [
  ["Logo Blue", "#0faced", "The logo and artwork on dark backgrounds."],
  ["Navy", "#0a1633", "Dark backgrounds, the footer and the badge."],
  ["Wolf Smoke", "#0d2a56", "Raised areas on navy."],
  ["Deep Blue", "#0d4d8c", "Links and accent text on white."],
  ["Sky Blue", "#3aaee3", "Artwork in the dark theme."],
  ["Frost", "#90ddfc", "Links and accent text on navy."],
  ["Ice", "#eff7ff", "Light sections."],
  ["Amber", "#ffb84a", "The button to press, and nothing else."],
] as const;

export const SCREENSHOTS = [
  ["Browse", "/brand/conpaws-browse.png", 1206, 2622],
  ["Reminders", "/brand/conpaws-reminders.png", 1206, 2622],
  ["Lock Screen", "/brand/conpaws-lock-screen.png", 1206, 2622],
  ["Apple Watch", "/brand/conpaws-apple-watch.png", 416, 496],
] as const;

const facts = [
  ["What it is", "A schedule app for furry conventions that works offline"],
  ["Where it runs", "iPhone and Android, with Apple Watch and widgets"],
  ["Status", "In development, free at launch"],
  ["Made by", "MrDemonWolf, Inc."],
] as const;

const SUMMARY =
  "ConPaws is an app for furry conventions, in development for iPhone and Android. Star events, set reminders and check what’s next, even without a signal.";

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="border-border border-t py-12"
    >
      <h2 id={`${id}-title`} className="font-bold text-2xl sm:text-3xl">
        {title}
      </h2>
      {children}
    </section>
  );
}

function DownloadLink({
  href,
  file = "",
  name,
  format,
}: {
  href: string;
  /** The saved name, when the one in the address says too little. */
  file?: string;
  name: string;
  format: string;
}) {
  return (
    <a
      href={href}
      download={file}
      className="inline-flex min-h-11 items-center gap-2 font-medium text-brand-ink underline underline-offset-4 hover:decoration-2"
    >
      <Download aria-hidden="true" className="size-4 shrink-0" />
      <span>
        {format}
        <span className="sr-only">: {name}</span>
      </span>
    </a>
  );
}

const card =
  "landing-block flex flex-col overflow-hidden rounded-2xl border border-border";

/** For conventions, press and fans. Tokens and component rules live in Notion. */
export function BrandKitPage() {
  return (
    <PageShell messages={getMessages("en")}>
      <header className="pt-12 pb-8">
        <PageTitle>ConPaws brand kit</PageTitle>
        <PageLead>
          Logos, colors and screenshots for conventions, press and anyone
          sharing ConPaws.
        </PageLead>
        <nav
          aria-label="On this page"
          className="mt-6 flex flex-wrap gap-x-6 gap-y-1"
        >
          {sections.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="inline-flex min-h-11 min-w-11 items-center text-brand-ink underline-offset-4 hover:underline"
            >
              {label}
            </a>
          ))}
        </nav>
      </header>

      <Section id="logo" title="Logo">
        <ul className="mt-8 grid gap-4 sm:grid-cols-3">
          {LOGOS.map(({ title, tile, files }) => (
            <li key={title} className={card}>
              <div
                className={`grid h-40 place-items-center border-border border-b sm:h-48 ${tile}`}
              >
                {title === "App icon" ? (
                  <Image
                    src={files[0][1]}
                    alt=""
                    width={96}
                    height={96}
                    className="size-24 max-w-4/5 rounded-[22%]"
                  />
                ) : (
                  <CompassPaw className="size-24 max-w-4/5" />
                )}
              </div>
              <div className="p-5">
                <h3 className="font-bold text-lg">{title}</h3>
                <div className="flex flex-wrap gap-x-6">
                  {files.map(([format, href]) => (
                    <DownloadLink
                      key={href}
                      href={href}
                      name={`${title}, logo file`}
                      format={format}
                    />
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          {(
            [
              [
                "Do",
                Check,
                [
                  "Leave space around the logo, at least half its width.",
                  "Pick the version that stands out from the background.",
                  "Make it at least 24 pixels wide.",
                ],
              ],
              [
                "Don’t",
                X,
                [
                  "Stretch, crop, rotate or redraw it.",
                  "Change its colors or add shadows and outlines.",
                  "Put it on a busy photo.",
                ],
              ],
            ] as const
          ).map(([title, Icon, rules]) => (
            <div key={title}>
              <h3 className="font-bold text-lg">{title}</h3>
              <ul className="mt-3 grid gap-3 text-muted-foreground">
                {rules.map((rule) => (
                  <li key={rule} className="flex gap-3">
                    <Icon
                      aria-hidden="true"
                      className="mt-1 size-4 shrink-0 text-brand-ink"
                    />
                    {rule}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="colors" title="Colors">
        <p className="mt-3 max-w-[60ch] text-muted-foreground leading-relaxed">
          Blue is the brand. Amber marks the one button to press.
        </p>
        <ul className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(min(100%,max(8rem,25%-0.75rem)),1fr))] gap-4">
          {BRAND_COLORS.map(([name, hex, use]) => (
            <li key={hex} className={card}>
              <div
                aria-hidden="true"
                className="h-20 border-border border-b sm:h-24"
                style={{ backgroundColor: hex }}
              />
              <div className="p-4 sm:p-5">
                <h3 className="font-bold text-lg">{name}</h3>
                <CopyValue value={hex} />
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {use}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="type" title="Type">
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className={`${card} p-6`}>
            <p className="font-bold text-4xl tracking-tight">Montserrat</p>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Headings and body text.
            </p>
          </div>
          <div className={`${card} p-6`}>
            <p className="font-tech text-4xl tracking-tight">Roboto Mono</p>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Times, badge numbers and short labels.
            </p>
          </div>
        </div>
        <p className="mt-4 text-muted-foreground text-sm">
          Both are free from Google Fonts.
        </p>
      </Section>

      <Section id="screenshots" title="Screenshots">
        <p className="mt-3 max-w-[60ch] text-muted-foreground leading-relaxed">
          The app is still in development, so screens can change. The convention
          and events are made up.
        </p>
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {SCREENSHOTS.map(([name, src, width, height]) => (
            <li key={src} className={card}>
              <div className="grid h-72 grid-rows-[minmax(0,1fr)] place-items-center border-border border-b bg-muted p-4 lg:h-96">
                <Image
                  src={src}
                  alt=""
                  width={width}
                  height={height}
                  className="h-auto max-h-full w-auto max-w-full rounded-xl"
                />
              </div>
              <div className="p-4">
                <h3 className="font-bold">{name}</h3>
                <DownloadLink
                  href={src}
                  file={`conpaws-${name.toLowerCase().replaceAll(" ", "-")}.png`}
                  name={`${name} screenshot`}
                  format="PNG"
                />
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="name" title="Name and facts">
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <div>
            <p className="max-w-[48ch] leading-relaxed">
              Write <strong>ConPaws</strong>: one word, with a capital C and a
              capital P.
            </p>
            <h3 className="mt-8 font-bold text-lg">In one paragraph</h3>
            <p className="mt-3 max-w-[48ch] text-muted-foreground leading-relaxed">
              {SUMMARY}
            </p>
          </div>
          <dl className="grid content-start">
            {facts.map(([term, detail]) => (
              <div
                key={term}
                className="grid gap-1 border-border border-t py-4 sm:grid-cols-[9rem_1fr] sm:gap-4"
              >
                <dt className="font-bold">{term}</dt>
                <dd className="text-muted-foreground">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-10 max-w-[60ch] text-muted-foreground text-sm leading-relaxed">
          Use these files to talk about ConPaws and its official website. Don’t
          suggest that we endorse you, and don’t alter the logo. For any other
          use, ask MrDemonWolf, Inc. first at{" "}
          <a
            href="mailto:hello@conpaws.com"
            className="text-brand-ink underline underline-offset-2"
          >
            hello@conpaws.com
          </a>
          .
        </p>
      </Section>
    </PageShell>
  );
}
