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

Host on **AWS Amplify** (app `geezee-frontend`, `d25g2ul96gjuuh`).

1. **`NEXT_PUBLIC_API_URL`** — set in **Amplify → Environment variables** (app or branch). No trailing slash. Redeploy after changes (Next bakes `NEXT_PUBLIC_*` at build time). Get the current API URL with `npm run sls:info -w api` (dev stage) after deploy.
2. **CORS** — the API Serverless config must include this site’s Amplify origin (e.g. `https://dev.d25g2ul96gjuuh.amplifyapp.com`).

Update Amplify when the API Gateway URL changes:

```bash
# App-wide (all branches)
aws amplify update-app --app-id d25g2ul96gjuuh --region us-east-1 \
  --environment-variables "NEXT_PUBLIC_API_URL=https://YOUR_API.execute-api.us-east-1.amazonaws.com"

# Or per branch
aws amplify update-branch --app-id d25g2ul96gjuuh --branch-name dev --region us-east-1 \
  --environment-variables "NEXT_PUBLIC_API_URL=https://YOUR_API.execute-api.us-east-1.amazonaws.com"
```

Then trigger a new build in the Amplify console (or push a commit).

Product requirements: [docs/PRD.md](./docs/PRD.md).