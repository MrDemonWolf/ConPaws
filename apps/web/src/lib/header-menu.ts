// Shared by the language and theme menus in the site header. They live outside
// both components because one renders on the server and the other in the
// browser. Sizes are in px so enlarged text does not also inflate the bar.

/** The round button in the header that opens a menu. */
export const menuTrigger = [
  "relative grid size-[44px] cursor-pointer list-none place-items-center rounded-full transition-[background-color] duration-120 ease-[ease] hover:bg-muted [&::-webkit-details-marker]:hidden",
  // The shared summary rule in globals.css pulls the ring inside. It is
  // unlayered, so only an important utility can push it back out.
  "focus-visible:outline-offset-2!",
  // The parent selector matches the weight of :hover, so open wins over hover.
  "[[open]>&]:bg-[color-mix(in_srgb,var(--brand-ink)_12%,var(--popover))]",
].join(" ");

/** The menu's panel. It hangs from the header's inner row, not from the button,
    so it lines up with the page edge and stays inside the viewport. */
export const menuPanel =
  "site-menu absolute end-(--site-gutter) top-[calc(100%+8px)] z-menu rounded-[16px] border motion-safe:in-open:origin-top-right motion-safe:in-open:animate-menu-enter";

/** One choice in a menu. */
export const menuRow =
  "flex min-h-[44px] items-center justify-between rounded-[10px] px-[12px] py-[8px] transition-[background-color] duration-120 ease-[ease]";

export const menuRowIdle =
  "hover:bg-[color-mix(in_srgb,var(--foreground)_10%,var(--popover))]";

/** The current choice: a tint and a check mark drawn from two borders. */
export const menuRowCurrent =
  "bg-[color-mix(in_srgb,var(--brand-ink)_12%,var(--popover))] after:me-[4px] after:h-[13px] after:w-[7px] after:shrink-0 after:transform-[translateY(-2px)_rotate(45deg)] after:border-current after:border-r-2 after:border-b-2";
