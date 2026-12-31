# Orders and refunds — UAT report

The owner sees a paid order, refunds part of it, then the delivery, and the finance summary agrees.

_Written by [`orders-refunds.spec.ts`](./orders-refunds.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (15 of 15 steps) |
| **Date** | 2026-12-31 |
| **Duration** | 18.5 s |
| **Command** | `npm run uat -- orders-refunds` |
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
    S2["✅ 2 Shopper: Buys it"]:::pass
    S3["✅ 3 Owner: Sees the order on the overview and opens it"]:::pass
    S4["✅ 4 Owner: Starts a refund with no restocking fee suggested, and sees what can't be returned"]:::pass
    S5["✅ 5 Owner: Sets a restocking fee, finds it filled in on the refund, edits it, and sees each amount before sending"]:::pass
    S6["✅ 6 Owner: Sends back ₦20,000 of the product, which waits for Paystack"]:::pass
    S7["✅ 7 Owner: Cannot send a second refund while the first is waiting"]:::pass
    S8["✅ 8 Setup: Paystack returns the ₦20,000"]:::setup
    S9["✅ 9 Owner: Sees the refund went through"]:::pass
    S10["✅ 10 Owner: Is stopped from refunding more than is left"]:::pass
    S11["✅ 11 Owner: Refunds the delivery only, and the product amount does not move"]:::pass
    S12["✅ 12 Owner: Sees ₦23,500 in refunds on the finance summary"]:::pass
    S13["✅ 13 Setup: Paystack pays out, less its fee and the refunds"]:::setup
    S14["✅ 14 Owner: Sees refunds come off clearing, syncs the payout, and the bank shows what Paystack paid"]:::pass
    S15["✅ 15 Owner: Refunds the rest, and the order shows as refunded"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12 --> S13 --> S14 --> S15
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop | ✅ | 0.0 s |
| 2 | Shopper | Buys it | ✅ | 3.3 s |
| 3 | Owner | Sees the order on the overview and opens it | ✅ | 1.2 s |
| 4 | Owner | Starts a refund with no restocking fee suggested, and sees what can't be returned | ✅ | 0.8 s |
| 5 | Owner | Sets a restocking fee, finds it filled in on the refund, edits it, and sees each amount before sending | ✅ | 2.0 s |
| 6 | Owner | Sends back ₦20,000 of the product, which waits for Paystack | ✅ | 1.2 s |
| 7 | Owner | Cannot send a second refund while the first is waiting | ✅ | 1.1 s |
| 8 | Setup | Paystack returns the ₦20,000 | ✅ | 0.0 s |
| 9 | Owner | Sees the refund went through | ✅ | 1.2 s |
| 10 | Owner | Is stopped from refunding more than is left | ✅ | 1.0 s |
| 11 | Owner | Refunds the delivery only, and the product amount does not move | ✅ | 2.2 s |
| 12 | Owner | Sees ₦23,500 in refunds on the finance summary | ✅ | 0.5 s |
| 13 | Setup | Paystack pays out, less its fee and the refunds | ✅ | 0.0 s |
| 14 | Owner | Sees refunds come off clearing, syncs the payout, and the bank shows what Paystack paid | ✅ | 1.4 s |
| 15 | Owner | Refunds the rest, and the order shows as refunded | ✅ | 1.8 s |
