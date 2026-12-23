# UAT journeys

Each folder is one journey: the test, and the `report.md` it rewrites on every run.

| Journey | Report |
| ------- | ------ |
| [Browsing the shop](shop-browsing/shop-browsing.spec.ts) | [report](shop-browsing/report.md) |
| [Guest checkout](guest-checkout/guest-checkout.spec.ts) | [report](guest-checkout/report.md) |
| [Payment retry](payment-retry/payment-retry.spec.ts) | [report](payment-retry/report.md) |
| [Customer account](account/account.spec.ts) | [report](account/report.md) |
| [Managing products](product-admin/product-admin.spec.ts) | [report](product-admin/report.md) |
| [Orders and refunds](orders-refunds/orders-refunds.spec.ts) | [report](orders-refunds/report.md) |
| [Delivery, pickup and tracking](delivery/delivery.spec.ts) | [report](delivery/report.md) |
| [Waitlist](waitlist/waitlist.spec.ts) | [report](waitlist/report.md) |
| [Store settings](store-settings/store-settings.spec.ts) | [report](store-settings/report.md) |

## Run

Needs Docker, Java 17+, Maven, and the API repo at `../api` (or set `UAT_API_DIR`). The first time, install the browser:

```bash
npx playwright install chromium
```

Then run every journey:

```bash
npm run uat
```

One journey:

```bash
npm run uat -- guest-checkout
```

Use `uat:headed` in place of `uat` to watch. After a failure, `npx playwright show-report` has screenshots and a trace.

While writing tests, keep the stack open in one terminal:

```bash
npm run uat:stack
```

And run against it from another:

```bash
UAT_REUSE_STACK=1 npm run uat -- account
```

## How it works

- [`stack.ts`](support/stack.ts) starts a throwaway Postgres (port 55436), the real API (30012), a production build of
  this site in `.next/uat` (3105), and stand-ins for Paystack, email and photo storage (30098). It removes them
  afterwards. Your dev database and normal build are not touched.
- The stand-in Paystack has a page with a good card, a declined card and a payment whose webhook never arrives. It signs its webhooks and refuses a reused reference.
- Steps run in order and share a browser. A failure does not stop later steps, so one early failure can cause several.
- The API's real limits apply: 5 sign-ins per account in 15 minutes, and 10 sign-ups an hour. A normal run stays inside
  them. With a stack left open, or `--repeat-each`, you will hit them and see "Too many attempts": restart the stack.

## Rules

- **Shopper** and **Owner** steps only use what is on screen: buttons, links and emailed codes. If a button is missing, the
  step fails. **Setup** steps may use the API or database, and are marked as setup in the report.
- Add a journey as a folder with `<name>.spec.ts` that calls `uatJourney(...)`, then add it to the table above.
