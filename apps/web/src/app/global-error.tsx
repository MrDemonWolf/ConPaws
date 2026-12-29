"use client";

/**
 * Last-resort error boundary. Replaces the root layout entirely, so it must
 * render its own <html> and <body>.
 *
 * Deliberately styled inline rather than through the design system: this is
 * the page that shows when something in the root layout failed, and that
 * includes the case where the stylesheet or a provider is what broke. Reaching
 * for the same CSS that may have just failed would risk an unstyled white
 * page, which is the exact outcome this file exists to prevent.
 *
 * The landing page mounts an animated badge and a client-side count fetch, so
 * a crash here is realistic rather than theoretical.
 */

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html
      lang="en"
      style={{
        backgroundColor: "var(--gx-background, #080f20)",
        colorScheme: "dark",
      }}
    >
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: "24px",
          background: "var(--gx-background, #080f20)",
          color: "var(--gx-foreground, #e2e8f0)",
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
          lineHeight: 1.6,
        }}
      >
        <style>{`
          :root {
            --gx-background: #080f20;
            --gx-foreground: #e2e8f0;
            --gx-card: #111c33;
            --gx-border: #8597b5;
            --gx-muted: #bcc8da;
            --gx-ring: #90ddfc;
            --gx-edge: #ffbe5c;
          }
          @media (prefers-color-scheme: light) {
            :root {
              --gx-background: #f7fafd;
              --gx-foreground: #0f172a;
              --gx-card: #ffffff;
              --gx-border: #64748b;
              --gx-muted: #435066;
              --gx-ring: #0d4d8c;
              --gx-edge: #a86200;
              color-scheme: light !important;
            }
          }
          .gx-btn:hover { filter: brightness(1.1); }
          .gx-btn:focus-visible { outline: 2px solid var(--gx-ring); outline-offset: 3px; }
        `}</style>

        <main
          className="gx-card"
          style={{
            maxWidth: "34rem",
            width: "100%",
            background: "var(--gx-card, #111c33)",
            border: "1px solid var(--gx-border, #8597b5)",
            borderRadius: "18px",
            padding: "40px 32px",
            textAlign: "center",
          }}
        >
          <p
            className="gx-muted"
            style={{
              margin: 0,
              fontSize: "11px",
              letterSpacing: "0.3em",
              textTransform: "uppercase",
              color: "var(--gx-muted, #bcc8da)",
            }}
          >
            Something broke
          </p>

          <h1
            style={{
              margin: "12px 0 0",
              fontSize: "clamp(26px, 5vw, 36px)",
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
            }}
          >
            This page didn&rsquo;t load
          </h1>

          <p
            className="gx-muted"
            style={{
              margin: "16px auto 0",
              maxWidth: "44ch",
              fontSize: "15px",
              color: "var(--gx-muted, #bcc8da)",
            }}
          >
            The problem is on our side, not yours. Trying again usually works —
            if it doesn&rsquo;t, the site itself is having a bad day.
          </p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              justifyContent: "center",
              marginTop: "28px",
            }}
          >
            <button
              type="button"
              onClick={reset}
              className="gx-btn"
              style={{
                appearance: "none",
                border: "2px solid var(--gx-edge, #ffbe5c)",
                cursor: "pointer",
                borderRadius: "12px",
                background: "#ffbe5c",
                color: "#291700",
                padding: "12px 24px",
                fontSize: "16px",
                fontWeight: 700,
              }}
            >
              Try again
            </button>
            <a
              href="/"
              className="gx-btn"
              style={{
                borderRadius: "12px",
                border: "2px solid var(--gx-border, #8597b5)",
                color: "inherit",
                textDecoration: "none",
                padding: "12px 24px",
                fontSize: "16px",
                fontWeight: 700,
              }}
            >
              Go home
            </a>
          </div>

          {error.digest ? (
            <p
              className="gx-muted"
              style={{
                margin: "26px 0 0",
                fontSize: "12px",
                color: "var(--gx-muted, #bcc8da)",
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              }}
            >
              Reference: {error.digest}
            </p>
          ) : null}
        </main>
      </body>
    </html>
  );
}
