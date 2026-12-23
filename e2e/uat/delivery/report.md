# Delivery, pickup and tracking — UAT report

The owner records who is delivering an order and how far it has got, and the shopper can follow it or collect it instead.

_Written by [`delivery.spec.ts`](./delivery.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (15 of 15 steps) |
| **Date** | 2026-12-23 |
| **Duration** | 13.6 s |
| **Command** | `npm run uat -- delivery` |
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
    S2["✅ 2 Shopper: Buys it and opens tracking from the confirmation"]:::pass
    S3["✅ 3 Shopper: Is refused with the wrong phone, then sees the order is paid"]:::pass
    S4["✅ 4 Owner: Finds the order under Deliveries"]:::pass
    S5["✅ 5 Owner: Cannot send it out without a rider"]:::pass
    S6["✅ 6 Owner: Enters the rider and sends it out"]:::pass
    S7["✅ 7 Shopper: Gets the rider's number by email and on the tracking page"]:::pass
    S8["✅ 8 Owner: Marks it delivered, and it moves to the Done list"]:::pass
    S9["✅ 9 Shopper: Sees it was delivered, without the rider's number"]:::pass
    S10["✅ 10 Shopper: Is not offered pickup while the shop has no pickup address"]:::pass
    S11["✅ 11 Owner: Adds a pickup address in settings"]:::pass
    S12["✅ 12 Shopper: Goes to pay for delivery, comes back, and switches to free pickup"]:::pass
    S13["✅ 13 Owner: Sees it is a pickup and marks it ready, with no rider to fill in"]:::pass
    S14["✅ 14 Shopper: Is told by email and on the tracking page where to collect it"]:::pass
    S15["✅ 15 Owner: Marks it picked up, and nothing is left to do"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12 --> S13 --> S14 --> S15
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop | ✅ | 0.1 s |
| 2 | Shopper | Buys it and opens tracking from the confirmation | ✅ | 4.1 s |
| 3 | Shopper | Is refused with the wrong phone, then sees the order is paid | ✅ | 0.3 s |
| 4 | Owner | Finds the order under Deliveries | ✅ | 0.9 s |
| 5 | Owner | Cannot send it out without a rider | ✅ | 0.5 s |
| 6 | Owner | Enters the rider and sends it out | ✅ | 0.4 s |
| 7 | Shopper | Gets the rider's number by email and on the tracking page | ✅ | 0.5 s |
| 8 | Owner | Marks it delivered, and it moves to the Done list | ✅ | 0.8 s |
| 9 | Shopper | Sees it was delivered, without the rider's number | ✅ | 0.1 s |
| 10 | Shopper | Is not offered pickup while the shop has no pickup address | ✅ | 1.2 s |
| 11 | Owner | Adds a pickup address in settings | ✅ | 0.3 s |
| 12 | Shopper | Goes to pay for delivery, comes back, and switches to free pickup | ✅ | 2.1 s |
| 13 | Owner | Sees it is a pickup and marks it ready, with no rider to fill in | ✅ | 0.8 s |
| 14 | Shopper | Is told by email and on the tracking page where to collect it | ✅ | 0.4 s |
| 15 | Owner | Marks it picked up, and nothing is left to do | ✅ | 0.6 s |
