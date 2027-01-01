# Claude — UAT report

The owner lets Claude look things up in the shop, sees what it is allowed to read before saying yes, and can end it at any time.

_Written by [`claude.spec.ts`](./claude.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (7 of 7 steps) |
| **Date** | 2027-01-01 |
| **Duration** | 7.8 s |
| **Command** | `npm run uat -- claude` |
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

    S1["✅ 1 Setup: Put a wig in the shop, with Claude turned off"]:::setup
    S2["✅ 2 Owner: Turns Claude on and copies the address"]:::pass
    S3["✅ 3 Owner: Says no to a request, and Claude is told"]:::pass
    S4["✅ 4 Owner: Reads what Claude will see, then connects it"]:::pass
    S5["✅ 5 Owner: Shares contact details with it"]:::pass
    S6["✅ 6 Owner: Disconnects it, and it can no longer look anything up"]:::pass
    S7["✅ 7 Shopper: Is asked to sign in when opening a request"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put a wig in the shop, with Claude turned off | ✅ | 0.3 s |
| 2 | Owner | Turns Claude on and copies the address | ✅ | 1.7 s |
| 3 | Owner | Says no to a request, and Claude is told | ✅ | 0.6 s |
| 4 | Owner | Reads what Claude will see, then connects it | ✅ | 2.6 s |
| 5 | Owner | Shares contact details with it | ✅ | 1.0 s |
| 6 | Owner | Disconnects it, and it can no longer look anything up | ✅ | 0.4 s |
| 7 | Shopper | Is asked to sign in when opening a request | ✅ | 0.5 s |
