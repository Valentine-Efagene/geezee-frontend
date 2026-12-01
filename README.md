# Geezee storefront

Next.js storefront for Geezee Hairs. Talks to the Geezee API over HTTP (`NEXT_PUBLIC_API_URL`).

## Local

```bash
cp .env.example .env.local
npm install
npm run dev
```

Default API: `http://localhost:30001` (k8s port-forward or local Nest).

### Local UI + deployed dev API

No local API required — CORS on the `dev` stage already allows `http://localhost:3000`.

```bash
npm run dev:live
```

Uses `https://e092i7xtzi.execute-api.us-east-1.amazonaws.com` by default (override via `.env.development.live` from `.env.development.live.example`). After a new API deploy, update the URL from `npm run sls:info -w api`.

## Deploy

Host on **AWS Amplify** (app `geezee-frontend`, `d25g2ul96gjuuh`).

1. **`NEXT_PUBLIC_API_URL`** — set in **Amplify → Environment variables** (app or branch). No trailing slash. Redeploy after changes (Next bakes `NEXT_PUBLIC_*` at build time). Get the current API URL with `npm run sls:info -w api` (dev stage) after deploy.
2. **`NEXT_PUBLIC_SITE_URL`** — canonical storefront origin (no trailing slash) for Open Graph, sitemap, and robots. Required for custom domains; on Amplify default hosting the build falls back to `https://{AWS_BRANCH}.{AWS_APP_ID}.amplifyapp.com` when this is unset.
3. **CORS** — the API Serverless config must include this site’s Amplify origin (e.g. `https://dev.d25g2ul96gjuuh.amplifyapp.com`).

When the API URL changes, sync Amplify from the API repo runbook: [api/infra/aws/README.md](../api/infra/aws/README.md#storefront-amplify--next_public_api_url) (uses `serverless info` + `aws amplify update-app`).

## UX / caching

- **Top progress bar** — `NavigationProgress`: track + fill on client navigations (hidden when idle).
- **Catalog data** — `fetch(…, { next: { revalidate: 30 } })` in `lib/catalog.ts` for time-based ISR. Optional per-route `loading.tsx` (e.g. `/shop`) shows a shell while Server Components load. [Next 16.3 ISR](https://nextjs.org/blog/next-16-3#better-incremental-static-regeneration-isr) adds instant shells + background prerender when you upgrade and enable Cache Components.

Product requirements: [docs/PRD.md](./docs/PRD.md).