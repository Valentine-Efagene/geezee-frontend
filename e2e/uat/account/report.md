# Customer account — UAT report

A shopper creates an account, sees their orders in it, and stays in control of the password and session.

_Written by [`account.spec.ts`](./account.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (17 of 17 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 60.0 s |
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
    S6["✅ 6 Shopper: Starts a second order without paying, and filters the past orders"]:::pass
    S7["✅ 7 Shopper: Changes the phone number on the profile"]:::pass
    S8["✅ 8 Shopper: Adds a second address, corrects it, makes it the default and deletes the first"]:::pass
    S9["✅ 9 Shopper: The profile and address pages read well and work on a computer and a phone"]:::pass
    S10["✅ 10 Shopper: The account page reads well and works on a computer and a phone"]:::pass
    S11["✅ 11 Shopper: Changes the password"]:::pass
    S12["✅ 12 Shopper: Is still signed in when the session renews after that change"]:::pass
    S13["✅ 13 Shopper: Stays signed in when the connection drops while the session renews"]:::pass
    S14["✅ 14 Shopper: Signs out in one tab and the other tab follows"]:::pass
    S15["✅ 15 Shopper: Cannot sign in with the old password"]:::pass
    S16["✅ 16 Shopper: Resets a forgotten password with an emailed code"]:::pass
    S17["✅ 17 Shopper: Cannot open the owner's dashboard"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12 --> S13 --> S14 --> S15 --> S16 --> S17
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop | ✅ | 0.2 s |
| 2 | Shopper | Signs up and is asked for the emailed code | ✅ | 3.3 s |
| 3 | Shopper | Sees the resend button count down | ✅ | 1.5 s |
| 4 | Shopper | Closes the tab, signs in later, and confirms with the code | ✅ | 3.6 s |
| 5 | Shopper | Buys a wig while signed in and finds it in the account | ✅ | 14.4 s |
| 6 | Shopper | Starts a second order without paying, and filters the past orders | ✅ | 6.9 s |
| 7 | Shopper | Changes the phone number on the profile | ✅ | 1.5 s |
| 8 | Shopper | Adds a second address, corrects it, makes it the default and deletes the first | ✅ | 4.0 s |
| 9 | Shopper | The profile and address pages read well and work on a computer and a phone | ✅ | 7.4 s |
| 10 | Shopper | The account page reads well and works on a computer and a phone | ✅ | 4.3 s |
| 11 | Shopper | Changes the password | ✅ | 2.4 s |
| 12 | Shopper | Is still signed in when the session renews after that change | ✅ | 0.8 s |
| 13 | Shopper | Stays signed in when the connection drops while the session renews | ✅ | 0.9 s |
| 14 | Shopper | Signs out in one tab and the other tab follows | ✅ | 2.7 s |
| 15 | Shopper | Cannot sign in with the old password | ✅ | 1.4 s |
| 16 | Shopper | Resets a forgotten password with an emailed code | ✅ | 3.0 s |
| 17 | Shopper | Cannot open the owner's dashboard | ✅ | 0.3 s |
