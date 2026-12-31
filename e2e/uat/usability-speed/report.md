# Usability: speed and comfort — UAT report

The shop is quick on a cheap phone with a slow connection, and respects larger text and reduced motion.

_Written by [`usability-speed.spec.ts`](./usability-speed.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (8 of 8 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 38.5 s |
| **Command** | `npm run uat -- usability-speed` |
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

    S1["✅ 1 Setup: Put eight wigs in the shop"]:::setup
    S2["✅ 2 Shopper: Home shows within 2.5 seconds on slow 4G and does not jump about"]:::pass
    S3["✅ 3 Shopper: The shop shows within 2.5 seconds on slow 4G and does not jump about"]:::pass
    S4["✅ 4 Shopper: A product shows within 2.5 seconds on slow 4G and does not jump about"]:::pass
    S5["✅ 5 Shopper: Order tracking shows within 2.5 seconds on slow 4G and does not jump about"]:::pass
    S6["✅ 6 Shopper: Double-taps Pay on a slow phone and only one order is made"]:::pass
    S7["✅ 7 Shopper: Doubles the text size and can still read and buy"]:::pass
    S8["✅ 8 Shopper: Asks their phone for less motion and nothing keeps moving"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put eight wigs in the shop | ✅ | 0.2 s |
| 2 | Shopper | Home shows within 2.5 seconds on slow 4G and does not jump about | ✅ | 3.0 s |
| 3 | Shopper | The shop shows within 2.5 seconds on slow 4G and does not jump about | ✅ | 3.1 s |
| 4 | Shopper | A product shows within 2.5 seconds on slow 4G and does not jump about | ✅ | 3.2 s |
| 5 | Shopper | Order tracking shows within 2.5 seconds on slow 4G and does not jump about | ✅ | 3.8 s |
| 6 | Shopper | Double-taps Pay on a slow phone and only one order is made | ✅ | 5.4 s |
| 7 | Shopper | Doubles the text size and can still read and buy | ✅ | 16.8 s |
| 8 | Shopper | Asks their phone for less motion and nothing keeps moving | ✅ | 2.1 s |
