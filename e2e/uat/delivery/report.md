# Delivery, pickup and tracking — UAT report

The owner records who is delivering an order and how far it has got, the rider confirms it with the shopper's code, and the shopper can follow it or collect it instead.

_Written by [`delivery.spec.ts`](./delivery.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (17 of 17 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 24.4 s |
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
    S2["✅ 2 Shopper: Buys it and opens tracking from the confirmation without typing the phone again"]:::pass
    S3["✅ 3 Shopper: Looks it up by hand: refused with the wrong phone, found with the right one"]:::pass
    S4["✅ 4 Owner: Finds the order under Deliveries"]:::pass
    S5["✅ 5 Owner: Cannot send it out without a rider"]:::pass
    S6["✅ 6 Owner: Enters the rider and sends it out"]:::pass
    S7["✅ 7 Shopper: Gets the rider's number and the delivery code by email, and the same on the tracking page it links to"]:::pass
    S8["✅ 8 Rider: Opens the link on a phone and sees the order and area, but not who or where exactly"]:::pass
    S9["✅ 9 Rider: Is stopped by a missing or wrong code, then confirms with the customer's"]:::pass
    S10["✅ 10 Owner: Finds it on the Done list without having to mark it delivered"]:::pass
    S11["✅ 11 Shopper: Sees it was delivered, without the rider's number or the code"]:::pass
    S12["✅ 12 Shopper: Is not offered pickup while the shop has no pickup address"]:::pass
    S13["✅ 13 Owner: Adds a pickup address in settings"]:::pass
    S14["✅ 14 Shopper: Goes to pay for delivery, comes back, and switches to free pickup"]:::pass
    S15["✅ 15 Owner: Sees it is a pickup and marks it ready, with no rider to fill in"]:::pass
    S16["✅ 16 Shopper: Is told by email and on the tracking page where to collect it"]:::pass
    S17["✅ 17 Owner: Marks it picked up, and nothing is left to do"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12 --> S13 --> S14 --> S15 --> S16 --> S17
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop | ✅ | 0.1 s |
| 2 | Shopper | Buys it and opens tracking from the confirmation without typing the phone again | ✅ | 6.8 s |
| 3 | Shopper | Looks it up by hand: refused with the wrong phone, found with the right one | ✅ | 0.5 s |
| 4 | Owner | Finds the order under Deliveries | ✅ | 2.4 s |
| 5 | Owner | Cannot send it out without a rider | ✅ | 0.6 s |
| 6 | Owner | Enters the rider and sends it out | ✅ | 0.8 s |
| 7 | Shopper | Gets the rider's number and the delivery code by email, and the same on the tracking page it links to | ✅ | 1.3 s |
| 8 | Rider | Opens the link on a phone and sees the order and area, but not who or where exactly | ✅ | 2.2 s |
| 9 | Rider | Is stopped by a missing or wrong code, then confirms with the customer's | ✅ | 1.2 s |
| 10 | Owner | Finds it on the Done list without having to mark it delivered | ✅ | 0.3 s |
| 11 | Shopper | Sees it was delivered, without the rider's number or the code | ✅ | 0.2 s |
| 12 | Shopper | Is not offered pickup while the shop has no pickup address | ✅ | 1.3 s |
| 13 | Owner | Adds a pickup address in settings | ✅ | 0.8 s |
| 14 | Shopper | Goes to pay for delivery, comes back, and switches to free pickup | ✅ | 2.5 s |
| 15 | Owner | Sees it is a pickup and marks it ready, with no rider to fill in | ✅ | 1.1 s |
| 16 | Shopper | Is told by email and on the tracking page where to collect it | ✅ | 0.8 s |
| 17 | Owner | Marks it picked up, and nothing is left to do | ✅ | 0.7 s |
