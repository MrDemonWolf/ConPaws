import { cva } from "class-variance-authority";

/** The amber button. One per view: it marks the thing to press. */
export const actionButton = cva(
  "inline-flex items-center justify-center rounded-xl border-2 border-primary-edge bg-primary px-6 font-bold text-primary-foreground hover:brightness-110",
  {
    variants: {
      size: {
        default: "min-h-12 min-w-11",
        lg: "min-h-14 gap-2",
        xl: "py-4 text-lg leading-tight motion-safe:transition motion-safe:active:scale-[0.99]",
      },
    },
    defaultVariants: { size: "default" },
  },
);
