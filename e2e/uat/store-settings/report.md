# Store settings — UAT report

The owner changes how shoppers reach the shop and what delivery costs, and shoppers see the change straight away.

_Written by [`store-settings.spec.ts`](./store-settings.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (13 of 13 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 56.3 s |
| **Command** | `npm run uat -- store-settings` |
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

    S1["✅ 1 Owner: Enters a WhatsApp number, email and Instagram link"]:::pass
    S2["✅ 2 Shopper: Finds the new details on the contact page and the WhatsApp button"]:::pass
    S3["✅ 3 Owner: Is stopped from saving a bad link, and told which field"]:::pass
    S4["✅ 4 Owner: Removes the WhatsApp number and the button goes away"]:::pass
    S5["✅ 5 Setup: A ₦90,000 wig is on sale"]:::setup
    S6["✅ 6 Owner: Writes a length guide, and shoppers see only the parts that are written"]:::pass
    S7["✅ 7 Owner: Changes the delivery fee, and cannot leave it blank"]:::pass
    S8["✅ 8 Owner: Chooses how many wrong delivery codes a rider may enter"]:::pass
    S9["✅ 9 Shopper: Sees the new fee at checkout"]:::pass
    S10["✅ 10 Owner: Sets ₦2,000 for Lagos and leaves Oyo on the default"]:::pass
    S11["✅ 11 Shopper: Is asked for a state before seeing a total, and each state shows its own fee"]:::pass
    S12["✅ 12 Shopper: Goes to pay for Lagos, comes back, switches to Oyo and pays the Oyo total"]:::pass
    S13["✅ 13 Owner: Makes Lagos free, then puts it back on the default"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10 --> S11 --> S12 --> S13
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Owner | Enters a WhatsApp number, email and Instagram link | ✅ | 6.9 s |
| 2 | Shopper | Finds the new details on the contact page and the WhatsApp button | ✅ | 3.4 s |
| 3 | Owner | Is stopped from saving a bad link, and told which field | ✅ | 2.0 s |
| 4 | Owner | Removes the WhatsApp number and the button goes away | ✅ | 1.2 s |
| 5 | Setup | A ₦90,000 wig is on sale | ✅ | 0.4 s |
| 6 | Owner | Writes a length guide, and shoppers see only the parts that are written | ✅ | 1.9 s |
| 7 | Owner | Changes the delivery fee, and cannot leave it blank | ✅ | 0.9 s |
| 8 | Owner | Chooses how many wrong delivery codes a rider may enter | ✅ | 0.4 s |
| 9 | Shopper | Sees the new fee at checkout | ✅ | 0.9 s |
| 10 | Owner | Sets ₦2,000 for Lagos and leaves Oyo on the default | ✅ | 5.0 s |
| 11 | Shopper | Is asked for a state before seeing a total, and each state shows its own fee | ✅ | 6.3 s |
| 12 | Shopper | Goes to pay for Lagos, comes back, switches to Oyo and pays the Oyo total | ✅ | 16.5 s |
| 13 | Owner | Makes Lagos free, then puts it back on the default | ✅ | 6.3 s |
