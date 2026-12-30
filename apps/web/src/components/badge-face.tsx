import { CompassPaw } from "@conpaws/ui/components/compass-paw";
import { cn } from "@conpaws/ui/lib/utils";
import { limitBadgeName } from "./badge-name";

/** Montserrat is wide, so longer names step down to stay on the card. */
function nameSize(length: number) {
  if (length <= 9) return "text-[42px]";
  if (length <= 14) return "text-[34px]";
  if (length <= 21) return "text-[28px]";
  return "text-[22px]";
}

/**
 * The badge card face. Pure presentation, no handlers.
 * Laid out like a printed con badge: art, the name, then a strip with the
 * badge type and number. Portrait 3:4, 320 × 427 CSS pixels at full size.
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
    <div className="relative flex aspect-[3/4] w-full flex-col overflow-hidden rounded-[22px] bg-background text-center font-display shadow-[0_28px_48px_-24px_rgb(0_0_0/0.55),0_2px_6px_rgb(0_0_0/0.2)]">
      <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-hidden bg-gradient-to-b from-background to-secondary pt-7 text-foreground">
        {/* The punched slot shows the section behind the card. */}
        <div className="-translate-x-1/2 absolute top-[12px] left-1/2 h-[10px] w-[76px] rounded-full bg-[var(--area)] shadow-[inset_0_2px_3px_rgb(0_0_0/0.45)]" />
        <CompassPaw className="h-[124px] w-[124px] text-brand" />
        <p className="font-bold text-[22px] leading-none tracking-[-0.01em]">
          ConPaws
        </p>
        {/* Shine sweep on hover. `group-[:hover]`, not `group-hover`, so a tap
            plays it on a touch screen too. */}
        <div className="pointer-events-none absolute inset-0 after:absolute after:inset-y-[-20%] after:left-0 after:w-[45%] after:bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.16),transparent)] after:transform-[translateX(-130%)_skewX(-18deg)] motion-safe:group-[:hover]/badge:after:animate-badge-shine" />
      </div>

      {/* `wrap-anywhere` because the name is free text and may have no spaces. */}
      <div className="flex min-h-[116px] items-center justify-center bg-card px-5 py-4">
        <p
          className={cn(
            "wrap-anywhere text-balance leading-[1.12] tracking-[-0.02em]",
            nameSize(badgeName.length),
            typed
              ? "font-bold text-card-foreground"
              : "font-medium text-muted-foreground",
          )}
        >
          {badgeName}
        </p>
      </div>

      <div className="flex items-center justify-between px-5 py-3 font-semibold text-foreground text-sm">
        <span>Beta tester</span>
        <span className="tabular-nums">No. {badgeNumber}</span>
      </div>
    </div>
  );
}
