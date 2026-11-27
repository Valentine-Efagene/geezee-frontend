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

Host on **AWS Amplify** (or similar): set `NEXT_PUBLIC_API_URL` to the API Gateway URL and match **CORS** on the API stack to this site’s origin.

Product requirements: [docs/PRD.md](./docs/PRD.md).