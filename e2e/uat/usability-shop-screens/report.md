# Usability: every shop screen — UAT report

Each screen meets WCAG 2.2 AA, fits phones down to 320px without sideways scrolling, does not make an iPhone zoom in, and has a clear heading, plain words and no hidden errors.

_Written by [`usability-shop-screens.spec.ts`](./usability-shop-screens.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (22 of 22 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 78.9 s |
| **Command** | `npm run uat -- usability-shop-screens` |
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

    S1["✅ 1 Setup: Stock the shop and pay for one order"]:::setup
    S2["✅ 2 Shopper: Opens the shop with something in the bag"]:::pass
    S3["✅ 3 Shopper: Home: reads well and works on a computer and a phone"]:::pass
    S4["✅ 4 Shopper: Shop: reads well and works on a computer and a phone"]:::pass
    S5["✅ 5 Shopper: Shop with no matches: reads well and works on a computer and a phone"]:::pass
    S6["✅ 6 Shopper: Product: reads well and works on a computer and a phone"]:::pass
    S7["✅ 7 Shopper: Sold-out option: reads well and works on a computer and a phone"]:::pass
    S8["✅ 8 Shopper: Coming-soon product: reads well and works on a computer and a phone"]:::pass
    S9["✅ 9 Shopper: Wishlist: reads well and works on a computer and a phone"]:::pass
    S10["✅ 10 Shopper: FAQ: reads well and works on a computer and a phone"]:::pass
    S11["✅ 11 Shopper: Bag: reads well and works on a computer and a phone"]:::pass
    S12["✅ 12 Shopper: Checkout: reads well and works on a computer and a phone"]:::pass
    S13["✅ 13 Shopper: Order confirmation: reads well and works on a computer and a phone"]:::pass
    S14["✅ 14 Shopper: Track order: reads well and works on a computer and a phone"]:::pass
    S15["✅ 15 Shopper: Sign in: reads well and works on a computer and a phone"]:::pass
    S16["✅ 16 Shopper: Create account: reads well and works on a computer and a phone"]:::pass
    S17["✅ 17 Shopper: Forgot password: reads well and works on a computer and a phone"]:::pass
    S18["✅ 18 Shopper: About: reads well and works on a computer and a phone"]:::pass
    S19["✅ 19 Shopper: Contact: reads well and works on a computer and a phone"]:::pass
    S20["✅ 20 Shopper: Cancellations: reads well and works on a computer and a phone"]:::pass
    S21["✅ 21 Shopper: Policies: reads well and works on a computer and a phone"]:::pass
    S22["✅ 22 Shopper: Shipping policy: reads well and works on a computer and a phone"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12 --> S13 --> S14 --> S15 --> S16 --> S17 --> S18 --> S19 --> S20 --> S21 --> S22
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Stock the shop and pay for one order | ✅ | 2.8 s |
| 2 | Shopper | Opens the shop with something in the bag | ✅ | 0.4 s |
| 3 | Shopper | Home: reads well and works on a computer and a phone | ✅ | 1.4 s |
| 4 | Shopper | Shop: reads well and works on a computer and a phone | ✅ | 1.5 s |
| 5 | Shopper | Shop with no matches: reads well and works on a computer and a phone | ✅ | 1.8 s |
| 6 | Shopper | Product: reads well and works on a computer and a phone | ✅ | 1.9 s |
| 7 | Shopper | Sold-out option: reads well and works on a computer and a phone | ✅ | 2.5 s |
| 8 | Shopper | Coming-soon product: reads well and works on a computer and a phone | ✅ | 4.2 s |
| 9 | Shopper | Wishlist: reads well and works on a computer and a phone | ✅ | 3.7 s |
| 10 | Shopper | FAQ: reads well and works on a computer and a phone | ✅ | 5.6 s |
| 11 | Shopper | Bag: reads well and works on a computer and a phone | ✅ | 15.3 s |
| 12 | Shopper | Checkout: reads well and works on a computer and a phone | ✅ | 10.9 s |
| 13 | Shopper | Order confirmation: reads well and works on a computer and a phone | ✅ | 6.5 s |
| 14 | Shopper | Track order: reads well and works on a computer and a phone | ✅ | 3.7 s |
| 15 | Shopper | Sign in: reads well and works on a computer and a phone | ✅ | 3.3 s |
| 16 | Shopper | Create account: reads well and works on a computer and a phone | ✅ | 3.7 s |
| 17 | Shopper | Forgot password: reads well and works on a computer and a phone | ✅ | 1.5 s |
| 18 | Shopper | About: reads well and works on a computer and a phone | ✅ | 1.5 s |
| 19 | Shopper | Contact: reads well and works on a computer and a phone | ✅ | 1.3 s |
| 20 | Shopper | Cancellations: reads well and works on a computer and a phone | ✅ | 1.3 s |
| 21 | Shopper | Policies: reads well and works on a computer and a phone | ✅ | 1.7 s |
| 22 | Shopper | Shipping policy: reads well and works on a computer and a phone | ✅ | 1.8 s |
