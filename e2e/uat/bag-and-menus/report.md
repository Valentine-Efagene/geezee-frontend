# Home page, bag and menus — UAT report

A shopper gets around from the home page, menus and footer, and can change their mind about the bag.

_Written by [`bag-and-menus.spec.ts`](./bag-and-menus.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (9 of 9 steps) |
| **Date** | 2026-12-31 |
| **Duration** | 19.1 s |
| **Command** | `npm run uat -- bag-and-menus` |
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

    S1["✅ 1 Setup: Put two wigs in the shop, one with only two left"]:::setup
    S2["✅ 2 Shopper: Sees the pieces on the home page and opens one"]:::pass
    S3["✅ 3 Shopper: Adds both and cannot ask for more than are in stock"]:::pass
    S4["✅ 4 Shopper: Finds the same bag after closing the tab"]:::pass
    S5["✅ 5 Shopper: Lowers one, removes the other, then empties the bag"]:::pass
    S6["✅ 6 Shopper: Sees prices in another currency, and back in naira"]:::pass
    S7["✅ 7 Shopper: Closes the currency list with Escape, and by clicking elsewhere"]:::pass
    S8["✅ 8 Shopper: Every link in the menu and footer opens a real page"]:::pass
    S9["✅ 9 Shopper: Follows old policy addresses and lands on the right policy"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put two wigs in the shop, one with only two left | ✅ | 0.1 s |
| 2 | Shopper | Sees the pieces on the home page and opens one | ✅ | 1.4 s |
| 3 | Shopper | Adds both and cannot ask for more than are in stock | ✅ | 1.5 s |
| 4 | Shopper | Finds the same bag after closing the tab | ✅ | 0.4 s |
| 5 | Shopper | Lowers one, removes the other, then empties the bag | ✅ | 0.5 s |
| 6 | Shopper | Sees prices in another currency, and back in naira | ✅ | 0.5 s |
| 7 | Shopper | Closes the currency list with Escape, and by clicking elsewhere | ✅ | 0.4 s |
| 8 | Shopper | Every link in the menu and footer opens a real page | ✅ | 8.8 s |
| 9 | Shopper | Follows old policy addresses and lands on the right policy | ✅ | 4.6 s |
