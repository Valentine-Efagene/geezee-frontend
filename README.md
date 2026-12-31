# Geezee storefront

Next.js storefront for Geezee Hairs. Talks to the Geezee API over HTTP (`NEXT_PUBLIC_API_URL`).

## Local

```bash
cp .env.example .env.local
npm install
npm run dev
```

Default API: `http://localhost:30002` (`npm run dev:java`) or your deployed `NEXT_PUBLIC_API_URL`.

### Local UI + production API

Runs the local UI against the production API at `https://api.geezeehairs.com`. No local API required.

> **This reads and writes production data.** Orders, accounts and admin changes made from a local run are real.

```bash
npm run dev:live
```

Keep it on `http://localhost:3000`: the API's CORS rejects other local ports. To use another API, set `NEXT_PUBLIC_API_URL` in the environment or in `.env.development.live` (copy `.env.development.live.example`); the file wins if both are set.

## UAT tests

Browser journeys in [e2e/uat](./e2e/uat/README.md), each in its own folder with a `report.md`. Needs Docker Desktop with Kubernetes turned on, `kubectl`, `helm` and the API repo at `../api`.

```bash
npm run uat
```

## Deploy

Host on **AWS Amplify** (app `geezee-frontend`, `d25g2ul96gjuuh`).

1. **`NEXT_PUBLIC_API_URL`** — set in **Amplify → Environment variables** (app or branch). No trailing slash. Redeploy after changes (Next bakes `NEXT_PUBLIC_*` at build time). Production: **`https://api.geezeehairs.com`** (see `cd ../api && npm run sls:info` for the raw API Gateway URL).
2. **`NEXT_PUBLIC_SITE_URL`** — canonical storefront origin (no trailing slash) for Open Graph, sitemap, and robots. Required for custom domains; on Amplify default hosting the build falls back to `https://{AWS_BRANCH}.{AWS_APP_ID}.amplifyapp.com` when this is unset.
3. **CORS** — the API Serverless config must include this site’s Amplify origin (e.g. `https://dev.d25g2ul96gjuuh.amplifyapp.com`).

When the API URL changes, sync Amplify from the API repo runbook: [database/infra/aws/README.md](../database/infra/aws/README.md#storefront-amplify--next_public_api_url) (uses `serverless info` + `aws amplify update-app`).

## UX / caching

- **Top progress bar** — `NavigationProgress`: track + fill on client navigations (hidden when idle).
- **Catalog data** — `fetch(…, { next: { revalidate: 30 } })` in `lib/catalog.ts` for time-based ISR. Optional per-route `loading.tsx` (e.g. `/shop`) shows a shell while Server Components load. [Next 16.3 ISR](https://nextjs.org/blog/next-16-3#better-incremental-static-regeneration-isr) adds instant shells + background prerender when you upgrade and enable Cache Components.

Product requirements: [docs/PRD.md](./docs/PRD.md).