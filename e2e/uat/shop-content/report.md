# Shop content — UAT report

The owner changes the home page tiles, the About page, the FAQ and a policy, and shoppers read the new words straight away.

_Written by [`shop-content.spec.ts`](./shop-content.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (10 of 10 steps) |
| **Date** | 2027-01-01 |
| **Duration** | 17.7 s |
| **Command** | `npm run uat -- shop-content` |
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

    S1["✅ 1 Setup: Put one wavy wig in the shop"]:::setup
    S2["✅ 2 Shopper: Reads the pages as they were before the owner changes anything"]:::pass
    S3["✅ 3 Owner: Writes the About page with a heading, bold text and a link"]:::pass
    S4["✅ 4 Owner: Adds an FAQ, and changes the privacy policy. Its date becomes today"]:::pass
    S5["✅ 5 Owner: Is stopped from emptying a policy, then gives the terms a date of their own"]:::pass
    S6["✅ 6 Owner: Gives the wavy tile a new picture and words"]:::pass
    S7["✅ 7 Shopper: Sees every change"]:::pass
    S8["✅ 8 Shopper: Is sent to the shop's email to start a return, and to WhatsApp once the shop has a number"]:::pass
    S9["✅ 9 Shopper: Stops reading about a restocking fee once the owner sets it to 0, and reads it on a rewritten policy once it is 10"]:::pass
    S10["✅ 10 Shopper: Is safe even if a script got into a page"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wavy wig in the shop | ✅ | 0.0 s |
| 2 | Shopper | Reads the pages as they were before the owner changes anything | ✅ | 1.5 s |
| 3 | Owner | Writes the About page with a heading, bold text and a link | ✅ | 2.6 s |
| 4 | Owner | Adds an FAQ, and changes the privacy policy. Its date becomes today | ✅ | 1.7 s |
| 5 | Owner | Is stopped from emptying a policy, then gives the terms a date of their own | ✅ | 1.4 s |
| 6 | Owner | Gives the wavy tile a new picture and words | ✅ | 1.6 s |
| 7 | Shopper | Sees every change | ✅ | 1.9 s |
| 8 | Shopper | Is sent to the shop's email to start a return, and to WhatsApp once the shop has a number | ✅ | 1.7 s |
| 9 | Shopper | Stops reading about a restocking fee once the owner sets it to 0, and reads it on a rewritten policy once it is 10 | ✅ | 3.6 s |
| 10 | Shopper | Is safe even if a script got into a page | ✅ | 0.8 s |
