# Help while signing up — UAT report

Someone who mistypes, loses the code or already has an account is told what to do next.

_Written by [`sign-up-help.spec.ts`](./sign-up-help.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (7 of 7 steps) |
| **Date** | 2026-12-31 |
| **Duration** | 17.6 s |
| **Command** | `npm run uat -- sign-up-help` |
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

    S1["✅ 1 Shopper: Submits an empty form and is taken to the first field to fix"]:::pass
    S2["✅ 2 Shopper: Types half a phone number and a short password, and is told what is wrong with each"]:::pass
    S3["✅ 3 Shopper: Fixes it, then types the wrong code"]:::pass
    S4["✅ 4 Shopper: Asks for a new code once the wait is over, and signs in with it"]:::pass
    S5["✅ 5 Shopper: Signs up again with the same email and is told an account exists"]:::pass
    S6["✅ 6 Shopper: Types the wrong password and is not told which part was wrong"]:::pass
    S7["✅ 7 Shopper: Asks to reset a password for an unknown email and learns nothing about who has an account"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Shopper | Submits an empty form and is taken to the first field to fix | ✅ | 0.8 s |
| 2 | Shopper | Types half a phone number and a short password, and is told what is wrong with each | ✅ | 0.5 s |
| 3 | Shopper | Fixes it, then types the wrong code | ✅ | 1.2 s |
| 4 | Shopper | Asks for a new code once the wait is over, and signs in with it | ✅ | 1.8 s |
| 5 | Shopper | Signs up again with the same email and is told an account exists | ✅ | 1.4 s |
| 6 | Shopper | Types the wrong password and is not told which part was wrong | ✅ | 1.0 s |
| 7 | Shopper | Asks to reset a password for an unknown email and learns nothing about who has an account | ✅ | 10.0 s |
