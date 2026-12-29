# Browsing the shop — UAT report

A shopper finds a wig by range, texture, price or search, on a laptop and on a phone, and always knows what is available.

_Written by [`shop-browsing.spec.ts`](./shop-browsing.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (16 of 16 steps) |
| **Date** | 2026-12-25 |
| **Duration** | 11.9 s |
| **Command** | `npm run uat -- shop-browsing` |
| **Stack** | Chromium, production web build, real API, throwaway Postgres 16, stand-in Paystack, email and photo storage |
| **Screenshots and trace** | `npx playwright show-report` (after a failed run) |

**Legend:** ✅ passed · ❌ failed · ⏳ not run · blue = setup, not part of acceptance

## Journey flow

```mermaid
flowchart TD
    classDef pass fill:#d1fae5,stroke:#059669,color:#064e3b
    classDef fail fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
    classDef pending fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef setup fill:#dbeafe,stroke:#2563eb,color:#1e3a8a

    S1["✅ 1 Setup: Stock the shop with five pieces, one of them a draft"]:::setup
    S2["✅ 2 Shopper: Opens the shop and sees four pieces, not the draft"]:::pass
    S3["✅ 3 Shopper: Filters by texture"]:::pass
    S4["✅ 4 Shopper: Filters by lace size"]:::pass
    S5["✅ 5 Shopper: Filters to pieces that are coming soon"]:::pass
    S6["✅ 6 Shopper: Sorts by price, lowest first, with unpriced pieces last"]:::pass
    S7["✅ 7 Shopper: Gets a clear message when nothing matches"]:::pass
    S8["✅ 8 Shopper: Uses the filter sheet on a phone without a misleading count"]:::pass
    S9["✅ 9 Shopper: Searches by name and opens the result"]:::pass
    S10["✅ 10 Shopper: Leaves search by clicking the logo"]:::pass
    S11["✅ 11 Shopper: Is told when search cannot reach the shop, and can retry"]:::pass
    S12["✅ 12 Shopper: Opens a piece whose first length is sold out and lands on one that is not"]:::pass
    S13["✅ 13 Shopper: Switches to a length with less stock and the quantity follows"]:::pass
    S14["✅ 14 Shopper: Opens a piece in a new window and the loading bar does not hang on the first one"]:::pass
    S15["✅ 15 Shopper: Follows a dead link and sees a not-found page"]:::pass
    S16["✅ 16 Shopper: Reads the policies without seeing unfinished text"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12 --> S13 --> S14 --> S15 --> S16
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Stock the shop with five pieces, one of them a draft | ✅ | 0.3 s |
| 2 | Shopper | Opens the shop and sees four pieces, not the draft | ✅ | 0.4 s |
| 3 | Shopper | Filters by texture | ✅ | 0.5 s |
| 4 | Shopper | Filters by lace size | ✅ | 0.4 s |
| 5 | Shopper | Filters to pieces that are coming soon | ✅ | 0.3 s |
| 6 | Shopper | Sorts by price, lowest first, with unpriced pieces last | ✅ | 0.4 s |
| 7 | Shopper | Gets a clear message when nothing matches | ✅ | 0.2 s |
| 8 | Shopper | Uses the filter sheet on a phone without a misleading count | ✅ | 0.7 s |
| 9 | Shopper | Searches by name and opens the result | ✅ | 0.9 s |
| 10 | Shopper | Leaves search by clicking the logo | ✅ | 0.8 s |
| 11 | Shopper | Is told when search cannot reach the shop, and can retry | ✅ | 0.8 s |
| 12 | Shopper | Opens a piece whose first length is sold out and lands on one that is not | ✅ | 0.3 s |
| 13 | Shopper | Switches to a length with less stock and the quantity follows | ✅ | 0.7 s |
| 14 | Shopper | Opens a piece in a new window and the loading bar does not hang on the first one | ✅ | 0.4 s |
| 15 | Shopper | Follows a dead link and sees a not-found page | ✅ | 0.2 s |
| 16 | Shopper | Reads the policies without seeing unfinished text | ✅ | 3.8 s |
