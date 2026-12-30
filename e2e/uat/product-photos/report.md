# Product photos and video — UAT report

The owner adds several photos, chooses the cover and the order, and shoppers can look through them, zoom in and play a video.

_Written by [`product-photos.spec.ts`](./product-photos.spec.ts) on every run. Do not edit by hand: change the test and re-run._

## Last run status

| Field | Value |
| ----- | ----- |
| **Result** | ✅ **PASS** (9 of 9 steps) |
| **Date** | 2026-12-30 |
| **Duration** | 5.5 s |
| **Command** | `npm run uat -- product-photos` |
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

    S1["✅ 1 Setup: Put one wig in the shop without photos"]:::setup
    S2["✅ 2 Owner: Uploads three photos at once"]:::pass
    S3["✅ 3 Owner: Describes each photo, for shoppers who cannot see them"]:::pass
    S4["✅ 4 Owner: Moves one down, makes the back view the cover, and removes the side view"]:::pass
    S5["✅ 5 Owner: Still sees that order after reloading"]:::pass
    S6["✅ 6 Shopper: Looks through both photos on the product page"]:::pass
    S7["✅ 7 Shopper: Opens a photo full size, zooms in, and closes it with Escape"]:::pass
    S8["✅ 8 Owner: Adds a video"]:::pass
    S9["✅ 9 Shopper: Plays the video in the gallery"]:::pass

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9
```

## Per-step checklist

| # | Who | Step | Result | Time |
| --- | --- | ---- | ------ | ---- |
| 1 | Setup | Put one wig in the shop without photos | ✅ | 0.0 s |
| 2 | Owner | Uploads three photos at once | ✅ | 1.7 s |
| 3 | Owner | Describes each photo, for shoppers who cannot see them | ✅ | 0.2 s |
| 4 | Owner | Moves one down, makes the back view the cover, and removes the side view | ✅ | 0.3 s |
| 5 | Owner | Still sees that order after reloading | ✅ | 0.2 s |
| 6 | Shopper | Looks through both photos on the product page | ✅ | 0.4 s |
| 7 | Shopper | Opens a photo full size, zooms in, and closes it with Escape | ✅ | 0.5 s |
| 8 | Owner | Adds a video | ✅ | 1.2 s |
| 9 | Shopper | Plays the video in the gallery | ✅ | 0.4 s |
