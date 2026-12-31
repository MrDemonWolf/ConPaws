import { ArrowDown } from "lucide-react";
import type { CSSProperties } from "react";
import type { Messages } from "@/i18n";
import { actionButton } from "@/lib/action-button";
import { AppPreview, type AppPreviewScreen } from "./app-preview";

/** `!` beats the shared 2px outline. */
const FOCUS = "focus-visible:outline-3! focus-visible:outline-offset-3!";

function keepTogether(text: string) {
  const parts = text.split(/(Wi-Fi)/g);
  return parts.map((part) =>
    part === "Wi-Fi" ? (
      <span key={part} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/** Letters in the longest word that cannot wrap. Chinese and Japanese wrap
    anywhere, and index.css keeps Korean words whole. */
export function longestWord(text: string) {
  const words =
    text.match(/[\p{Script=Latin}\p{Script=Cyrillic}\p{M}\d.,!?’']+/gu) ?? [];
  return Math.max(1, ...words.map((word) => [...word].length));
}

export function LandingHero({
  messages,
  action,
  platforms,
  screens,
  previewLabel,
  previewNote,
}: {
  messages: Messages;
  action: string;
  platforms: string;
  screens: readonly AppPreviewScreen[];
  previewLabel: string;
  previewNote: string;
}) {
  const { hero } = messages;

  return (
    // 48rem (md) is 768px at the normal root size, so tablets and desktops put
    // the phone beside the headline. Enlarged text grows the rem, so the same
    // page stays stacked and the headline is not squeezed.
    <section
      className="relative grid grid-cols-1 items-start gap-[clamp(1.25rem,3vw,1.75rem)] pt-[clamp(1.75rem,5vw,3.5rem)] *:relative *:z-1 *:min-w-0 md:grid-cols-[minmax(0,1fr)_18rem] md:gap-x-[clamp(1.5rem,4vw,3.5rem)]"
      aria-labelledby="hero-title"
    >
      {/* The phone is taller than the text. Pull both text rows to the middle
          so the button stays with the sentence it belongs to. */}
      <div className="@container max-w-full md:col-start-1 md:row-start-1 md:self-end">
        {/* Sized from its own column, so the headline fits on a phone and beside
            the preview. --hero-word is the longest word in this language, in
            letters. A bold Montserrat letter averages under 0.7em, so a long
            compound shrinks the headline instead of splitting. Small phones and
            enlarged default fonts shrink towards 1.3rem before a long word
            splits. The longest compounds can still split at 200% text. */}
        <h1
          id="hero-title"
          className="tracking-[-0.03em] max-w-full text-balance font-extrabold text-[clamp(1.7rem,var(--hero-fit),4.5rem)] leading-[1.05] [--hero-fit:min(12.5cqi,calc(100cqi/(var(--hero-word,8)*0.7)))] md:text-[clamp(1.7rem,var(--hero-fit),3.5rem)] min-[75rem]:text-[clamp(1.7rem,var(--hero-fit),4.5rem)] [@media(max-width:22rem)]:text-[clamp(1.3rem,var(--hero-fit),1.7rem)]"
          style={
            {
              "--hero-word": longestWord(`${hero.title} ${hero.titleAccent}`),
            } as CSSProperties
          }
        >
          {keepTogether(hero.title)}{" "}
          <span className="text-brand-ink">
            {keepTogether(hero.titleAccent)}
          </span>
        </h1>
        <p className="mt-[clamp(1rem,2vw,1.5rem)] max-w-[42ch] text-pretty text-[clamp(1.05rem,2vw,1.25rem)] text-muted-foreground leading-[1.45]">
          {hero.body}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 md:col-start-1 md:row-start-2 md:self-start">
        {/* Enlarged browser text doubles the padding too. Give that room to the
            word. */}
        <a
          href="#waitlist"
          className={actionButton({
            className: `max-w-full py-[0.85rem] text-[1.125rem] transition-[filter] duration-180 ease-[ease] [@media(max-width:19rem)]:px-2 [@media(max-width:19rem)]:text-base ${FOCUS}`,
          })}
        >
          {action}
        </a>
        <p className="basis-full text-[0.875rem] text-muted-foreground">
          {platforms}
        </p>
        <a
          href="#inside"
          className={`inline-flex min-h-[48px] items-center justify-center gap-2 text-brand-ink text-sm underline-offset-4 hover:underline md:hidden ${FOCUS}`}
        >
          {hero.secondary}
          <ArrowDown aria-hidden="true" className="size-4" />
        </a>
      </div>
      <div className="w-full md:col-start-2 md:row-span-2 md:row-start-1">
        <AppPreview
          id="inside"
          screens={screens}
          label={previewLabel}
          note={previewNote}
        />
      </div>
    </section>
  );
}
