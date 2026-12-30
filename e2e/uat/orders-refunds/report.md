# Orders and refunds — UAT report

The owner sees a paid order, refunds part of it, then the delivery, and the finance summary agrees.

_Written by [`orders-refunds.spec.ts`](./orders-refunds.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (11 of 11 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 13.3 s |
| **Command** | `npm run uat -- orders-refunds` |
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

    S1["✅ 1 Setup: Put one wig in the shop"]:::setup
    S2["✅ 2 Shopper: Buys it"]:::pass
    S3["✅ 3 Owner: Sees the order on the overview and opens it"]:::pass
    S4["✅ 4 Owner: Sends back ₦20,000 of the product, which waits for Paystack"]:::pass
    S5["✅ 5 Owner: Cannot send a second refund while the first is waiting"]:::pass
    S6["✅ 6 Setup: Paystack returns the ₦20,000"]:::setup
    S7["✅ 7 Owner: Sees the refund went through"]:::pass
    S8["✅ 8 Owner: Is stopped from refunding more than is left"]:::pass
    S9["✅ 9 Owner: Refunds the delivery only, and the product amount does not move"]:::pass
    S10["✅ 10 Owner: Sees ₦23,500 in refunds on the finance summary"]:::pass
    S11["✅ 11 Owner: Refunds the rest, and the order shows as refunded"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop | ✅ | 0.1 s |
| 2 | Shopper | Buys it | ✅ | 4.1 s |
| 3 | Owner | Sees the order on the overview and opens it | ✅ | 0.5 s |
| 4 | Owner | Sends back ₦20,000 of the product, which waits for Paystack | ✅ | 0.7 s |
| 5 | Owner | Cannot send a second refund while the first is waiting | ✅ | 0.7 s |
| 6 | Setup | Paystack returns the ₦20,000 | ✅ | 0.1 s |
| 7 | Owner | Sees the refund went through | ✅ | 0.6 s |
| 8 | Owner | Is stopped from refunding more than is left | ✅ | 0.7 s |
| 9 | Owner | Refunds the delivery only, and the product amount does not move | ✅ | 1.8 s |
| 10 | Owner | Sees ₦23,500 in refunds on the finance summary | ✅ | 0.4 s |
| 11 | Owner | Refunds the rest, and the order shows as refunded | ✅ | 2.0 s |
