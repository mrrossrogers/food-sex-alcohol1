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

## Hosted preview

Only Vercel Preview on codex/last-24-hours can accept hosted submissions. All other hosted builds remain read-only. Require Vercel deployment protection before connecting the database. Scope DECLARATIONS_DATABASE_URL (pooled Neon connection to declarations in fsa-declarations-preview) and DECLARATIONS_REVIEW_KEY (at least 32 random characters, held only by reviewers) to that preview branch. Redeploy after setting them. Never use the journal DATABASE_URL. The initial migration db/declarations.sql is already applied on the dedicated preview database.

Open /last-24-hours/review and enter the reviewer key. The key stays in page memory until Lock or navigation. Reports sort first. Approve only content appropriate for the invited preview group. Hide removes a post from the feed. Reject keeps a declined entry out of the feed. Both retain the stored record. Each moderation decision records the action and time without copying the text. The shared key does not identify individual reviewers. Refresh after another reviewer acts.

Pause submissions to stop intake while keeping reports open. The board also pauses intake at 100 pending posts. To disconnect, remove the branch variables, redeploy and retire any older enabled previews. Preview consent does not cover publishing to production. Restrict access to invited testers and clear their data after the pilot under the agreed retention policy. No email, analytics or journal records are involved.
