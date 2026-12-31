# Email and document wording — UAT report

The owner changes what the shop's emails say, checks them first, and customers get the new wording.

_Written by [`templates.spec.ts`](./templates.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (6 of 6 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 27.4 s |
| **Command** | `npm run uat -- templates` |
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
    S2["✅ 2 Owner: Opens the order confirmation email"]:::pass
    S3["✅ 3 Owner: Saves a new subject and sees it in the preview"]:::pass
    S4["✅ 4 Shopper: Buys the wig and gets the new wording"]:::pass
    S5["✅ 5 Owner: Puts the old subject back"]:::pass
    S6["✅ 6 Owner: Previews the receipt, renames it and changes it back"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop | ✅ | 0.3 s |
| 2 | Owner | Opens the order confirmation email | ✅ | 3.6 s |
| 3 | Owner | Saves a new subject and sees it in the preview | ✅ | 3.5 s |
| 4 | Shopper | Buys the wig and gets the new wording | ✅ | 12.8 s |
| 5 | Owner | Puts the old subject back | ✅ | 1.7 s |
| 6 | Owner | Previews the receipt, renames it and changes it back | ✅ | 4.0 s |
