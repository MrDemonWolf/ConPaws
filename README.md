<p align="center"><img src="apps/web/public/brand/conpaws-app-icon.png" width="96" alt="ConPaws app icon: a blue paw print inside a compass rose on navy."></p>

<h1 align="center">ConPaws</h1>

<p align="center"><strong>Your furry convention schedule in your pocket and on your wrist, even when the hotel Wi-Fi drops.</strong></p>

<p align="center">
  In private testing for iPhone, iPad, Apple Watch and Android.<br>
  <a href="https://www.conpaws.com/#waitlist"><strong>Join the beta waitlist</strong></a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/app-preview/plan-dark.webp">
    <img src="apps/web/public/app-preview/plan.webp" width="29%" alt="My plan for Tuesday shows Fursuit Care 101 at 9:00 AM, back-to-back with Character Art 101, then 1 h 30 min free before Tabletop Games.">
  </picture>
  <img src="apps/web/public/app-preview/lock-screen.webp" width="29%" alt="iPhone Lock Screen with a ConPaws countdown: Neon Paw Dance on the Main Stage starts in 28:35, with a Stop button.">
  <img src="apps/web/public/app-preview/watch.webp" width="21%" alt="Apple Watch showing Neon Paw Dance starts in 29 min on the Main Stage at 11:15 PM.">
</p>

<p align="center"><em>App previews with a fictional convention schedule.</em></p>

## Made for the convention floor

- **Works with no signal.** Once a schedule is on your phone it stays there.
  Rooms, times and reminders keep working in a basement ballroom.
- **No account.** Skip the welcome screen and start planning. Your schedule
  and stars stay on your device, and you can save a backup file from Settings.
- **Spots clashes and breaks.** My plan marks saved panels that overlap or run
  back-to-back, and shows how long you have free between them.
- **Reminders that fit the walk.** Get a nudge 15 minutes before a panel, or
  pick a different lead time for each one.
- **Next panel at a glance.** Track a panel to put its countdown on the iPhone
  Lock Screen and Dynamic Island, or in an ongoing notification on Android.
  Add a home screen widget on iPhone, iPad or Android, or a Lock Screen widget
  on iPhone.
- **On your wrist.** The Apple Watch app counts down to your next panel and
  names the room. Complications put it on the watch face and in the Smart Stack.
- **The convention's clock.** Times follow the convention's time zone, so a
  flight across the country doesn't shift your Saturday.
- **Your language.** Pick from 23 languages and regional variants, such as
  Brazilian and European Portuguese.

## Plan your weekend

1. **Bring in the schedule.** Paste a Sched link, open an `.ics` file or
   download a published schedule from the ConPaws catalog. This step needs a
   connection, and so does refreshing a schedule later.
2. **Star the panels you want.** Browse by day and hour, then open My plan.
3. **Set a reminder** and head to the floor.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/app-preview/browse-dark.webp">
    <img src="apps/web/public/app-preview/browse.webp" width="29%" alt="Browse shows Tuesday's convention schedule with a filled star beside Fursuit Care 101.">
  </picture>
</p>

ConPaws isn't affiliated with Sched or any convention. Not in the app yet:
accounts, cloud sync, venue maps, Dealers Den listings and the paid ConPaws+
tier.

## Local development

Use Bun 1.4.4 and Node.js 22.13.1. Run these commands from the repository root.

```bash
bun install --frozen-lockfile
bun dev
```

This starts the website at `http://localhost:3001`, the private admin console
at `http://localhost:3003` and the Expo server for the native development build.

### Workspace checks

Use `bun run test` for Vitest. Bare `bun test` starts Bun's own test runner.

```bash
bun run test
bun check-types
bun lint
bun run security:audit
```

### Project layout

- [apps/native](apps/native) contains the Expo and React Native app, SQLite
  storage, widgets and Swift Apple Watch targets.
- [apps/web](apps/web) contains the Next.js website and waitlist.
- [apps/admin](apps/admin) is the private catalog editor.
- [apps/api](apps/api) serves the published catalog through a Cloudflare Worker.
- [packages](packages) contains shared catalog code, configuration, environment
  validation, infrastructure and web components.

## Contributing and support

Read [AGENTS.md](AGENTS.md) and the guide for the area you're changing.
Use the [pull request template](.github/pull_request_template.md) to explain
what changed and what you tested. For UI changes, include before and after
screenshots with fictional data.

Production deployments run only through GitHub Actions on `main` after CI.
Never deploy from a laptop.

[Contact ConPaws support](https://www.conpaws.com/support) for waitlist
questions or help with a beta build. For bugs, include your device, OS
version, app build and steps to reproduce.

## License

ConPaws is source-available under the **Business Source License 1.1** (see
[LICENSE](LICENSE)). Copyright © 2025-2026 MrDemonWolf, Inc.

- You may read, copy, modify and redistribute the code, and use it for
  non-production work such as testing and development.
- Before the Change Date, an individual may use the code in production for
  their own personal, non-commercial use on devices they control. Any other
  production use, including operating a service for another person or
  organization, free or paid, requires a separate license from
  MrDemonWolf, Inc.
- Each version converts to the **Apache License 2.0** four years after it is
  first publicly distributed under the BSL.

Versions published before this change keep the license in their own LICENSE
file, and anyone may still use them under it. The MIT license applied from
October 19 to November 25, 2025 and March 14 to August 24, 2026.
GPL-3.0-or-later followed. Commits from November 26, 2025 to March 13, 2026
have no LICENSE file.

**Names, logos and brand art are not licensed.** ConPaws, ConPaws+, and
MrDemonWolf are not registered trademarks. Nathanial Henniges owns
MrDemonWolf, Inc. in full and owns the MrDemonWolf, Inc. company name and
MrDemonWolf logo artwork. The names, logos, and brand artwork are excluded
from the source-code license. Forks must use a different name and logo.
They may say they are "based on ConPaws".
