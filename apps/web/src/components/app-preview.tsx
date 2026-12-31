"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export interface AppPreviewScreen {
  id: "browse" | "plan" | "reminders";
  title: string;
  /** What the picture shows, for people who cannot see it. */
  description: string;
}

interface AppPreviewProps {
  screens: readonly AppPreviewScreen[];
  label: string;
  note: string;
  id?: string;
}

function alignedSlide(scroller: HTMLElement): number {
  const edge = scroller.getBoundingClientRect().left;
  let best = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (let index = 0; index < scroller.children.length; index += 1) {
    const child = scroller.children.item(index);
    if (!(child instanceof HTMLElement)) continue;
    const distance = Math.abs(child.getBoundingClientRect().left - edge);
    if (distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  }
  return best;
}

function scrollToSlide(scroller: HTMLElement, index: number) {
  const slide = scroller.children.item(index);
  if (!(slide instanceof HTMLElement)) return;
  const delta =
    slide.getBoundingClientRect().left - scroller.getBoundingClientRect().left;
  if (Math.abs(delta) < 1) return;
  // The viewport classes pick smooth or instant from the motion preference. Not
  // scrollBy: that counts as a swipe, and swipes stop at every slide.
  scroller.scrollTo({ left: scroller.scrollLeft + delta });
}

function ScreenCapture({ screen }: { screen: AppPreviewScreen }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {(["light", "dark"] as const).map((theme) => (
        <Image
          key={theme}
          className={`pointer-events-none select-none object-cover object-top ${
            theme === "dark" ? "hidden dark:block" : "dark:hidden"
          }`}
          data-capture-theme={theme}
          src={`/app-preview/${screen.id}${theme === "dark" ? "-dark" : ""}.webp`}
          alt={screen.description}
          fill
          sizes="280px"
          draggable={false}
        />
      ))}
    </div>
  );
}

export function AppPreview({ screens, label, note, id }: AppPreviewProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const screen = screens[active] ?? screens[0];

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const sync = () => {
      const index = alignedSlide(scroller);
      const slide = scroller.children.item(index);
      if (!(slide instanceof HTMLElement)) return;
      const distance = Math.abs(
        slide.getBoundingClientRect().left -
          scroller.getBoundingClientRect().left,
      );
      if (distance > 2) return;
      setActive(index);
    };
    scroller.addEventListener("scroll", sync, { passive: true });
    scroller.addEventListener("scrollend", sync);
    return () => {
      scroller.removeEventListener("scroll", sync);
      scroller.removeEventListener("scrollend", sync);
    };
  }, []);

  if (!screen) return null;

  const select = (index: number, focusTab: boolean) => {
    const next = screens[index];
    if (!next) return;
    setActive(index);
    const scroller = scrollerRef.current;
    if (scroller) scrollToSlide(scroller, index);
    if (focusTab) document.getElementById(`preview-tab-${next.id}`)?.focus();
  };

  return (
    <section
      id={id}
      className="grid w-full min-w-0 justify-items-center"
      aria-label={label}
    >
      {/* A tall phone fills a short screen, so keep the screen tabs above it
          until the preview can sit beside the headline. */}
      <div className="grid w-[min(100%,18rem)] justify-items-center gap-[12px] [grid-template-areas:'tabs'_'panel'_'note'] md:[grid-template-areas:'panel'_'tabs'_'note']">
        {/* Automatic columns fill the short labels first, so when room runs out
            the longest one wraps between its words. Equal thirds split a word
            in 15 languages, and shrinking every tab alike split two in Finnish.
            With enlarged text on a phone, three labels cannot share a row. */}
        <div
          className="grid w-full grid-flow-col gap-[4px] [grid-area:tabs] [@media(max-width:19rem)]:grid-flow-row"
          role="tablist"
          aria-label={label}
        >
          {screens.map((item, index) => (
            <button
              key={item.id}
              id={`preview-tab-${item.id}`}
              type="button"
              role="tab"
              // The label's column stops at the button edge, so enlarged text
              // stays in. Focus needs `!` to beat the shared 2px outline.
              className="group/tab relative grid min-h-[44px] min-w-0 cursor-pointer grid-cols-1 content-center justify-items-center gap-[8px] rounded-[8px] px-[4px] pt-[8px] font-medium text-[0.8125rem] text-muted-foreground leading-[1.15] hover:text-foreground focus-visible:outline-3! focus-visible:outline-offset-3! aria-selected:font-semibold aria-selected:text-foreground"
              aria-selected={index === active}
              aria-controls="preview-panel"
              tabIndex={index === active ? 0 : -1}
              onClick={() => select(index, false)}
              onKeyDown={(event) => {
                const next =
                  event.key === "ArrowRight" || event.key === "ArrowDown";
                const previous =
                  event.key === "ArrowLeft" || event.key === "ArrowUp";
                if (!next && !previous) return;
                event.preventDefault();
                const delta = next ? 1 : -1;
                select((index + delta + screens.length) % screens.length, true);
              }}
            >
              <span className="wrap-break-word max-w-full">{item.title}</span>
              {/* High contrast modes drop background colors, so a border draws
                  the line there. */}
              <span
                aria-hidden="true"
                className="transform-[scaleX(0.5)] group-aria-selected/tab:transform-none block h-[4px] w-[32px] rounded-full bg-muted-foreground group-hover/tab:bg-foreground group-aria-selected/tab:bg-foreground motion-safe:[transition:transform_240ms_var(--ease-out-soft),background-color_160ms_ease] forced-colors:border-2"
              />
            </button>
          ))}
        </div>
        <div
          id="preview-panel"
          role="tabpanel"
          aria-labelledby={`preview-tab-${screen.id}`}
          className="w-full min-w-0 [grid-area:panel]"
        >
          {/* The bezel is near-black. On the dark navy hero it needs an edge. */}
          <div
            className="mx-auto w-full rounded-[2.1rem] border border-transparent bg-[#111111] p-[0.6rem] [box-shadow:0_20px_36px_-24px_rgb(0_0_0/50%)] dark:border-[rgb(255_255_255/18%)] dark:bg-[#1a1a1a] dark:[box-shadow:none]"
            data-phone-device=""
          >
            <div
              ref={scrollerRef}
              className="scrollbar-none flex w-full min-w-0 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-[1.5rem] bg-white motion-safe:scroll-smooth dark:bg-black [&::-webkit-scrollbar]:hidden"
              data-phone-clip=""
              tabIndex={-1}
            >
              {screens.map((item, index) => (
                <div
                  key={item.id}
                  className="relative aspect-1206/2622 min-w-0 shrink-0 basis-full snap-start snap-always"
                  aria-hidden={index === active ? undefined : true}
                >
                  <ScreenCapture screen={item} />
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="max-w-[28ch] text-center text-[0.8125rem] text-muted-foreground leading-[1.4] [grid-area:note]">
          {note}
        </p>
      </div>
    </section>
  );
}
