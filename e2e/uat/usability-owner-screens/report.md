# Usability: every dashboard screen — UAT report

Each screen meets WCAG 2.2 AA, fits phones down to 320px without sideways scrolling, does not make an iPhone zoom in, and has a clear heading, plain words and no hidden errors.

_Written by [`usability-owner-screens.spec.ts`](./usability-owner-screens.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (34 of 34 steps) |
| **Date** | 2027-01-01 |
| **Duration** | 104.6 s |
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

    S1["✅ 1 Setup: Stock the shop and pay for one order, and part of another"]:::setup
    S2["✅ 2 Owner: Signs in"]:::pass
    S3["✅ 3 Owner: Account: reads well and works on a computer and a phone"]:::pass
    S4["✅ 4 Owner: Security: reads well and works on a computer and a phone"]:::pass
    S5["✅ 5 Owner: Change password: reads well and works on a computer and a phone"]:::pass
    S6["✅ 6 Owner: Overview: reads well and works on a computer and a phone"]:::pass
    S7["✅ 7 Owner: Deliveries: reads well and works on a computer and a phone"]:::pass
    S8["✅ 8 Owner: Order: reads well and works on a computer and a phone"]:::pass
    S9["✅ 9 Owner: Part-paid orders: reads well and works on a computer and a phone"]:::pass
    S10["✅ 10 Owner: Part-paid order: reads well and works on a computer and a phone"]:::pass
    S11["✅ 11 Owner: To stock: reads well and works on a computer and a phone"]:::pass
    S12["✅ 12 Owner: Payment plans: reads well and works on a computer and a phone"]:::pass
    S13["✅ 13 Owner: New payment plan: reads well and works on a computer and a phone"]:::pass
    S14["✅ 14 Owner: Edit payment plan: reads well and works on a computer and a phone"]:::pass
    S15["✅ 15 Owner: Claude: reads well and works on a computer and a phone"]:::pass
    S16["✅ 16 Owner: Sales: reads well and works on a computer and a phone"]:::pass
    S17["✅ 17 Owner: New sale: reads well and works on a computer and a phone"]:::pass
    S18["✅ 18 Owner: Edit sale: reads well and works on a computer and a phone"]:::pass
    S19["✅ 19 Owner: Reviews: reads well and works on a computer and a phone"]:::pass
    S20["✅ 20 Owner: Catalog: reads well and works on a computer and a phone"]:::pass
    S21["✅ 21 Owner: New product: reads well and works on a computer and a phone"]:::pass
    S22["✅ 22 Owner: Edit product: reads well and works on a computer and a phone"]:::pass
    S23["✅ 23 Owner: Store settings: reads well and works on a computer and a phone"]:::pass
    S24["✅ 24 Owner: Shop content: reads well and works on a computer and a phone"]:::pass
    S25["✅ 25 Owner: Edit a page: reads well and works on a computer and a phone"]:::pass
    S26["✅ 26 Owner: Texture tiles: reads well and works on a computer and a phone"]:::pass
    S27["✅ 27 Owner: Email templates: reads well and works on a computer and a phone"]:::pass
    S28["✅ 28 Owner: Document templates: reads well and works on a computer and a phone"]:::pass
    S29["✅ 29 Owner: Finance summary: reads well and works on a computer and a phone"]:::pass
    S30["✅ 30 Owner: Finance orders: reads well and works on a computer and a phone"]:::pass
    S31["✅ 31 Owner: Refunds: reads well and works on a computer and a phone"]:::pass
    S32["✅ 32 Owner: Settlements: reads well and works on a computer and a phone"]:::pass
    S33["✅ 33 Owner: Journal: reads well and works on a computer and a phone"]:::pass
    S34["✅ 34 Owner: Accounts: reads well and works on a computer and a phone"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12 --> S13 --> S14 --> S15 --> S16 --> S17 --> S18 --> S19 --> S20 --> S21 --> S22 --> S23 --> S24 --> S25 --> S26 --> S27 --> S28 --> S29 --> S30 --> S31 --> S32 --> S33 --> S34
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Stock the shop and pay for one order, and part of another | ✅ | 7.3 s |
| 2 | Owner | Signs in | ✅ | 0.9 s |
| 3 | Owner | Account: reads well and works on a computer and a phone | ✅ | 3.3 s |
| 4 | Owner | Security: reads well and works on a computer and a phone | ✅ | 2.4 s |
| 5 | Owner | Change password: reads well and works on a computer and a phone | ✅ | 2.1 s |
| 6 | Owner | Overview: reads well and works on a computer and a phone | ✅ | 2.7 s |
| 7 | Owner | Deliveries: reads well and works on a computer and a phone | ✅ | 2.4 s |
| 8 | Owner | Order: reads well and works on a computer and a phone | ✅ | 4.1 s |
| 9 | Owner | Part-paid orders: reads well and works on a computer and a phone | ✅ | 2.3 s |
| 10 | Owner | Part-paid order: reads well and works on a computer and a phone | ✅ | 3.0 s |
| 11 | Owner | To stock: reads well and works on a computer and a phone | ✅ | 2.3 s |
| 12 | Owner | Payment plans: reads well and works on a computer and a phone | ✅ | 2.5 s |
| 13 | Owner | New payment plan: reads well and works on a computer and a phone | ✅ | 3.0 s |
| 14 | Owner | Edit payment plan: reads well and works on a computer and a phone | ✅ | 4.2 s |
| 15 | Owner | Claude: reads well and works on a computer and a phone | ✅ | 3.8 s |
| 16 | Owner | Sales: reads well and works on a computer and a phone | ✅ | 3.9 s |
| 17 | Owner | New sale: reads well and works on a computer and a phone | ✅ | 4.9 s |
| 18 | Owner | Edit sale: reads well and works on a computer and a phone | ✅ | 3.8 s |
| 19 | Owner | Reviews: reads well and works on a computer and a phone | ✅ | 2.9 s |
| 20 | Owner | Catalog: reads well and works on a computer and a phone | ✅ | 3.2 s |
| 21 | Owner | New product: reads well and works on a computer and a phone | ✅ | 2.8 s |
| 22 | Owner | Edit product: reads well and works on a computer and a phone | ✅ | 3.9 s |
| 23 | Owner | Store settings: reads well and works on a computer and a phone | ✅ | 4.0 s |
| 24 | Owner | Shop content: reads well and works on a computer and a phone | ✅ | 2.3 s |
| 25 | Owner | Edit a page: reads well and works on a computer and a phone | ✅ | 2.6 s |
| 26 | Owner | Texture tiles: reads well and works on a computer and a phone | ✅ | 2.4 s |
| 27 | Owner | Email templates: reads well and works on a computer and a phone | ✅ | 3.0 s |
| 28 | Owner | Document templates: reads well and works on a computer and a phone | ✅ | 2.3 s |
| 29 | Owner | Finance summary: reads well and works on a computer and a phone | ✅ | 2.8 s |
| 30 | Owner | Finance orders: reads well and works on a computer and a phone | ✅ | 2.3 s |
| 31 | Owner | Refunds: reads well and works on a computer and a phone | ✅ | 2.5 s |
| 32 | Owner | Settlements: reads well and works on a computer and a phone | ✅ | 2.5 s |
| 33 | Owner | Journal: reads well and works on a computer and a phone | ✅ | 2.9 s |
| 34 | Owner | Accounts: reads well and works on a computer and a phone | ✅ | 2.5 s |
