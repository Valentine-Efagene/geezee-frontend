# One wig in several colours — UAT report

The owner adds a second colour with its own price, stock and photos. Shoppers find it by colour, see the right photos, and the colour stays with it from the bag to the order.

_Written by [`colour-options.spec.ts`](./colour-options.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (7 of 7 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 11.0 s |
| **Command** | `npm run uat -- colour-options` |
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

    S1["✅ 1 Setup: Put one jet black wig in the shop, in two lengths"]:::setup
    S2["✅ 2 Owner: Adds mocha brown in the same lengths, with its own price and stock"]:::pass
    S3["✅ 3 Owner: Says which colour each photo shows, and saves"]:::pass
    S4["✅ 4 Shopper: Switches colour on the product page: the photos, price and stock follow, and the length stays"]:::pass
    S5["✅ 5 Shopper: Filters the shop by mocha brown and lands on that colour"]:::pass
    S6["✅ 6 Shopper: Buys it. The bag, checkout and order all name the colour"]:::pass
    S7["✅ 7 Owner: Sees the colour and its photo on the order"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one jet black wig in the shop, in two lengths | ✅ | 0.1 s |
| 2 | Owner | Adds mocha brown in the same lengths, with its own price and stock | ✅ | 2.6 s |
| 3 | Owner | Says which colour each photo shows, and saves | ✅ | 1.4 s |
| 4 | Shopper | Switches colour on the product page: the photos, price and stock follow, and the length stays | ✅ | 0.4 s |
| 5 | Shopper | Filters the shop by mocha brown and lands on that colour | ✅ | 0.5 s |
| 6 | Shopper | Buys it. The bag, checkout and order all name the colour | ✅ | 4.2 s |
| 7 | Owner | Sees the colour and its photo on the order | ✅ | 0.8 s |
