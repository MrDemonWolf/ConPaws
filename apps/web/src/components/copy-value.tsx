"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

/** A value people paste elsewhere. The text stays selectable without a script. */
export function CopyValue({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const Icon = copied ? Check : Copy;

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access was refused. The value is on screen to copy by hand.
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${value}`}
        className="-ms-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 font-tech text-foreground text-sm hover:bg-muted"
      >
        <span className="select-text">{value}</span>
        <Icon aria-hidden="true" className="size-4 text-brand-ink" />
      </button>
      <span role="status" className="sr-only">
        {copied ? `Copied ${value}` : ""}
      </span>
    </>
  );
}
