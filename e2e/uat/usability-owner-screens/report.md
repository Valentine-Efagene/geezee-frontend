# Usability: every dashboard screen — UAT report

Each screen meets WCAG 2.2 AA, fits phones down to 320px without sideways scrolling, does not make an iPhone zoom in, and has a clear heading, plain words and no hidden errors.

_Written by [`usability-owner-screens.spec.ts`](./usability-owner-screens.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (24 of 24 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 76.3 s |
| **Command** | `npm run uat -- usability-owner-screens` |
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
    S2["✅ 2 Owner: Signs in"]:::pass
    S3["✅ 3 Owner: Account: reads well and works on a computer and a phone"]:::pass
    S4["✅ 4 Owner: Security: reads well and works on a computer and a phone"]:::pass
    S5["✅ 5 Owner: Change password: reads well and works on a computer and a phone"]:::pass
    S6["✅ 6 Owner: Overview: reads well and works on a computer and a phone"]:::pass
    S7["✅ 7 Owner: Deliveries: reads well and works on a computer and a phone"]:::pass
    S8["✅ 8 Owner: Order: reads well and works on a computer and a phone"]:::pass
    S9["✅ 9 Owner: Reviews: reads well and works on a computer and a phone"]:::pass
    S10["✅ 10 Owner: Catalog: reads well and works on a computer and a phone"]:::pass
    S11["✅ 11 Owner: New product: reads well and works on a computer and a phone"]:::pass
    S12["✅ 12 Owner: Edit product: reads well and works on a computer and a phone"]:::pass
    S13["✅ 13 Owner: Store settings: reads well and works on a computer and a phone"]:::pass
    S14["✅ 14 Owner: Shop content: reads well and works on a computer and a phone"]:::pass
    S15["✅ 15 Owner: Edit a page: reads well and works on a computer and a phone"]:::pass
    S16["✅ 16 Owner: Texture tiles: reads well and works on a computer and a phone"]:::pass
    S17["✅ 17 Owner: Email templates: reads well and works on a computer and a phone"]:::pass
    S18["✅ 18 Owner: Document templates: reads well and works on a computer and a phone"]:::pass
    S19["✅ 19 Owner: Finance summary: reads well and works on a computer and a phone"]:::pass
    S20["✅ 20 Owner: Finance orders: reads well and works on a computer and a phone"]:::pass
    S21["✅ 21 Owner: Refunds: reads well and works on a computer and a phone"]:::pass
    S22["✅ 22 Owner: Settlements: reads well and works on a computer and a phone"]:::pass
    S23["✅ 23 Owner: Journal: reads well and works on a computer and a phone"]:::pass
    S24["✅ 24 Owner: Accounts: reads well and works on a computer and a phone"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12 --> S13 --> S14 --> S15 --> S16 --> S17 --> S18 --> S19 --> S20 --> S21 --> S22 --> S23 --> S24
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Stock the shop and pay for one order | ✅ | 2.7 s |
| 2 | Owner | Signs in | ✅ | 0.4 s |
| 3 | Owner | Account: reads well and works on a computer and a phone | ✅ | 1.6 s |
| 4 | Owner | Security: reads well and works on a computer and a phone | ✅ | 1.2 s |
| 5 | Owner | Change password: reads well and works on a computer and a phone | ✅ | 1.1 s |
| 6 | Owner | Overview: reads well and works on a computer and a phone | ✅ | 1.8 s |
| 7 | Owner | Deliveries: reads well and works on a computer and a phone | ✅ | 1.5 s |
| 8 | Owner | Order: reads well and works on a computer and a phone | ✅ | 2.0 s |
| 9 | Owner | Reviews: reads well and works on a computer and a phone | ✅ | 1.1 s |
| 10 | Owner | Catalog: reads well and works on a computer and a phone | ✅ | 1.1 s |
| 11 | Owner | New product: reads well and works on a computer and a phone | ✅ | 1.6 s |
| 12 | Owner | Edit product: reads well and works on a computer and a phone | ✅ | 2.2 s |
| 13 | Owner | Store settings: reads well and works on a computer and a phone | ✅ | 2.2 s |
| 14 | Owner | Shop content: reads well and works on a computer and a phone | ✅ | 1.5 s |
| 15 | Owner | Edit a page: reads well and works on a computer and a phone | ✅ | 1.7 s |
| 16 | Owner | Texture tiles: reads well and works on a computer and a phone | ✅ | 1.9 s |
| 17 | Owner | Email templates: reads well and works on a computer and a phone | ✅ | 2.7 s |
| 18 | Owner | Document templates: reads well and works on a computer and a phone | ✅ | 3.7 s |
| 19 | Owner | Finance summary: reads well and works on a computer and a phone | ✅ | 3.4 s |
| 20 | Owner | Finance orders: reads well and works on a computer and a phone | ✅ | 13.8 s |
| 21 | Owner | Refunds: reads well and works on a computer and a phone | ✅ | 10.2 s |
| 22 | Owner | Settlements: reads well and works on a computer and a phone | ✅ | 8.3 s |
| 23 | Owner | Journal: reads well and works on a computer and a phone | ✅ | 2.6 s |
| 24 | Owner | Accounts: reads well and works on a computer and a phone | ✅ | 5.1 s |
