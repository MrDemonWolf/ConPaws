import { PageLead, PageShell, PageTitle } from "@/components/page-shell";
import { CHANGELOG } from "@/content/changelog";
import { LAUNCH } from "@/content/launch";
import { getMessages } from "@/i18n";
import { actionButton } from "@/lib/action-button";
import { pageMetadata } from "@/lib/root-metadata";

export const metadata = pageMetadata({
  title: "App updates",
  description:
    CHANGELOG.length > 0
      ? "Read ConPaws release notes for new app features, fixes, and improvements."
      : "Check here for ConPaws release notes once they’re published. Join the beta waitlist for news about access.",
  path: "/updates",
});

export default function Updates() {
  return (
    <PageShell messages={getMessages("en")}>
      <section className="py-12">
        <PageTitle>Updates</PageTitle>
        <PageLead>
          Release notes for the app. New features, fixes, and improvements,
          collected in one place.
        </PageLead>
        {CHANGELOG.length === 0 ? (
          <div className="landing-block mt-8 max-w-[760px] rounded-2xl border border-border p-6">
            <h2 className="text-xl font-bold">
              Release notes are on their way
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Published release notes will appear here. For now, explore what
              ConPaws does
              {LAUNCH.mode === "waitlist" ? " and join the beta waitlist" : ""}.
            </p>
            <a href="/" className={actionButton({ className: "mt-6" })}>
              Explore ConPaws
            </a>
          </div>
        ) : (
          <div className="mt-8 grid max-w-[760px] gap-8">
            {CHANGELOG.map((entry) => (
              <article
                key={entry.version}
                className="landing-block rounded-2xl border border-border p-6"
              >
                <time
                  dateTime={entry.date}
                  className="text-sm text-muted-foreground"
                >
                  {entry.date}
                </time>
                <h2 className="mt-4 text-2xl font-bold">{entry.version}</h2>
                <ul className="mt-4 list-disc space-y-2 pl-6">
                  {entry.changes.map((change) => (
                    <li key={change}>{change}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}
