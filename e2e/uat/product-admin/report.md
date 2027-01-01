# Managing products — UAT report

The owner lists a wig with photos and prices, changes it after it has sold, takes it off sale and deletes mistakes.

_Written by [`product-admin.spec.ts`](./product-admin.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (12 of 12 steps) |
| **Date** | 2027-01-01 |
| **Duration** | 16.7 s |
| **Command** | `npm run uat -- product-admin` |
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

    S1["✅ 1 Owner: Signs in and starts a new product"]:::pass
    S2["✅ 2 Owner: Fills in the basics and sees the address shoppers will use"]:::pass
    S3["✅ 3 Owner: Uploads a photo"]:::pass
    S4["✅ 4 Owner: Sets lengths, price and stock, then publishes"]:::pass
    S5["✅ 5 Shopper: Finds it by its colour and puts it in the bag"]:::pass
    S6["✅ 6 Owner: Raises the price while the shopper still has it in the bag"]:::pass
    S7["✅ 7 Shopper: Is told about the new price before paying it"]:::pass
    S8["✅ 8 Owner: Edits it after the sale and clears the description"]:::pass
    S9["✅ 9 Owner: Takes it off sale without losing the prices"]:::pass
    S10["✅ 10 Owner: Is told why a product that has sold cannot be deleted"]:::pass
    S11["✅ 11 Setup: Add a product listed by mistake"]:::setup
    S12["✅ 12 Owner: Deletes the mistake and it leaves the shop at once"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Owner | Signs in and starts a new product | ✅ | 1.6 s |
| 2 | Owner | Fills in the basics and sees the address shoppers will use | ✅ | 0.7 s |
| 3 | Owner | Uploads a photo | ✅ | 0.4 s |
| 4 | Owner | Sets lengths, price and stock, then publishes | ✅ | 0.8 s |
| 5 | Shopper | Finds it by its colour and puts it in the bag | ✅ | 1.1 s |
| 6 | Owner | Raises the price while the shopper still has it in the bag | ✅ | 1.3 s |
| 7 | Shopper | Is told about the new price before paying it | ✅ | 2.6 s |
| 8 | Owner | Edits it after the sale and clears the description | ✅ | 1.5 s |
| 9 | Owner | Takes it off sale without losing the prices | ✅ | 3.4 s |
| 10 | Owner | Is told why a product that has sold cannot be deleted | ✅ | 0.6 s |
| 11 | Setup | Add a product listed by mistake | ✅ | 0.1 s |
| 12 | Owner | Deletes the mistake and it leaves the shop at once | ✅ | 2.0 s |
