# When the owner makes a mistake — UAT report

Unfinished products cannot go live, each message says what to fix, and editing never undoes a sale.

_Written by [`owner-mistakes.spec.ts`](./owner-mistakes.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (9 of 9 steps) |
| **Date** | 2026-12-31 |
| **Duration** | 14.9 s |
| **Command** | `npm run uat -- owner-mistakes` |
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

    S1["✅ 1 Setup: Put one wig in the shop with five in stock"]:::setup
    S2["✅ 2 Owner: Tries to skip the name, collection and colour of a new product"]:::pass
    S3["✅ 3 Owner: Types a web address with spaces and is told what is allowed"]:::pass
    S4["✅ 4 Owner: Cannot publish without a photo, lengths or a price"]:::pass
    S5["✅ 5 Owner: Goes back to change the name, then keeps it as a draft no shopper can see"]:::pass
    S6["✅ 6 Owner: Opens the wig on sale to edit it, and a shopper buys one meanwhile"]:::pass
    S7["✅ 7 Owner: Saves a new description, and the sale still counts"]:::pass
    S8["✅ 8 Owner: Changes the stock after another sale and is asked to look again first"]:::pass
    S9["✅ 9 Owner: Submits a refund with no amount, then keeps back 10% for restocking"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop with five in stock | ✅ | 0.1 s |
| 2 | Owner | Tries to skip the name, collection and colour of a new product | ✅ | 2.0 s |
| 3 | Owner | Types a web address with spaces and is told what is allowed | ✅ | 0.7 s |
| 4 | Owner | Cannot publish without a photo, lengths or a price | ✅ | 0.7 s |
| 5 | Owner | Goes back to change the name, then keeps it as a draft no shopper can see | ✅ | 1.5 s |
| 6 | Owner | Opens the wig on sale to edit it, and a shopper buys one meanwhile | ✅ | 4.0 s |
| 7 | Owner | Saves a new description, and the sale still counts | ✅ | 0.5 s |
| 8 | Owner | Changes the stock after another sale and is asked to look again first | ✅ | 1.9 s |
| 9 | Owner | Submits a refund with no amount, then keeps back 10% for restocking | ✅ | 2.8 s |
