# Sales — UAT report

The owner takes a percentage or an amount off chosen wigs, for every way to pay or only one. Shoppers see the old and new price, and pay the new one.

_Written by [`sales.spec.ts`](./sales.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (8 of 8 steps) |
| **Date** | 2026-12-31 |
| **Duration** | 18.9 s |
| **Command** | `npm run uat -- sales` |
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

    S1["✅ 1 Setup: Put two wigs and an installment plan in the shop"]:::setup
    S2["✅ 2 Owner: Is told about a discount as big as the price, and a missing last day"]:::pass
    S3["✅ 3 Owner: Takes 10% off Ruby Curl for paying in full, and ₦30,000 off its longer length, and starts the sale"]:::pass
    S4["✅ 4 Shopper: Sees both prices in the shop, and that installments cost the usual price"]:::pass
    S5["✅ 5 Shopper: Compares both ways to pay at checkout, and pays the sale price in full"]:::pass
    S6["✅ 6 Owner: Sees the usual price on the order, then ends the sale"]:::pass
    S7["✅ 7 Owner: Drafts another sale, then deletes it"]:::pass
    S8["✅ 8 Shopper: Pays the usual price again, on a phone too"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put two wigs and an installment plan in the shop | ✅ | 0.1 s |
| 2 | Owner | Is told about a discount as big as the price, and a missing last day | ✅ | 2.1 s |
| 3 | Owner | Takes 10% off Ruby Curl for paying in full, and ₦30,000 off its longer length, and starts the sale | ✅ | 1.8 s |
| 4 | Shopper | Sees both prices in the shop, and that installments cost the usual price | ✅ | 1.2 s |
| 5 | Shopper | Compares both ways to pay at checkout, and pays the sale price in full | ✅ | 3.8 s |
| 6 | Owner | Sees the usual price on the order, then ends the sale | ✅ | 3.3 s |
| 7 | Owner | Drafts another sale, then deletes it | ✅ | 1.8 s |
| 8 | Shopper | Pays the usual price again, on a phone too | ✅ | 3.9 s |
