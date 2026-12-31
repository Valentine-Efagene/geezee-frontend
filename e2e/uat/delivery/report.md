# Delivery, pickup and tracking — UAT report

The owner records who is delivering an order and how far it has got, the rider confirms it with the shopper's code, and the shopper can follow it or collect it instead.

_Written by [`delivery.spec.ts`](./delivery.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (23 of 23 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 29.4 s |
| **Command** | `npm run uat -- delivery` |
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
    S2["✅ 2 Shopper: Buys it and opens tracking from the confirmation without typing the phone again"]:::pass
    S3["✅ 3 Shopper: Looks it up by hand: refused with the wrong phone, found with the right one"]:::pass
    S4["✅ 4 Owner: Finds the order under Deliveries"]:::pass
    S5["✅ 5 Owner: Cannot send it out without a rider"]:::pass
    S6["✅ 6 Owner: Enters the rider and sends it out"]:::pass
    S7["✅ 7 Shopper: Gets the rider's number and the delivery code by email, and the same on the tracking page it links to"]:::pass
    S8["✅ 8 Shopper: Sees the status but not the code with only the phone, or from a link that was changed or has expired"]:::pass
    S9["✅ 9 Owner: Replaces the rider's link, which ends the old one, and revokes that too"]:::pass
    S10["✅ 10 Rider: Opens the link on a phone and sees the order and area, but not who or where exactly"]:::pass
    S11["✅ 11 Owner: Sees that the rider opened the link, without losing a note being typed"]:::pass
    S12["✅ 12 Rider: Is stopped by a missing or wrong code, then confirms with the customer's"]:::pass
    S13["✅ 13 Owner: Sees it turn to delivered with the note still there, and finds it on the Done list"]:::pass
    S14["✅ 14 Shopper: Sees it was delivered, without the rider's number or the code"]:::pass
    S15["✅ 15 Owner: Corrects a wrong status with a reason and without an email, then records a failed try and its return"]:::pass
    S16["✅ 16 Owner: Sends it out again and must explain marking it delivered without the code"]:::pass
    S17["✅ 17 Shopper: Is not offered pickup while the shop has no pickup address"]:::pass
    S18["✅ 18 Owner: Adds a pickup address in settings"]:::pass
    S19["✅ 19 Shopper: Goes to pay for delivery, comes back, and switches to free pickup"]:::pass
    S20["✅ 20 Owner: Sees it is a pickup and marks it ready, with no rider to fill in"]:::pass
    S21["✅ 21 Shopper: Is told by email and on the tracking page where to collect it"]:::pass
    S22["✅ 22 Owner: Marks it picked up, and nothing is left to do"]:::pass
    S23["✅ 23 Shopper: Sees the page they left open change to picked up within half a minute"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12 --> S13 --> S14 --> S15 --> S16 --> S17 --> S18 --> S19 --> S20 --> S21 --> S22 --> S23
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop | ✅ | 0.1 s |
| 2 | Shopper | Buys it and opens tracking from the confirmation without typing the phone again | ✅ | 4.5 s |
| 3 | Shopper | Looks it up by hand: refused with the wrong phone, found with the right one | ✅ | 0.4 s |
| 4 | Owner | Finds the order under Deliveries | ✅ | 1.4 s |
| 5 | Owner | Cannot send it out without a rider | ✅ | 1.4 s |
| 6 | Owner | Enters the rider and sends it out | ✅ | 0.7 s |
| 7 | Shopper | Gets the rider's number and the delivery code by email, and the same on the tracking page it links to | ✅ | 0.5 s |
| 8 | Shopper | Sees the status but not the code with only the phone, or from a link that was changed or has expired | ✅ | 1.0 s |
| 9 | Owner | Replaces the rider's link, which ends the old one, and revokes that too | ✅ | 1.1 s |
| 10 | Rider | Opens the link on a phone and sees the order and area, but not who or where exactly | ✅ | 2.1 s |
| 11 | Owner | Sees that the rider opened the link, without losing a note being typed | ✅ | 0.2 s |
| 12 | Rider | Is stopped by a missing or wrong code, then confirms with the customer's | ✅ | 1.2 s |
| 13 | Owner | Sees it turn to delivered with the note still there, and finds it on the Done list | ✅ | 0.5 s |
| 14 | Shopper | Sees it was delivered, without the rider's number or the code | ✅ | 0.3 s |
| 15 | Owner | Corrects a wrong status with a reason and without an email, then records a failed try and its return | ✅ | 3.1 s |
| 16 | Owner | Sends it out again and must explain marking it delivered without the code | ✅ | 1.3 s |
| 17 | Shopper | Is not offered pickup while the shop has no pickup address | ✅ | 1.6 s |
| 18 | Owner | Adds a pickup address in settings | ✅ | 0.5 s |
| 19 | Shopper | Goes to pay for delivery, comes back, and switches to free pickup | ✅ | 3.0 s |
| 20 | Owner | Sees it is a pickup and marks it ready, with no rider to fill in | ✅ | 1.1 s |
| 21 | Shopper | Is told by email and on the tracking page where to collect it | ✅ | 0.9 s |
| 22 | Owner | Marks it picked up, and nothing is left to do | ✅ | 1.1 s |
| 23 | Shopper | Sees the page they left open change to picked up within half a minute | ✅ | 0.1 s |
