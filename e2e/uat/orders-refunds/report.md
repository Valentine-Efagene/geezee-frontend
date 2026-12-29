# Orders and refunds — UAT report

The owner sees a paid order, refunds part of it, then the delivery, and the finance summary agrees.

_Written by [`orders-refunds.spec.ts`](./orders-refunds.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (7 of 7 steps) |
| **Date** | 2026-12-25 |
| **Duration** | 13.2 s |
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
    S4["✅ 4 Owner: Refunds ₦20,000 of the product"]:::pass
    S5["✅ 5 Owner: Is stopped from refunding more than is left"]:::pass
    S6["✅ 6 Owner: Refunds the delivery only, and the product amount does not move"]:::pass
    S7["✅ 7 Owner: Sees ₦23,500 in refunds on the finance summary"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop | ✅ | 0.1 s |
| 2 | Shopper | Buys it | ✅ | 4.0 s |
| 3 | Owner | Sees the order on the overview and opens it | ✅ | 2.8 s |
| 4 | Owner | Refunds ₦20,000 of the product | ✅ | 1.4 s |
| 5 | Owner | Is stopped from refunding more than is left | ✅ | 1.2 s |
| 6 | Owner | Refunds the delivery only, and the product amount does not move | ✅ | 2.2 s |
| 7 | Owner | Sees ₦23,500 in refunds on the finance summary | ✅ | 0.7 s |
