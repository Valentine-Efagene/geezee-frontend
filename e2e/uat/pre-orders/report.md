# Paid pre-orders — UAT report

Shoppers pay to secure a wig the shop does not have. The owner sees what to buy in, and whoever paid first gets the first one that arrives.

_Written by [`pre-orders.spec.ts`](./pre-orders.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (12 of 12 steps) |
| **Date** | 2026-12-31 |
| **Duration** | 28.6 s |
| **Command** | `npm run uat -- pre-orders` |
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

    S1["✅ 1 Setup: Put a sold-out length and a coming-soon wig in the shop"]:::setup
    S2["✅ 2 Shopper: Cannot buy either while there is no pre-order plan, and is not shown the coming price"]:::pass
    S3["✅ 3 Owner: Sets up a pre-order plan: half to secure a slot, half a month later"]:::pass
    S4["✅ 4 Shopper: Ada pays half and secures the first slot"]:::pass
    S5["✅ 5 Shopper: Bola secures the next one, then pays the rest while waiting"]:::pass
    S6["✅ 6 Owner: Sees two people waiting, and cannot send Bola's yet"]:::pass
    S7["✅ 7 Owner: Records one arrival, and it is Ada's"]:::pass
    S8["✅ 8 Owner: Records three more: Bola gets one and two go on sale"]:::pass
    S9["✅ 9 Shopper: Can now buy that length the normal way"]:::pass
    S10["✅ 10 Shopper: Pre-orders the coming-soon wig, has a card declined, and can try again"]:::pass
    S11["✅ 11 Owner: Still emails people who joined the old waitlist, once"]:::pass
    S12["✅ 12 Shopper: Can use the pre-order pages on a phone"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put a sold-out length and a coming-soon wig in the shop | ✅ | 0.1 s |
| 2 | Shopper | Cannot buy either while there is no pre-order plan, and is not shown the coming price | ✅ | 1.5 s |
| 3 | Owner | Sets up a pre-order plan: half to secure a slot, half a month later | ✅ | 2.1 s |
| 4 | Shopper | Ada pays half and secures the first slot | ✅ | 3.5 s |
| 5 | Shopper | Bola secures the next one, then pays the rest while waiting | ✅ | 5.1 s |
| 6 | Owner | Sees two people waiting, and cannot send Bola's yet | ✅ | 1.1 s |
| 7 | Owner | Records one arrival, and it is Ada's | ✅ | 0.9 s |
| 8 | Owner | Records three more: Bola gets one and two go on sale | ✅ | 1.0 s |
| 9 | Shopper | Can now buy that length the normal way | ✅ | 0.6 s |
| 10 | Shopper | Pre-orders the coming-soon wig, has a card declined, and can try again | ✅ | 3.1 s |
| 11 | Owner | Still emails people who joined the old waitlist, once | ✅ | 1.9 s |
| 12 | Shopper | Can use the pre-order pages on a phone | ✅ | 6.5 s |
