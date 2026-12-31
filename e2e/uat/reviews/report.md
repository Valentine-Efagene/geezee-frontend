# Customer reviews — UAT report

Only someone who has received a wig can review it, with photos, and nothing goes up until the owner has read it.

_Written by [`reviews.spec.ts`](./reviews.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (9 of 9 steps) |
| **Date** | 2026-12-31 |
| **Duration** | 18.9 s |
| **Command** | `npm run uat -- reviews` |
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

    S1["✅ 1 Setup: Put one wig in the shop"]:::setup
    S2["✅ 2 Shopper: Sees no reviews yet, buys the wig, and cannot review it before it arrives"]:::pass
    S3["✅ 3 Owner: Marks it delivered"]:::pass
    S4["✅ 4 Shopper: Writes a review with a photo, after being reminded to choose the stars"]:::pass
    S5["✅ 5 Shopper: Does not see it in the shop before the owner has read it"]:::pass
    S6["✅ 6 Owner: Sees one to check on the overview, reads it and publishes it"]:::pass
    S7["✅ 7 Shopper: Reads it on the product page, marked as a verified buyer, without a surname"]:::pass
    S8["✅ 8 Owner: Takes it down again"]:::pass
    S9["✅ 9 Shopper: Is told, and changes it, which sends it back to be checked"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop | ✅ | 0.0 s |
| 2 | Shopper | Sees no reviews yet, buys the wig, and cannot review it before it arrives | ✅ | 3.6 s |
| 3 | Owner | Marks it delivered | ✅ | 4.1 s |
| 4 | Shopper | Writes a review with a photo, after being reminded to choose the stars | ✅ | 1.6 s |
| 5 | Shopper | Does not see it in the shop before the owner has read it | ✅ | 0.9 s |
| 6 | Owner | Sees one to check on the overview, reads it and publishes it | ✅ | 1.4 s |
| 7 | Shopper | Reads it on the product page, marked as a verified buyer, without a surname | ✅ | 4.8 s |
| 8 | Owner | Takes it down again | ✅ | 0.6 s |
| 9 | Shopper | Is told, and changes it, which sends it back to be checked | ✅ | 1.0 s |
