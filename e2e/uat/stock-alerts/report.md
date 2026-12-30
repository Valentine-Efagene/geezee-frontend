# Back-in-stock alerts — UAT report

A shopper asks to hear when a sold-out length returns, and gets one email the moment the owner restocks it.

_Written by [`stock-alerts.spec.ts`](./stock-alerts.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (5 of 5 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 4.0 s |
| **Command** | `npm run uat -- stock-alerts` |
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

    S1["✅ 1 Setup: Put a wig in the shop with one length sold out"]:::setup
    S2["✅ 2 Shopper: Chooses the sold-out length and leaves an email"]:::pass
    S3["✅ 3 Shopper: Can still buy the length that is in stock"]:::pass
    S4["✅ 4 Owner: Sees who is waiting and restocks it"]:::pass
    S5["✅ 5 Shopper: Gets one email, whose link opens that length ready to buy"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put a wig in the shop with one length sold out | ✅ | 0.1 s |
| 2 | Shopper | Chooses the sold-out length and leaves an email | ✅ | 0.7 s |
| 3 | Shopper | Can still buy the length that is in stock | ✅ | 0.1 s |
| 4 | Owner | Sees who is waiting and restocks it | ✅ | 1.6 s |
| 5 | Shopper | Gets one email, whose link opens that length ready to buy | ✅ | 0.3 s |
