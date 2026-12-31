# Account security — UAT report

A shopper can lock their account with a second step, hears about new browsers, and can move, copy or delete the account alone.

_Written by [`account-security.spec.ts`](./account-security.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (12 of 12 steps) |
| **Date** | 2026-12-31 |
| **Duration** | 22.1 s |
| **Command** | `npm run uat -- account-security` |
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

    S1["✅ 1 Setup: Put a wig in the shop and give a shopper an account"]:::setup
    S2["✅ 2 Shopper: Signs in from a new browser and gets an email about it"]:::pass
    S3["✅ 3 Shopper: Turns on two-step sign-in, after a wrong password and a wrong code"]:::pass
    S4["✅ 4 Shopper: Signs in with the password and a code from the app"]:::pass
    S5["✅ 5 Shopper: Loses the phone, signs in with a recovery code, and makes new ones"]:::pass
    S6["✅ 6 Shopper: Turns it off again"]:::pass
    S7["✅ 7 Shopper: Moves the account to a new email, and the old address is told"]:::pass
    S8["✅ 8 Shopper: Downloads a copy of their data"]:::pass
    S9["✅ 9 Shopper: The security page reads well and works on a computer and a phone"]:::pass
    S10["✅ 10 Shopper: Signs out of all devices, and the phone is signed out too"]:::pass
    S11["✅ 11 Shopper: Deletes the account and can no longer sign in"]:::pass
    S12["✅ 12 Shopper: Signs in with Google, and is asked for a phone number before paying"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put a wig in the shop and give a shopper an account | ✅ | 0.2 s |
| 2 | Shopper | Signs in from a new browser and gets an email about it | ✅ | 1.7 s |
| 3 | Shopper | Turns on two-step sign-in, after a wrong password and a wrong code | ✅ | 1.5 s |
| 4 | Shopper | Signs in with the password and a code from the app | ✅ | 2.1 s |
| 5 | Shopper | Loses the phone, signs in with a recovery code, and makes new ones | ✅ | 3.3 s |
| 6 | Shopper | Turns it off again | ✅ | 1.3 s |
| 7 | Shopper | Moves the account to a new email, and the old address is told | ✅ | 1.1 s |
| 8 | Shopper | Downloads a copy of their data | ✅ | 0.1 s |
| 9 | Shopper | The security page reads well and works on a computer and a phone | ✅ | 2.6 s |
| 10 | Shopper | Signs out of all devices, and the phone is signed out too | ✅ | 2.2 s |
| 11 | Shopper | Deletes the account and can no longer sign in | ✅ | 2.8 s |
| 12 | Shopper | Signs in with Google, and is asked for a phone number before paying | ✅ | 2.4 s |
