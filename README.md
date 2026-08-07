# Food Sex Alcohol — Astro Source

Complete Astro source for the Food Sex Alcohol Founding Edition, Issue No. 1.

## Technology

- Astro with static output
- React and TypeScript
- Tailwind CSS 4 through the Vite plugin
- Responsive editorial CSS
- Local production photography with no external image dependency
- Zero required environment variables

## Private editorial control room

The owner-only workflow is isolated at `/editorial`. Public publication routes remain prerendered; only the dashboard and its protected API routes use the Vercel server adapter.

Local development opens seeded preview records when owner credentials are absent. Production refuses access until these server-only environment variables are configured:

```text
FSA_OWNER_EMAIL
FSA_OWNER_PASSWORD
FSA_SESSION_SECRET
```

For durable editorial records, provision Neon Postgres through the Vercel Marketplace, set `DATABASE_URL`, and apply [`db/editorial-schema.sql`](db/editorial-schema.sql). Until that database is connected, dashboard decisions are explicitly labeled as session-only preview changes.

### Submission workflow

Open **Editorial control room → Submissions** to receive an article or pitch. Each entry is stored privately with the author contact, pitch, draft body, disclosure, and rights attestation. The owner can move it through `received → triage → needs-info/accepted/rejected`; accepted submissions can be converted into a new story record for reporting. The **Archive seeded examples** action hides the demo records without deleting their audit history, leaving a clean queue for real work.

The public repository contains only approved publishing fields. Contributor contact information, consent evidence, private boundaries, internal notes, and unpublished drafts belong in the private database.

## Run locally

```bash
npm install
npm run dev
```

Astro will print the local development URL.

## Verify a production build

```bash
npm run build
```

The static production site is written to `dist/`.

## Connect to your GitHub repository

1. Create a new empty repository at GitHub.
2. Unzip this project.
3. Upload everything inside the project folder to the repository root. Do not upload the enclosing ZIP.
4. Confirm GitHub shows `package.json`, `astro.config.mjs`, `src`, and `public` at the top level.
5. Commit the files to the `main` branch.

## Connect the GitHub repository to the existing Vercel project

1. Open the existing FSA project in Vercel.
2. Go to **Settings → Git**.
3. Choose **Connect Git Repository**.
4. Select the GitHub repository you created.
5. In **Settings → Build and Deployment**, confirm the framework is **Astro**.
6. Vercel should use `npm run build` and the `dist` output directory automatically.

After that, every push to the connected production branch creates a new Vercel deployment in the same project.

## Project structure

```text
src/
  components/Home.tsx     Interactive publication experience
  components/EditorialDashboard.tsx  Private editorial workflow
  data/editorial.ts        Typed seeded issue and story records
  lib/editorialAuth.ts     Signed owner session handling
  lib/editorialStore.ts    Neon-backed editorial storage boundary
  layouts/Layout.astro    Document shell and social metadata
  pages/index.astro       Homepage
  pages/editorial/        Owner-only dashboard route
  pages/api/editorial/    Protected workflow endpoints
  pages/404.astro         Custom not-found page
  styles/global.css       Complete editorial visual system
  styles/editorial.css    Dashboard visual system
public/
  images/                 Bundled editorial photography
db/
  editorial-schema.sql    Durable workflow schema and audit trail
astro.config.mjs          Astro, React and Tailwind configuration
package.json              Commands and dependencies
vercel.json               Vercel framework detection
```

Editorial director operating documents live in [`docs/editorial-directors`](docs/editorial-directors), including the shared FSA standard, Food/Sex/Alcohol director briefs, and the Buzz submission contract.

## Editing the publication

- Story titles, summaries, emotional framing and verdicts live in `src/components/Home.tsx`.
- The visual language and responsive layouts live in `src/styles/global.css`.
- Site title, description and social-sharing metadata live in `src/layouts/Layout.astro`.
Connected to Vercel for automatic deployments.
