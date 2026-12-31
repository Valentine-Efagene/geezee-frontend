# Wishlist and sharing — UAT report

A shopper saves pieces for later without an account, keeps them after signing in, and can send one to a friend.

_Written by [`wishlist.spec.ts`](./wishlist.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (6 of 6 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 5.3 s |
| **Command** | `npm run uat -- wishlist` |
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

    S1["✅ 1 Setup: Put two wigs in the shop and give a shopper an account"]:::setup
    S2["✅ 2 Shopper: Saves both pieces without an account and finds them after reloading"]:::pass
    S3["✅ 3 Shopper: Copies a link to one of them"]:::pass
    S4["✅ 4 Shopper: Signs in and the pieces move to the account"]:::pass
    S5["✅ 5 Shopper: Removes one, and it stays removed"]:::pass
    S6["✅ 6 Shopper: Is told when a change could not be saved"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put two wigs in the shop and give a shopper an account | ✅ | 0.5 s |
| 2 | Shopper | Saves both pieces without an account and finds them after reloading | ✅ | 1.1 s |
| 3 | Shopper | Copies a link to one of them | ✅ | 0.3 s |
| 4 | Shopper | Signs in and the pieces move to the account | ✅ | 1.3 s |
| 5 | Shopper | Removes one, and it stays removed | ✅ | 0.9 s |
| 6 | Shopper | Is told when a change could not be saved | ✅ | 0.1 s |
