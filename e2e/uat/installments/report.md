# Paying in installments — UAT report

The owner decides how a wig can be paid for in parts. A shopper pays the first part at checkout and the rest from a link, the wig is kept for them, and it is sent once it is fully paid.

_Written by [`installments.spec.ts`](./installments.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (13 of 13 steps) |
| **Date** | 2026-12-31 |
| **Duration** | 23.8 s |
| **Command** | `npm run uat -- installments` |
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

    S1["✅ 1 Setup: Put a ₦100,000 wig in the shop"]:::setup
    S2["✅ 2 Owner: Sets up a plan, and cannot save it until the payments add up to 100%"]:::pass
    S3["✅ 3 Shopper: Sees the plan on the wig, and what each way of paying costs at checkout"]:::pass
    S4["✅ 4 Shopper: Changes their mind at Paystack, comes back, and still pays only the first part"]:::pass
    S5["✅ 5 Shopper: Opens the emailed link on another device and pays the next part"]:::pass
    S6["✅ 6 Shopper: Has a card declined for the last part, and does not lose the wig"]:::pass
    S7["✅ 7 Owner: Sees who is late, and cannot send the wig yet"]:::pass
    S8["✅ 8 Shopper: Pays the last part, and the order is confirmed"]:::pass
    S9["✅ 9 Owner: Can now send it, and the books show one ₦103,500 sale"]:::pass
    S10["✅ 10 Shopper: Buys another in parts, then stops paying"]:::pass
    S11["✅ 11 Owner: Is told, cancels it, and keeps the ₦4,000 fee"]:::pass
    S12["✅ 12 Owner: Limits the plan to chosen wigs, then deletes it"]:::pass
    S13["✅ 13 Shopper: Can read the order on a phone"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12 --> S13
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put a ₦100,000 wig in the shop | ✅ | 0.1 s |
| 2 | Owner | Sets up a plan, and cannot save it until the payments add up to 100% | ✅ | 1.9 s |
| 3 | Shopper | Sees the plan on the wig, and what each way of paying costs at checkout | ✅ | 2.6 s |
| 4 | Shopper | Changes their mind at Paystack, comes back, and still pays only the first part | ✅ | 4.2 s |
| 5 | Shopper | Opens the emailed link on another device and pays the next part | ✅ | 1.2 s |
| 6 | Shopper | Has a card declined for the last part, and does not lose the wig | ✅ | 0.9 s |
| 7 | Owner | Sees who is late, and cannot send the wig yet | ✅ | 0.9 s |
| 8 | Shopper | Pays the last part, and the order is confirmed | ✅ | 1.5 s |
| 9 | Owner | Can now send it, and the books show one ₦103,500 sale | ✅ | 0.7 s |
| 10 | Shopper | Buys another in parts, then stops paying | ✅ | 4.1 s |
| 11 | Owner | Is told, cancels it, and keeps the ₦4,000 fee | ✅ | 1.6 s |
| 12 | Owner | Limits the plan to chosen wigs, then deletes it | ✅ | 1.1 s |
| 13 | Shopper | Can read the order on a phone | ✅ | 2.4 s |
