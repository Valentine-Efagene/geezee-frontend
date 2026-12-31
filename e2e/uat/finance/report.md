# Finance — UAT report

The owner is told about a sale, brings Paystack's payout into the books, and can trace every naira.

_Written by [`finance.spec.ts`](./finance.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (11 of 11 steps) |
| **Date** | 2026-12-31 |
| **Duration** | 12.1 s |
| **Command** | `npm run uat -- finance` |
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
    S2["✅ 2 Shopper: Buys it for ₦93,500 with delivery"]:::pass
    S3["✅ 3 Owner: Gets an email saying what sold, to whom, and where it is going"]:::pass
    S4["✅ 4 Owner: Sees the sale on the finance summary, with the average order"]:::pass
    S5["✅ 5 Owner: Sees Paystack's ₦1,402.50 fee straight away, and what is left after it"]:::pass
    S6["✅ 6 Owner: Narrows it to this month, then to chosen dates"]:::pass
    S7["✅ 7 Owner: Finds the paid order in the list and opens it"]:::pass
    S8["✅ 8 Owner: Syncs before any payout and is told there is nothing yet"]:::pass
    S9["✅ 9 Setup: Paystack pays out, less its fee"]:::setup
    S10["✅ 10 Owner: Syncs the payout, and syncing again does not count it twice"]:::pass
    S11["✅ 11 Owner: Goes from the bank account to its journal, and filters by type"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop | ✅ | 0.1 s |
| 2 | Shopper | Buys it for ₦93,500 with delivery | ✅ | 4.0 s |
| 3 | Owner | Gets an email saying what sold, to whom, and where it is going | ✅ | 0.1 s |
| 4 | Owner | Sees the sale on the finance summary, with the average order | ✅ | 1.2 s |
| 5 | Owner | Sees Paystack's ₦1,402.50 fee straight away, and what is left after it | ✅ | 0.1 s |
| 6 | Owner | Narrows it to this month, then to chosen dates | ✅ | 1.3 s |
| 7 | Owner | Finds the paid order in the list and opens it | ✅ | 0.7 s |
| 8 | Owner | Syncs before any payout and is told there is nothing yet | ✅ | 0.4 s |
| 9 | Setup | Paystack pays out, less its fee | ✅ | 0.0 s |
| 10 | Owner | Syncs the payout, and syncing again does not count it twice | ✅ | 0.7 s |
| 11 | Owner | Goes from the bank account to its journal, and filters by type | ✅ | 2.9 s |
