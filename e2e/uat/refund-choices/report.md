# Choosing what to refund — UAT report

The product price goes back only when the owner chooses it, whatever the restocking fee is, and the amount is shown first.

_Written by [`refund-choices.spec.ts`](./refund-choices.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (6 of 6 steps) |
| **Date** | 2026-12-31 |
| **Duration** | 20.3 s |
| **Command** | `npm run uat -- refund-choices` |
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
    S2["✅ 2 Shopper: Three people each buy it"]:::pass
    S3["✅ 3 Owner: With no restocking fee set, is refused with nothing chosen, then refunds only the delivery"]:::pass
    S4["✅ 4 Owner: With the fee at 0, is refused with nothing chosen, then refunds only the delivery"]:::pass
    S5["✅ 5 Owner: With the fee at 10, is refused with nothing chosen, then refunds only the delivery"]:::pass
    S6["✅ 6 Owner: Chooses the product refund, and the 10% fee is kept back from it"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop | ✅ | 0.1 s |
| 2 | Shopper | Three people each buy it | ✅ | 10.8 s |
| 3 | Owner | With no restocking fee set, is refused with nothing chosen, then refunds only the delivery | ✅ | 2.8 s |
| 4 | Owner | With the fee at 0, is refused with nothing chosen, then refunds only the delivery | ✅ | 2.2 s |
| 5 | Owner | With the fee at 10, is refused with nothing chosen, then refunds only the delivery | ✅ | 2.5 s |
| 6 | Owner | Chooses the product refund, and the 10% fee is kept back from it | ✅ | 1.2 s |
