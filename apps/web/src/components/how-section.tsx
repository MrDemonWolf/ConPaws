import { cn } from "@conpaws/ui/lib/utils";
import Image from "next/image";
import type { ReactNode } from "react";
import { textLink } from "@/components/page-shell";
import type { Messages } from "@/i18n";

/** The capture behind each step. The second panel carries on where the first
    one is cut, down to a starred event and clear of the app's tab bar. */
const SHOTS = [
  { capture: "browse", position: "pt-[11%]" },
  { capture: "browse", position: "*:-translate-y-[39.3%]" },
  { capture: "reminders", position: "pt-[11%]" },
] as const;

const STEP_NUMBER = "font-semibold font-tech text-brand-ink text-xl";
const STEP_BODY = "mt-1.5 text-base text-muted-foreground leading-relaxed";

/** Part of a phone, cut off by the panel. The step beside it says what it
    shows, so the picture itself stays silent. */
function StepShot({ capture, position }: (typeof SHOTS)[number]) {
  return (
    <div
      aria-hidden="true"
      data-tone="blue"
      className={cn(
        "flex aspect-9/7 items-start justify-center overflow-hidden rounded-2xl border border-border bg-(--area)",
        position,
      )}
    >
      <div className="w-[79%] shrink-0 rounded-[2.1rem] border border-transparent bg-[#111111] p-[0.5rem] dark:border-[rgb(255_255_255/18%)] dark:bg-[#1a1a1a]">
        <div className="relative aspect-1206/2622 overflow-hidden rounded-[1.6rem]">
          {(["light", "dark"] as const).map((theme) => (
            <Image
              key={theme}
              className={theme === "dark" ? "hidden dark:block" : "dark:hidden"}
              src={`/app-preview/${capture}${theme === "dark" ? "-dark" : ""}.webp`}
              alt=""
              fill
              sizes="270px"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/** How ConPaws works: three steps for attendees, then one panel for the people
    who run a convention. */
export function HowSection({
  copy,
  note,
  heading,
}: {
  copy: Messages["how"];
  note: string;
  heading: ReactNode;
}) {
  return (
    <>
      {heading}
      <ol className="mt-8 grid gap-x-6 gap-y-10 lg:grid-cols-3">
        {copy.steps.map((step, index) => {
          const shot = SHOTS[index];
          return (
            <li
              key={step.title}
              className="grid content-start gap-6 sm:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] sm:items-center lg:grid-cols-1"
            >
              {shot ? <StepShot {...shot} /> : null}
              <div className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3">
                <span aria-hidden="true" className={STEP_NUMBER}>
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-bold text-lg sm:text-xl">{step.title}</h3>
                  <p className={`max-w-[44ch] ${STEP_BODY}`}>{step.body}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="mt-6 text-[0.8125rem] text-muted-foreground leading-[1.4]">
        {note}
      </p>

      <div
        id="organizers"
        className="landing-block mt-12 scroll-mt-6 rounded-2xl border border-border p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-3">
          <div>
            <h3 className="text-balance font-bold text-[clamp(1.375rem,1rem+1.25vw,1.875rem)] leading-tight">
              {copy.hosts.title}
            </h3>
            <p className="mt-3 max-w-[52ch] text-pretty text-base text-muted-foreground leading-relaxed">
              {copy.hosts.body}
            </p>
          </div>
          <a href="/support" className={textLink}>
            {copy.hosts.link}
          </a>
        </div>
        <ol className="mt-6 grid gap-x-6 gap-y-6 border-border border-t pt-6 lg:grid-cols-3">
          {copy.hosts.steps.map((step, index) => (
            <li
              key={step.title}
              className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3"
            >
              <span aria-hidden="true" className={STEP_NUMBER}>
                {index + 1}
              </span>
              <div>
                <h4 className="font-bold text-lg">{step.title}</h4>
                <p className={`max-w-[56ch] ${STEP_BODY}`}>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
