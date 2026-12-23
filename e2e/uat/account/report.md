# Customer account — UAT report

A shopper creates an account, sees their orders in it, and stays in control of the password and session.

_Written by [`account.spec.ts`](./account.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (12 of 12 steps) |
| **Date** | 2026-12-23 |
| **Duration** | 13.8 s |
| **Command** | `npm run uat -- account` |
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
    S2["✅ 2 Shopper: Signs up and is asked for the emailed code"]:::pass
    S3["✅ 3 Shopper: Sees the resend button count down"]:::pass
    S4["✅ 4 Shopper: Closes the tab, signs in later, and confirms with the code"]:::pass
    S5["✅ 5 Shopper: Buys a wig while signed in and finds it in the account"]:::pass
    S6["✅ 6 Shopper: Changes the password"]:::pass
    S7["✅ 7 Shopper: Is still signed in when the session renews after that change"]:::pass
    S8["✅ 8 Shopper: Stays signed in when the connection drops while the session renews"]:::pass
    S9["✅ 9 Shopper: Signs out in one tab and the other tab follows"]:::pass
    S10["✅ 10 Shopper: Cannot sign in with the old password"]:::pass
    S11["✅ 11 Shopper: Resets a forgotten password with an emailed code"]:::pass
    S12["✅ 12 Shopper: Cannot open the owner's dashboard"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop | ✅ | 0.1 s |
| 2 | Shopper | Signs up and is asked for the emailed code | ✅ | 1.3 s |
| 3 | Shopper | Sees the resend button count down | ✅ | 0.9 s |
| 4 | Shopper | Closes the tab, signs in later, and confirms with the code | ✅ | 1.3 s |
| 5 | Shopper | Buys a wig while signed in and finds it in the account | ✅ | 4.4 s |
| 6 | Shopper | Changes the password | ✅ | 1.1 s |
| 7 | Shopper | Is still signed in when the session renews after that change | ✅ | 0.5 s |
| 8 | Shopper | Stays signed in when the connection drops while the session renews | ✅ | 0.3 s |
| 9 | Shopper | Signs out in one tab and the other tab follows | ✅ | 0.9 s |
| 10 | Shopper | Cannot sign in with the old password | ✅ | 0.7 s |
| 11 | Shopper | Resets a forgotten password with an emailed code | ✅ | 1.0 s |
| 12 | Shopper | Cannot open the owner's dashboard | ✅ | 0.5 s |
