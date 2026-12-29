"use client";

import { useEffect, useRef, useState } from "react";

import { BadgeFace } from "./badge-face";

/**
 * The badge number shown until (or unless) a real count arrives.
 *
 * 0001 is deliberate and literal: the person looking at the page is the
 * founding badge. It is the fallback, not a placeholder to be "fixed" — the
 * page must claim something true when the count is unavailable, and 0000 would
 * assert that nobody has signed up.
 */
const BADGE_NUMBER = 1;
const BADGE_DIGITS = 4;

/**
 * One strap: ribbed fabric with the wordmark printed down it. Both straps pivot
 * from the SAME point, the centre just under the ring, so they meet at the clip
 * and splay upward in a V, the way a real lanyard does. `origin-bottom` makes
 * the shared pivot work: the bottom edge stays put and only the top swings out.
 */
const STRAP =
  "absolute bottom-[16px] left-1/2 flex h-[560px] w-[26px] origin-bottom -translate-x-1/2 items-center justify-center overflow-hidden rounded-[3px] bg-[repeating-linear-gradient(90deg,rgb(255_255_255/0.06)_0px,rgb(255_255_255/0.06)_1px,transparent_1px,transparent_3px)] bg-card [box-shadow:inset_0_0_0_1px_rgb(0_0_0/0.45),0_2px_8px_rgb(0_0_0/0.45)]";
const STRAP_PRINT =
  "whitespace-nowrap font-tech text-[7px] text-primary/85 uppercase tracking-[0.35em] [writing-mode:vertical-rl]";

/**
 * Static badge assembly: fabric straps, metal clip, one swing on arrival and a
 * pointer tilt.
 *
 * Entirely decorative — `aria-hidden` is applied by the <Badge> wrapper. The
 * name is a visual echo of form state, never its source.
 */
export function BadgeCard({ name }: { name: string }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const frame = useRef<number>(0);
  const [motionOk, setMotionOk] = useState(false);
  const [arrived, setArrived] = useState(false);
  const lanyardRef = useRef<HTMLDivElement>(null);

  // Real confirmed signups, once they arrive. Null until then, and null
  // forever if the count cannot be established — see /api/waitlist/count,
  // which answers null rather than 0 so an outage never reads as "nobody
  // signed up". Fetched client-side on purpose: the page itself stays static
  // and cacheable, and a number this decorative must not delay first paint.
  const [confirmed, setConfirmed] = useState<number | null>(null);

  const badgeNumber = String(confirmed ?? BADGE_NUMBER).padStart(
    BADGE_DIGITS,
    "0",
  );

  useEffect(() => {
    setMotionOk(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const lanyard = lanyardRef.current;
    if (!lanyard) return;
    // One swing as the badge arrives. Nothing loops while someone types.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setArrived(true);
        observer.disconnect();
      },
      { threshold: 0.4 },
    );
    observer.observe(lanyard);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/waitlist/count", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { count?: number | null } | null) => {
        if (typeof body?.count === "number" && body.count > 0) {
          setConfirmed(body.count);
        }
      })
      .catch(() => {
        // Keep the fallback number. A badge is not worth surfacing an error.
      });

    return () => controller.abort();
  }, []);

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!motionOk || !cardRef.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = (event.clientX - rect.left) / rect.width - 0.5;
    const dy = (event.clientY - rect.top) / rect.height - 0.5;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      if (cardRef.current) {
        cardRef.current.style.transform = `rotateY(${dx * 14}deg) rotateX(${dy * -12}deg)`;
      }
    });
  }

  function onPointerLeave() {
    cancelAnimationFrame(frame.current);
    if (cardRef.current) {
      cardRef.current.style.transform = "rotateY(0deg) rotateX(0deg)";
    }
  }

  return (
    <div
      className="group/badge mx-auto flex w-full max-w-[288px] select-none flex-col items-center"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {/* Everything below swings together, hinged where the clip sits. */}
      <div
        ref={lanyardRef}
        className={`flex w-full max-w-[288px] origin-[50%_-30px] flex-col items-center ${arrived ? "motion-safe:animate-swing" : ""}`}
      >
        {/* ---- lanyard straps ----
            Anchored at the BOTTOM and much taller than their visible area, so
            their top ends always sit above the viewport edge — a strap that
            visibly ends mid-air reads as a rendering bug (and did, on mobile).
            The container height is what tunes how much lanyard shows. */}
        {/* pointer-events-none keeps the decorative straps from intercepting
            pointer input. At md–lg the nav row also has an opaque backdrop. */}
        {/* z-10 lifts the straps and clip above the card below. The card
            wrapper opens its own stacking context via `perspective`, so
            without this the clip can never overlap the badge and the lanyard
            reads as floating above a card it isn't attached to. */}
        {/* The waitlist section clips the tall straps at its top border.
            The mobile mask softens their start; its larger area keeps the
            ring and clip visible below this container. */}
        <div className="pointer-events-none relative z-10 h-[110px] w-full max-w-[300px] [mask-image:linear-gradient(to_bottom,transparent_0,black_60px)] [mask-repeat:no-repeat] [mask-size:100%_240%] md:h-[150px] md:[mask-image:none]">
          <div className={`-rotate-[13deg] ${STRAP}`}>
            <span className={STRAP_PRINT}>
              CONPAWS ✦ CONPAWS ✦ CONPAWS ✦ CONPAWS ✦ CONPAWS ✦ CONPAWS ✦
              CONPAWS ✦ CONPAWS ✦ CONPAWS ✦ CONPAWS ✦ CONPAWS ✦ CONPAWS
            </span>
          </div>
          <div className={`rotate-[13deg] ${STRAP}`}>
            <span className={STRAP_PRINT}>
              ✦ CONPAWS ✦ CONPAWS ✦ CONPAWS ✦ CONPAWS ✦ CONPAWS ✦ CONPAWS ✦
              CONPAWS ✦ CONPAWS ✦ CONPAWS ✦ CONPAWS ✦ CONPAWS ✦
            </span>
          </div>

          {/* Metal ring + clip where the straps meet.
              The clip hangs BELOW the container so its jaw covers the punched
              slot on the card face (which sits at top-[12px], 10px tall). The
              ring stays above the card; only the clip crosses onto it, which
              is what sells "threaded through the slot" rather than "resting
              on top of". */}
          <div className="-translate-x-1/2 absolute bottom-[-18px] left-1/2 flex flex-col items-center">
            <div className="h-[16px] w-[16px] rounded-full border-[2.5px] border-slate-400/80 bg-transparent shadow-[0_1px_3px_rgb(0_0_0/0.5)]" />
            <div className="-mt-[2px] h-[34px] w-[30px] rounded-[4px] border border-slate-500/60 bg-gradient-to-b from-slate-300 via-slate-400 to-slate-500 shadow-[inset_0_1px_1px_rgb(255_255_255/0.5),0_3px_6px_rgb(0_0_0/0.55)]">
              <div className="mx-auto mt-[8px] h-[3px] w-[14px] rounded-full bg-slate-600/70" />
            </div>
          </div>
        </div>

        {/* ---- the card, with pointer tilt ---- */}
        <div className="w-full max-w-[288px] [perspective:1100px]">
          <div
            ref={cardRef}
            className="transform-3d transition-[transform] duration-500 ease-out-soft will-change-transform"
          >
            <BadgeFace name={name} badgeNumber={badgeNumber} />
          </div>
        </div>
      </div>
    </div>
  );
}
