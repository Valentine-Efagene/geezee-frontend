# Browsing the shop — UAT report

A shopper finds a wig by range, texture, price or search, on a laptop and on a phone, and always knows what is available.

_Written by [`shop-browsing.spec.ts`](./shop-browsing.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (21 of 21 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 11.2 s |
| **Command** | `npm run uat -- shop-browsing` |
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

    S1["✅ 1 Setup: Stock the shop with five pieces, one of them a draft"]:::setup
    S2["✅ 2 Shopper: Opens the shop and sees four pieces, not the draft"]:::pass
    S3["✅ 3 Shopper: Filters by texture"]:::pass
    S4["✅ 4 Shopper: Filters by lace size"]:::pass
    S5["✅ 5 Shopper: Filters by length, then by a price range that no piece of that length meets"]:::pass
    S6["✅ 6 Shopper: Filters to pieces that are coming soon"]:::pass
    S7["✅ 7 Shopper: Sorts by price, lowest first, with unpriced pieces last"]:::pass
    S8["✅ 8 Shopper: Gets a clear message when nothing matches"]:::pass
    S9["✅ 9 Shopper: Uses the filter sheet on a phone without a misleading count"]:::pass
    S10["✅ 10 Shopper: Searches by name and opens the result"]:::pass
    S11["✅ 11 Shopper: Types a search and presses Enter to see the results as a page"]:::pass
    S12["✅ 12 Shopper: Is not left waiting when search never answers"]:::pass
    S13["✅ 13 Shopper: Leaves search by clicking the logo"]:::pass
    S14["✅ 14 Shopper: Is told when search cannot reach the shop, and can retry"]:::pass
    S15["✅ 15 Shopper: Opens a piece whose first length is sold out and lands on one that is not"]:::pass
    S16["✅ 16 Shopper: Switches to a length with less stock and the quantity follows"]:::pass
    S17["✅ 17 Setup: Someone else buys the last ones"]:::setup
    S18["✅ 18 Shopper: Reloads and sees at once that it has sold out"]:::pass
    S19["✅ 19 Shopper: Opens a piece in a new window and the loading bar does not hang on the first one"]:::pass
    S20["✅ 20 Shopper: Follows a dead link and sees a not-found page"]:::pass
    S21["✅ 21 Shopper: Reads the policies without seeing unfinished text"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12 --> S13 --> S14 --> S15 --> S16 --> S17 --> S18 --> S19 --> S20 --> S21
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Stock the shop with five pieces, one of them a draft | ✅ | 0.1 s |
| 2 | Shopper | Opens the shop and sees four pieces, not the draft | ✅ | 0.2 s |
| 3 | Shopper | Filters by texture | ✅ | 0.3 s |
| 4 | Shopper | Filters by lace size | ✅ | 0.3 s |
| 5 | Shopper | Filters by length, then by a price range that no piece of that length meets | ✅ | 0.8 s |
| 6 | Shopper | Filters to pieces that are coming soon | ✅ | 0.3 s |
| 7 | Shopper | Sorts by price, lowest first, with unpriced pieces last | ✅ | 0.3 s |
| 8 | Shopper | Gets a clear message when nothing matches | ✅ | 0.2 s |
| 9 | Shopper | Uses the filter sheet on a phone without a misleading count | ✅ | 1.0 s |
| 10 | Shopper | Searches by name and opens the result | ✅ | 0.8 s |
| 11 | Shopper | Types a search and presses Enter to see the results as a page | ✅ | 0.6 s |
| 12 | Shopper | Is not left waiting when search never answers | ✅ | 0.8 s |
| 13 | Shopper | Leaves search by clicking the logo | ✅ | 0.5 s |
| 14 | Shopper | Is told when search cannot reach the shop, and can retry | ✅ | 0.7 s |
| 15 | Shopper | Opens a piece whose first length is sold out and lands on one that is not | ✅ | 0.2 s |
| 16 | Shopper | Switches to a length with less stock and the quantity follows | ✅ | 0.4 s |
| 17 | Setup | Someone else buys the last ones | ✅ | 0.4 s |
| 18 | Shopper | Reloads and sees at once that it has sold out | ✅ | 0.2 s |
| 19 | Shopper | Opens a piece in a new window and the loading bar does not hang on the first one | ✅ | 0.3 s |
| 20 | Shopper | Follows a dead link and sees a not-found page | ✅ | 0.2 s |
| 21 | Shopper | Reads the policies without seeing unfinished text | ✅ | 2.1 s |
