# Final declarations preview

Open /last-24-hours directly or use /last-24-hours?src=pdoom to open the composer on arrival. The campaign parameter is consumed once. Use the slashless URL. No homepage, sitemap, journal analytics or newsletter integration is required.

## Local moderation

Use Node 24. Install dependencies with npm ci. From the repository root in PowerShell, run

    $env:FSA_PREVIEW_DB = Join-Path $env:TEMP "fsa-local-preview.sqlite"
    npm run dev -- --host 127.0.0.1

Visit http://127.0.0.1:4321/last-24-hours and use fictional data. Use the same environment variable in a second shell. After the first page load, run

    node scripts/moderate.cjs queue
    node scripts/moderate.cjs approve ID
    node scripts/moderate.cjs respond ID "Your application has been filed."
    node scripts/moderate.cjs clear ID
    node scripts/moderate.cjs hide ID

Use the queue ID. Clear dismisses a report. Hide removes the declaration from the feed without deleting its record. Refresh after moderation. The browser cookie for likes is scoped to /api/declarations. Visitor replies are disabled.

## Verification and release limits

Run npm run build and, with Playwright resolvable and Chrome installed, node scripts/test-declarations.cjs. The test creates and removes a temporary SQLite database and starts its own loopback Astro server. The expected HTTP 400 exercises reserved alias handling.

Hosted builds always show labeled examples and a screen-only composer. They reject submissions. No live database, moderation service, email or tracking was connected. The noindex directive does not restrict access. Verify the hosting account, enable preview protection and test on real phones before inviting testers. To accept submissions outside development, provision a separate durable store, staff moderation, define removal and retention procedures and add abuse controls. Do not reuse editorial data or the journal mailing list.

To roll back the route, revert the integration commit or restore the prior deployment. No journal data migration is involved.
