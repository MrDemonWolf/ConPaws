import { LockKeyhole, Smartphone, Watch } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import type { Messages } from "@/i18n";
import { Reveal } from "./reveal";

const icons = [Smartphone, LockKeyhole, Watch];

/** Both screens are black, so a thin metal edge (the first shadow on each
    device) shows where the case ends. */
const CASE = "relative overflow-hidden border-[#1f232b] bg-black";

/** The con weekend on the devices people already carry. The pictures are real
    simulator captures of the in-development app with fictional events. */
export function PocketSection({
  copy,
  note,
  heading,
}: {
  copy: Messages["pocket"];
  note: string;
  heading: ReactNode;
}) {
  return (
    <div className="grid items-center gap-[48px] md:grid-cols-[minmax(0,1fr)_auto] md:gap-[32px] min-[60rem]:gap-[64px]">
      <div>
        {heading}
        <ul className="mt-[32px] grid gap-[24px]">
          {copy.items.map((item, index) => {
            const Icon = icons[index] ?? Smartphone;
            return (
              <li
                key={item.title}
                className="grid grid-cols-[auto_minmax(0,1fr)] gap-[16px]"
              >
                <span className="grid size-[44px] place-items-center rounded-[12px] bg-[color-mix(in_srgb,var(--brand-ink)_12%,var(--background))] text-brand-ink">
                  <Icon aria-hidden="true" strokeWidth={1.75} />
                </span>
                <div>
                  <h3 className="font-bold text-lg sm:text-xl">{item.title}</h3>
                  <p className="mt-1.5 max-w-[40ch] text-base text-muted-foreground leading-relaxed">
                    {item.body}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <figure className="grid min-w-0 justify-items-center gap-[24px]">
        <Reveal>
          {/* The Watch overlaps the edge of the phone above its countdown, so
              both stay readable. Every size follows --kit, which keeps the pair
              the same at any width. */}
          <div className="relative w-(--kit) pe-[calc(var(--kit)*0.34)] [--kit:min(26rem,82vw)] md:[--kit:min(26rem,44vw)]">
            <div
              className={`rounded-[calc(var(--kit)*0.125)] border-[calc(var(--kit)*0.022)] aspect-1206/2622 [box-shadow:0_0_0_1px_#5b6474,0_24px_40px_-28px_rgb(0_0_0/55%)] ${CASE}`}
            >
              <Image
                src="/app-preview/lock-screen.webp"
                alt={copy.lockAlt}
                fill
                sizes="(min-width: 48rem) 280px, 60vw"
              />
            </div>
            {/* The ::before draws strap stubs above and below the case. */}
            <div className="before:-inset-y-[16%] absolute end-0 top-[26%] w-[42%] before:absolute before:inset-x-[17%] before:rounded-[14%] before:bg-[#2b303a]">
              <div
                className={`rounded-[26%] border-[calc(var(--kit)*0.02)] aspect-416/496 [box-shadow:0_0_0_1px_#5b6474,0_16px_32px_-12px_rgb(0_0_0/60%)] ${CASE}`}
              >
                <Image
                  src="/app-preview/watch.webp"
                  alt={copy.watchAlt}
                  fill
                  sizes="180px"
                />
              </div>
            </div>
          </div>
        </Reveal>
        <figcaption className="max-w-[28ch] text-center text-[0.8125rem] text-muted-foreground leading-[1.4]">
          {note}
        </figcaption>
      </figure>
    </div>
  );
}
