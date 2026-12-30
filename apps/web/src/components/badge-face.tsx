import { CompassPaw } from "@conpaws/ui/components/compass-paw";
import { cn } from "@conpaws/ui/lib/utils";
import Image from "next/image";
import { limitBadgeName } from "./badge-name";

/** Montserrat is wide, so longer names step down to stay on the card. */
function nameSize(length: number) {
  if (length <= 9) return "text-[42px]";
  if (length <= 14) return "text-[34px]";
  if (length <= 21) return "text-[28px]";
  return "text-[22px]";
}

/** Satin: a sheen on each side, clear of the text, and a shadow where it tucks
    under. */
const RIBBON =
  "mx-auto flex h-[34px] w-[86%] items-center justify-center bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.24)_10%,transparent_22%,transparent_78%,rgb(255_255_255/0.24)_90%,transparent)] font-bold text-sm uppercase tracking-[0.1em] shadow-[0_3px_5px_rgb(0_0_0/0.28),inset_0_5px_5px_-4px_rgb(0_0_0/0.45)]";

/** The con hotel at night: stars, a full moon and lit windows. */
function NightScene() {
  return (
    <svg
      viewBox="0 0 302 244"
      className="absolute inset-0 h-full w-full"
      preserveAspectRatio="xMidYMax slice"
      role="presentation"
    >
      <circle cx="188" cy="118" r="122" className="fill-brand/15" />
      <circle cx="188" cy="118" r="103" className="fill-brand" />
      <path
        d="M24 96h1M58 84h1M92 22h1M112 40h1M284 20h1M270 8h1M10 104h1M78 100h1M294 58h1"
        className="stroke-foreground"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M0 122h34v-14h26v136H0zM60 142h32v102H60zM240 150h26v-22h36v116h-62z"
        className="fill-secondary"
      />
      <path
        d="M8 132h5M20 132h5M8 144h5M42 118h5M42 130h5M20 156h5M42 142h5M68 152h5M80 152h5M80 164h5M274 140h5M288 140h5M288 152h5M274 164h5M250 162h5M288 176h5M250 186h5"
        className="stroke-brand"
        strokeWidth="6"
      />
    </svg>
  );
}

/**
 * The badge face. Pure presentation, no handlers.
 * Built like a furry con badge: a clear holder around a printed card with
 * mascot art, a large name and the badge type, then ribbons stuck underneath.
 *
 * `sampleName` fills the card until someone types. `badgeNumber` arrives padded
 * to four characters. badge-card fetches the count.
 */
export function BadgeFace({
  name,
  sampleName,
  badgeNumber = "0001",
}: {
  name: string;
  sampleName: string;
  badgeNumber?: string;
}) {
  const typed = limitBadgeName(name).trim();
  const badgeName = typed || sampleName;

  return (
    <div className="w-full text-center font-display drop-shadow-[0_16px_20px_rgb(0_0_0/0.22)]">
      {/* The clear holder. The clip covers the middle of its slot. */}
      <div className="relative z-10 overflow-hidden rounded-[18px] border border-(--holder-edge) bg-(--holder) p-[8px] pt-[32px] shadow-[0_6px_12px_-6px_rgb(0_0_0/0.4)]">
        <div className="-translate-x-1/2 absolute top-[12px] left-1/2 h-[10px] w-[76px] rounded-full bg-(--area) shadow-[inset_0_1px_3px_rgb(0_0_0/0.5)]" />

        <div className="flex h-[376px] flex-col overflow-hidden rounded-[10px] bg-background shadow-[0_1px_4px_rgb(0_0_0/0.35)]">
          <div className="relative min-h-0 flex-1 overflow-hidden bg-gradient-to-b from-secondary to-background">
            <NightScene />
            <Image
              className="absolute top-[16px] left-[30px] w-[264px] max-w-none"
              src="/badge-mascot.webp"
              alt=""
              width={760}
              height={962}
              draggable={false}
            />
            <div className="absolute top-[12px] left-[12px] flex flex-col items-center gap-1 text-foreground">
              <CompassPaw className="size-[38px]" />
              <p className="font-bold text-[15px] leading-none">ConPaws</p>
            </div>
          </div>

          {/* `wrap-anywhere` because the name is free text and may have no
              spaces. */}
          <div className="-mt-[14px] relative flex min-h-[112px] items-center justify-center bg-brand px-4 pt-6 pb-3 [clip-path:polygon(0_14px,100%_0,100%_100%,0_100%)] before:absolute before:inset-0 before:bg-card before:[clip-path:polygon(0_20px,100%_6px,100%_100%,0_100%)]">
            <p
              className={cn(
                "wrap-anywhere relative text-balance leading-[1.1] tracking-[-0.02em]",
                nameSize(badgeName.length),
                typed
                  ? "font-extrabold text-card-foreground"
                  : "font-semibold text-muted-foreground",
              )}
            >
              {badgeName}
            </p>
          </div>

          <div className="flex items-center justify-between px-4 py-2 font-bold text-[15px] text-foreground">
            <span>Attendee</span>
            <span className="tabular-nums">No. {badgeNumber}</span>
          </div>
        </div>

        {/* Light catching the plastic, and a sweep on hover. `group-[:hover]`,
            not `group-hover`, so a tap plays it on a touch screen too. */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.16)_0%,rgb(255_255_255/0.05)_24%,transparent_24.5%)] after:absolute after:inset-y-[-20%] after:left-0 after:w-[45%] after:bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.2),transparent)] after:transform-[translateX(-130%)_skewX(-18deg)] motion-safe:group-[:hover]/badge:after:animate-badge-shine" />
      </div>

      <p
        className={cn(
          RIBBON,
          "-mt-[3px] rotate-[-0.7deg] bg-brand text-card-foreground",
        )}
      >
        Beta tester
      </p>
      <p
        className={cn(RIBBON, "rotate-[0.6deg] bg-background text-foreground")}
      >
        Founding pack
      </p>
    </div>
  );
}
