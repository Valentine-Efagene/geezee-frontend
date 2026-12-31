# When the shop's server is down — UAT report

Nobody sees a blank page, technical words or a false success, and everything works again afterwards.

_Written by [`outage.spec.ts`](./outage.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (7 of 7 steps) |
| **Date** | 2026-12-31 |
| **Duration** | 11.5 s |
| **Command** | `npm run uat -- outage` |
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

    S1["✅ 1 Setup: Put a wig in the shop"]:::setup
    S2["✅ 2 Shopper: Fills in checkout just before the server goes down"]:::pass
    S3["✅ 3 Owner: Is signed in when it happens"]:::pass
    S4["✅ 4 Shopper: Cannot pay, is told so plainly, and keeps the form and bag"]:::pass
    S5["✅ 5 Shopper: Opens the shop, a product and tracking, and gets a clear message on each"]:::pass
    S6["✅ 6 Owner: Gets a message on every dashboard screen, not a blank one"]:::pass
    S7["✅ 7 Shopper: Pays once it is back, without typing anything again"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put a wig in the shop | ✅ | 0.1 s |
| 2 | Shopper | Fills in checkout just before the server goes down | ✅ | 2.7 s |
| 3 | Owner | Is signed in when it happens | ✅ | 0.9 s |
| 4 | Shopper | Cannot pay, is told so plainly, and keeps the form and bag | ✅ | 0.2 s |
| 5 | Shopper | Opens the shop, a product and tracking, and gets a clear message on each | ✅ | 1.8 s |
| 6 | Owner | Gets a message on every dashboard screen, not a blank one | ✅ | 3.9 s |
| 7 | Shopper | Pays once it is back, without typing anything again | ✅ | 0.9 s |
