# Search engines, sharing and browser safety — UAT report

The parts of the site nobody clicks on, but Google, WhatsApp previews and browsers depend on.

_Written by [`launch-checks.spec.ts`](./launch-checks.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (6 of 6 steps) |
| **Date** | 2027-01-01 |
| **Duration** | 4.3 s |
| **Command** | `npm run uat -- launch-checks` |
| **Stack** | Chromium, production web build, real API and Postgres 16 in Kubernetes, stand-in Paystack, email and photo storage |
| **Screenshots and trace** | `npx playwright show-report` (after a failed run) |

**Legend:** ✅ passed · ❌ failed · ⏳ not run · blue = setup, not part of acceptance

## Journey flow

```mermaid
flowchart TD
    classDef pass fill:#d1fae5,stroke:#059669,color:#064e3b
    classDef fail fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
    classDef pending fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef setup fill:#dbeafe,stroke:#2563eb,color:#1e3a8a

    S1["✅ 1 Setup: Put one wig on sale and leave one as a draft"]:::setup
    S2["✅ 2 Shopper: Gets pages that other sites cannot frame, over a connection that stays secure"]:::pass
    S3["✅ 3 Shopper: Shares a product and the preview has a name, description, picture and price"]:::pass
    S4["✅ 4 Shopper: Can find the shop on Google, but not the dashboard, checkout or drafts"]:::pass
    S5["✅ 5 Shopper: Gets a real 404 for a page or draft that is not public"]:::pass
    S6["✅ 6 Shopper: Cannot open any owner screen or read owner data without signing in"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig on sale and leave one as a draft | ✅ | 0.1 s |
| 2 | Shopper | Gets pages that other sites cannot frame, over a connection that stays secure | ✅ | 0.3 s |
| 3 | Shopper | Shares a product and the preview has a name, description, picture and price | ✅ | 0.5 s |
| 4 | Shopper | Can find the shop on Google, but not the dashboard, checkout or drafts | ✅ | 0.1 s |
| 5 | Shopper | Gets a real 404 for a page or draft that is not public | ✅ | 0.6 s |
| 6 | Shopper | Cannot open any owner screen or read owner data without signing in | ✅ | 1.9 s |
