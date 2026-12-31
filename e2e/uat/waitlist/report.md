# Waitlist — UAT report

Shoppers ask to hear about a coming-soon wig. When it drops, the owner emails them once and they can buy it.

_Written by [`waitlist.spec.ts`](./waitlist.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (8 of 8 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 15.7 s |
| **Command** | `npm run uat -- waitlist` |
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

    S1["✅ 1 Setup: List a coming-soon wig"]:::setup
    S2["✅ 2 Shopper: Joins the waitlist from the product page"]:::pass
    S3["✅ 3 Shopper: Joins again and is told they are already on it"]:::pass
    S4["✅ 4 Owner: Sees the sign-up but cannot notify before there is something to buy"]:::pass
    S5["✅ 5 Owner: Exports the list as a spreadsheet"]:::pass
    S6["✅ 6 Owner: Adds a price and stock, and publishes"]:::pass
    S7["✅ 7 Owner: Notifies the waitlist once"]:::pass
    S8["✅ 8 Shopper: Follows the link in the email and can buy it"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | List a coming-soon wig | ✅ | 0.1 s |
| 2 | Shopper | Joins the waitlist from the product page | ✅ | 2.3 s |
| 3 | Shopper | Joins again and is told they are already on it | ✅ | 1.4 s |
| 4 | Owner | Sees the sign-up but cannot notify before there is something to buy | ✅ | 1.9 s |
| 5 | Owner | Exports the list as a spreadsheet | ✅ | 0.8 s |
| 6 | Owner | Adds a price and stock, and publishes | ✅ | 1.9 s |
| 7 | Owner | Notifies the waitlist once | ✅ | 1.1 s |
| 8 | Shopper | Follows the link in the email and can buy it | ✅ | 0.5 s |
