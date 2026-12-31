# Resuming, cancelling and receipts — UAT report

A shopper can come back and pay for an order, cancel it without calling anyone, and keep a receipt. The owner decides before money goes back.

_Written by [`order-self-service.spec.ts`](./order-self-service.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (17 of 17 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 26.8 s |
| **Command** | `npm run uat -- order-self-service` |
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

    S1["✅ 1 Setup: Put a wig with one piece left and a plentiful one in the shop, and give a shopper an account"]:::setup
    S2["✅ 2 Shopper: Signs in, orders the last piece and leaves Paystack without paying"]:::pass
    S3["✅ 3 Shopper: Adds something else to the bag and checks out again, without being told the last piece is gone"]:::pass
    S4["✅ 4 Shopper: Finds the order in the account later, with a time to pay by, and pays for that same order"]:::pass
    S5["✅ 5 Shopper: Downloads the receipt"]:::pass
    S6["✅ 6 Shopper: Opens a past order from the account"]:::pass
    S7["✅ 7 Shopper: The order page reads well and works on a computer and a phone"]:::pass
    S8["✅ 8 Shopper: Orders without an account, changes their mind, and cancels from the tracking page before paying"]:::pass
    S9["✅ 9 Shopper: Buys again and pays, then opens the order from the email on another device and asks to cancel"]:::pass
    S10["✅ 10 Owner: Sees the request on the overview and in deliveries, and declines it with a note"]:::pass
    S11["✅ 11 Shopper: Is told why by email"]:::pass
    S12["✅ 12 Shopper: Asks to cancel the paid order from the account"]:::pass
    S13["✅ 13 Owner: Approves it, which refunds everything through Paystack"]:::pass
    S14["✅ 14 Shopper: Sees the order cancelled and how much came back"]:::pass
    S15["✅ 15 Owner: Cancels a paid order nobody asked to cancel: a reason is needed, and it is refunded"]:::pass
    S16["✅ 16 Shopper: Is told by email, without the shop's own reason"]:::pass
    S17["✅ 17 Shopper: Reads how cancelling works"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12 --> S13 --> S14 --> S15 --> S16 --> S17
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put a wig with one piece left and a plentiful one in the shop, and give a shopper an account | ✅ | 0.4 s |
| 2 | Shopper | Signs in, orders the last piece and leaves Paystack without paying | ✅ | 3.9 s |
| 3 | Shopper | Adds something else to the bag and checks out again, without being told the last piece is gone | ✅ | 2.1 s |
| 4 | Shopper | Finds the order in the account later, with a time to pay by, and pays for that same order | ✅ | 1.5 s |
| 5 | Shopper | Downloads the receipt | ✅ | 0.3 s |
| 6 | Shopper | Opens a past order from the account | ✅ | 0.4 s |
| 7 | Shopper | The order page reads well and works on a computer and a phone | ✅ | 1.9 s |
| 8 | Shopper | Orders without an account, changes their mind, and cancels from the tracking page before paying | ✅ | 6.8 s |
| 9 | Shopper | Buys again and pays, then opens the order from the email on another device and asks to cancel | ✅ | 4.0 s |
| 10 | Owner | Sees the request on the overview and in deliveries, and declines it with a note | ✅ | 1.4 s |
| 11 | Shopper | Is told why by email | ✅ | 0.1 s |
| 12 | Shopper | Asks to cancel the paid order from the account | ✅ | 0.4 s |
| 13 | Owner | Approves it, which refunds everything through Paystack | ✅ | 1.1 s |
| 14 | Shopper | Sees the order cancelled and how much came back | ✅ | 0.5 s |
| 15 | Owner | Cancels a paid order nobody asked to cancel: a reason is needed, and it is refunded | ✅ | 0.9 s |
| 16 | Shopper | Is told by email, without the shop's own reason | ✅ | 0.1 s |
| 17 | Shopper | Reads how cancelling works | ✅ | 0.2 s |
