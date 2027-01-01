# Usability: keyboard only — UAT report

Someone who cannot use a mouse can find a wig, buy it, and always see where they are on the page.

_Written by [`usability-keyboard.spec.ts`](./usability-keyboard.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (6 of 6 steps) |
| **Date** | 2027-01-01 |
| **Duration** | 12.8 s |
| **Command** | `npm run uat -- usability-keyboard` |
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
    S2["✅ 2 Shopper: Skips the menu and goes straight to the pieces"]:::pass
    S3["✅ 3 Shopper: Opens search, closes it with Escape and is back where they were"]:::pass
    S4["✅ 4 Shopper: Opens a piece and adds it to the bag"]:::pass
    S5["✅ 5 Shopper: Fills in checkout, including the state and area lists, and reaches payment"]:::pass
    S6["✅ 6 Shopper: Uses the filter panel on a small screen without getting lost behind it"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop | ✅ | 0.0 s |
| 2 | Shopper | Skips the menu and goes straight to the pieces | ✅ | 0.6 s |
| 3 | Shopper | Opens search, closes it with Escape and is back where they were | ✅ | 1.5 s |
| 4 | Shopper | Opens a piece and adds it to the bag | ✅ | 2.8 s |
| 5 | Shopper | Fills in checkout, including the state and area lists, and reaches payment | ✅ | 3.2 s |
| 6 | Shopper | Uses the filter panel on a small screen without getting lost behind it | ✅ | 3.7 s |
