# One money story — UAT report

Every screen tells the owner the same thing: what came in, what went back, what was kept, what Paystack took, and where the rest is.

_Written by [`money-story.spec.ts`](./money-story.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (12 of 12 steps) |
| **Date** | 2026-12-31 |
| **Duration** | 14.9 s |
| **Command** | `npm run uat -- money-story` |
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

    S1["✅ 1 Setup: Put one ₦100 wig in the shop, with free delivery"]:::setup
    S2["✅ 2 Shopper: Two people each buy it"]:::pass
    S3["✅ 3 Owner: Refunds one of them less 10% restocking, and Paystack sends the ₦90"]:::pass
    S4["✅ 4 Owner: Sees ₦110 for today on the overview, and how it was reached"]:::pass
    S5["✅ 5 Owner: Reads the same ₦110 on the summary, down to what is left and where it is"]:::pass
    S6["✅ 6 Owner: Sees ₦110 under today's bar, not ₦0k"]:::pass
    S7["✅ 7 Owner: Sees ₦10 kept in the refunds list and the orders list"]:::pass
    S8["✅ 8 Setup: The refund was recorded against the bank by an earlier version, then corrected"]:::setup
    S9["✅ 9 Owner: Opens the order and sees how its money adds up, with the correction explained"]:::pass
    S10["✅ 10 Owner: Finds every account explained, and the totals fitting together"]:::pass
    S11["✅ 11 Owner: Refunds the ₦10 that was kept, and it is no longer shown as kept"]:::pass
    S12["✅ 12 Owner: Syncs the payout, and all that is left is in the bank"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one ₦100 wig in the shop, with free delivery | ✅ | 0.3 s |
| 2 | Shopper | Two people each buy it | ✅ | 7.3 s |
| 3 | Owner | Refunds one of them less 10% restocking, and Paystack sends the ₦90 | ✅ | 1.8 s |
| 4 | Owner | Sees ₦110 for today on the overview, and how it was reached | ✅ | 0.4 s |
| 5 | Owner | Reads the same ₦110 on the summary, down to what is left and where it is | ✅ | 0.5 s |
| 6 | Owner | Sees ₦110 under today's bar, not ₦0k | ✅ | 0.0 s |
| 7 | Owner | Sees ₦10 kept in the refunds list and the orders list | ✅ | 0.7 s |
| 8 | Setup | The refund was recorded against the bank by an earlier version, then corrected | ✅ | 0.3 s |
| 9 | Owner | Opens the order and sees how its money adds up, with the correction explained | ✅ | 0.4 s |
| 10 | Owner | Finds every account explained, and the totals fitting together | ✅ | 0.3 s |
| 11 | Owner | Refunds the ₦10 that was kept, and it is no longer shown as kept | ✅ | 1.3 s |
| 12 | Owner | Syncs the payout, and all that is left is in the bank | ✅ | 0.8 s |
