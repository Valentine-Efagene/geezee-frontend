# Usability: on a phone — UAT report

Most customers, and the owner between fittings, use a phone. Buying is short, and the dashboard's daily jobs work there too.

_Written by [`usability-phone.spec.ts`](./usability-phone.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (9 of 9 steps) |
| **Date** | 2026-12-31 |
| **Duration** | 15.5 s |
| **Command** | `npm run uat -- usability-phone` |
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

    S1["✅ 1 Setup: Put two wigs in the shop"]:::setup
    S2["✅ 2 Shopper: Goes from the home page to checkout in four taps"]:::pass
    S3["✅ 3 Shopper: Sees price, stock, delivery and returns before deciding"]:::pass
    S4["✅ 4 Shopper: Gets the right keyboard for each field, and the phone can fill the form in"]:::pass
    S5["✅ 5 Shopper: Types a bad phone number and is told how to fix it, next to the field"]:::pass
    S6["✅ 6 Shopper: Pays, and the confirmation fits the screen"]:::pass
    S7["✅ 7 Owner: Moves between screens with the phone menu"]:::pass
    S8["✅ 8 Owner: Marks the order as on its way from the phone"]:::pass
    S9["✅ 9 Owner: Lists a new wig from the phone, photo included"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put two wigs in the shop | ✅ | 0.0 s |
| 2 | Shopper | Goes from the home page to checkout in four taps | ✅ | 2.0 s |
| 3 | Shopper | Sees price, stock, delivery and returns before deciding | ✅ | 0.5 s |
| 4 | Shopper | Gets the right keyboard for each field, and the phone can fill the form in | ✅ | 0.1 s |
| 5 | Shopper | Types a bad phone number and is told how to fix it, next to the field | ✅ | 1.3 s |
| 6 | Shopper | Pays, and the confirmation fits the screen | ✅ | 0.9 s |
| 7 | Owner | Moves between screens with the phone menu | ✅ | 5.1 s |
| 8 | Owner | Marks the order as on its way from the phone | ✅ | 1.9 s |
| 9 | Owner | Lists a new wig from the phone, photo included | ✅ | 2.5 s |
