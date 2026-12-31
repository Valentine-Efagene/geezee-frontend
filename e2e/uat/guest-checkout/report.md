# Guest checkout — UAT report

A guest fills a bag, pays through Paystack and can look the order up later, even from another device.

_Written by [`guest-checkout.spec.ts`](./guest-checkout.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (12 of 12 steps) |
| **Date** | 2026-12-31 |
| **Duration** | 14.5 s |
| **Command** | `npm run uat -- guest-checkout` |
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

    S1["✅ 1 Setup: Put one wig in the shop with five in stock"]:::setup
    S2["✅ 2 Shopper: Adds two to the bag and sees the subtotal"]:::pass
    S3["✅ 3 Shopper: Tries to pay with an empty form and is taken to the first missing field"]:::pass
    S4["✅ 4 Shopper: Sees delivery and the full amount on the pay button"]:::pass
    S5["✅ 5 Shopper: Pays on Paystack and sees the order confirmed"]:::pass
    S6["✅ 6 Shopper: Finds the bag empty after paying"]:::pass
    S7["✅ 7 Shopper: Gets an email listing what they bought and where it is going"]:::pass
    S8["✅ 8 Shopper: Opens the order on another device, gives the phone number, and sees no personal details"]:::pass
    S9["✅ 9 Shopper: Buys the same thing again as a new order"]:::pass
    S10["✅ 10 Shopper: Cannot put more in the bag than the shop has"]:::pass
    S11["✅ 11 Setup: Someone else buys one while both are in the bag"]:::setup
    S12["✅ 12 Shopper: Is told why the order cannot go through"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop with five in stock | ✅ | 0.0 s |
| 2 | Shopper | Adds two to the bag and sees the subtotal | ✅ | 1.4 s |
| 3 | Shopper | Tries to pay with an empty form and is taken to the first missing field | ✅ | 0.2 s |
| 4 | Shopper | Sees delivery and the full amount on the pay button | ✅ | 1.3 s |
| 5 | Shopper | Pays on Paystack and sees the order confirmed | ✅ | 1.1 s |
| 6 | Shopper | Finds the bag empty after paying | ✅ | 0.3 s |
| 7 | Shopper | Gets an email listing what they bought and where it is going | ✅ | 0.4 s |
| 8 | Shopper | Opens the order on another device, gives the phone number, and sees no personal details | ✅ | 1.2 s |
| 9 | Shopper | Buys the same thing again as a new order | ✅ | 4.0 s |
| 10 | Shopper | Cannot put more in the bag than the shop has | ✅ | 1.5 s |
| 11 | Setup | Someone else buys one while both are in the bag | ✅ | 0.4 s |
| 12 | Shopper | Is told why the order cannot go through | ✅ | 1.8 s |
