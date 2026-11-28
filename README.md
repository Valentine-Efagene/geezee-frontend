# Geezee storefront

Next.js storefront for Geezee Hairs. Talks to the Geezee API over HTTP (`NEXT_PUBLIC_API_URL`).

## Local

```bash
cp .env.example .env.local
npm install
npm run dev
```

Default API: `http://localhost:30001` (k8s port-forward or local Nest).

## Deploy

Host on **AWS Amplify** (or similar).

1. **`NEXT_PUBLIC_API_URL`** — API Gateway base URL (no trailing slash). Committed dev default lives in `.env.production`; override per branch in **Amplify → Environment variables** if needed. Redeploy after changes (Next bakes `NEXT_PUBLIC_*` at build time).
2. **CORS** — the API Serverless config must include this site’s Amplify origin (e.g. `https://dev.d25g2ul96gjuuh.amplifyapp.com`).

Dev API (current): `https://e092i7xtzi.execute-api.us-east-1.amazonaws.com`

Product requirements: [docs/PRD.md](./docs/PRD.md).