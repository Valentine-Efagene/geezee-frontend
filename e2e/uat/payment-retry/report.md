# Payment retry — UAT report

Payments often fail the first time. A shopper can go back, fix a mistake, or try another card without losing the order or being charged for two.

_Written by [`payment-retry.spec.ts`](./payment-retry.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (12 of 12 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 38.0 s |
| **Command** | `npm run uat -- payment-retry` |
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

    S1["✅ 1 Setup: Put one wig in the shop with a single piece left"]:::setup
    S2["✅ 2 Shopper: Reaches Paystack, then goes back to the checkout"]:::pass
    S3["✅ 3 Shopper: Corrects the address and phone, and reaches Paystack again"]:::pass
    S4["✅ 4 Shopper: Has one card declined, pays with another and sees the order confirmed"]:::pass
    S5["✅ 5 Shopper: Gets an email with the corrected address"]:::pass
    S6["✅ 6 Setup: Confirm there is one paid order and no stock left"]:::setup
    S7["✅ 7 Setup: Add a second wig"]:::setup
    S8["✅ 8 Shopper: Leaves Paystack without paying and is told no payment has arrived"]:::pass
    S9["✅ 9 Shopper: Gives up after a declined card and is told the order was not paid"]:::pass
    S10["✅ 10 Shopper: Tries again with the same bag and gets a new order"]:::pass
    S11["✅ 11 Setup: Add a third wig"]:::setup
    S12["✅ 12 Shopper: Has one card declined, pays with another, and sees the order confirmed before Paystack tells the shop"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop with a single piece left | ✅ | 0.0 s |
| 2 | Shopper | Reaches Paystack, then goes back to the checkout | ✅ | 3.4 s |
| 3 | Shopper | Corrects the address and phone, and reaches Paystack again | ✅ | 2.1 s |
| 4 | Shopper | Has one card declined, pays with another and sees the order confirmed | ✅ | 0.3 s |
| 5 | Shopper | Gets an email with the corrected address | ✅ | 0.1 s |
| 6 | Setup | Confirm there is one paid order and no stock left | ✅ | 0.4 s |
| 7 | Setup | Add a second wig | ✅ | 0.0 s |
| 8 | Shopper | Leaves Paystack without paying and is told no payment has arrived | ✅ | 22.4 s |
| 9 | Shopper | Gives up after a declined card and is told the order was not paid | ✅ | 2.6 s |
| 10 | Shopper | Tries again with the same bag and gets a new order | ✅ | 2.2 s |
| 11 | Setup | Add a third wig | ✅ | 0.1 s |
| 12 | Shopper | Has one card declined, pays with another, and sees the order confirmed before Paystack tells the shop | ✅ | 3.5 s |
