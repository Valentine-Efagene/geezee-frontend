# UAT journeys

Each folder is one journey: the test, and the `report.md` it rewrites on every run.

| Journey | Report |
| ------- | ------ |
| [Browsing the shop](shop-browsing/shop-browsing.spec.ts) | [report](shop-browsing/report.md) |
| [Guest checkout](guest-checkout/guest-checkout.spec.ts) | [report](guest-checkout/report.md) |
| [Payment retry](payment-retry/payment-retry.spec.ts) | [report](payment-retry/report.md) |
| [Resuming, cancelling and receipts](order-self-service/order-self-service.spec.ts) | [report](order-self-service/report.md) |
| [Paying in installments](installments/installments.spec.ts) | [report](installments/report.md) |
| [Customer account](account/account.spec.ts) | [report](account/report.md) |
| [Account security](account-security/account-security.spec.ts) | [report](account-security/report.md) |
| [Managing products](product-admin/product-admin.spec.ts) | [report](product-admin/report.md) |
| [Orders and refunds](orders-refunds/orders-refunds.spec.ts) | [report](orders-refunds/report.md) |
| [Choosing what to refund](refund-choices/refund-choices.spec.ts) | [report](refund-choices/report.md) |
| [Delivery, pickup and tracking](delivery/delivery.spec.ts) | [report](delivery/report.md) |
| [Paid pre-orders](pre-orders/pre-orders.spec.ts) | [report](pre-orders/report.md) |
| [Sales](sales/sales.spec.ts) | [report](sales/report.md) |
| [Claude](claude/claude.spec.ts) | [report](claude/report.md) |
| [Customer reviews](reviews/reviews.spec.ts) | [report](reviews/report.md) |
| [Wishlist and sharing](wishlist/wishlist.spec.ts) | [report](wishlist/report.md) |
| [Store settings](store-settings/store-settings.spec.ts) | [report](store-settings/report.md) |
| [Home page, bag and menus](bag-and-menus/bag-and-menus.spec.ts) | [report](bag-and-menus/report.md) |
| [Help while signing up](sign-up-help/sign-up-help.spec.ts) | [report](sign-up-help/report.md) |
| [Product photos and video](product-photos/product-photos.spec.ts) | [report](product-photos/report.md) |
| [Shop content](shop-content/shop-content.spec.ts) | [report](shop-content/report.md) |
| [One wig in several colours](colour-options/colour-options.spec.ts) | [report](colour-options/report.md) |
| [When the owner makes a mistake](owner-mistakes/owner-mistakes.spec.ts) | [report](owner-mistakes/report.md) |
| [Finance](finance/finance.spec.ts) | [report](finance/report.md) |
| [One money story](money-story/money-story.spec.ts) | [report](money-story/report.md) |
| [Email and document wording](templates/templates.spec.ts) | [report](templates/report.md) |
| [When the shop's server is down](outage/outage.spec.ts) | [report](outage/report.md) |
| [Search engines, sharing and browser safety](launch-checks/launch-checks.spec.ts) | [report](launch-checks/report.md) |
| [Usability: every shop screen](usability-shop-screens/usability-shop-screens.spec.ts) | [report](usability-shop-screens/report.md) |
| [Usability: every dashboard screen](usability-owner-screens/usability-owner-screens.spec.ts) | [report](usability-owner-screens/report.md) |
| [Usability: keyboard only](usability-keyboard/usability-keyboard.spec.ts) | [report](usability-keyboard/report.md) |
| [Usability: on a phone](usability-phone/usability-phone.spec.ts) | [report](usability-phone/report.md) |
| [Usability: speed and comfort](usability-speed/usability-speed.spec.ts) | [report](usability-speed/report.md) |

- [Coverage](coverage.md): screens, actions and code that the last full run reached
- [Feature check](features.md): what an online shop needs, what this one has and what is missing
- [Usability sessions](usability-sessions.md): a script for trying the shop with real people

## Run

Needs Docker Desktop with Kubernetes turned on, `kubectl`, `helm`, and the API repo at `../api` (or set `UAT_API_DIR`). The first time, install the browser:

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

- [`stack.ts`](support/stack.ts) puts the current API code on new databases in the `geezee-test` Kubernetes namespace, with
  stand-ins for Paystack, email and photo storage. The chart and scripts are in the API repo, under `infra/k8s`. The site is a
  production build in `.next/uat` on this computer (3130). Three of these run side by side, each on its own ports; set
  `UAT_WORKERS=1` for one at a time. Your dev database and normal build are not touched.
- The cluster stays up afterwards, so the next run starts sooner. `npm run test:down` in `../api` removes it.
- `npm run uat` checks memory first. If it is short, it offers the spot runner, which is a paid server and needs your yes.
  `TEST_LOCAL=1 npm run uat` runs here anyway.
- The stand-in Paystack has a page with a good card, a declined card and a payment whose webhook never arrives. It signs its webhooks and refuses a reused reference.
- [`usability.ts`](support/usability.ts) holds the usability checks: WCAG 2.2 AA through axe, no sideways scrolling down to
  320px, 16px fields on phones, one heading, plain words and no browser errors.
- [`coverage.ts`](support/coverage.ts) notes each screen opened and each API request the site makes. A full run fails if
  any screen or action is missed. A new endpoint that needs no screen is listed there with the reason.
- Steps run in order and share a browser. A failure does not stop later steps, so one early failure can cause several.
- The API's real limits apply: 5 sign-ins per account in 15 minutes, and 10 sign-ups an hour. A normal run stays inside
  them. With a stack left open, or `--repeat-each`, you will hit them and see "Too many attempts": restart the stack.

## Rules

- **Shopper**, **Owner** and **Rider** steps only use what is on screen: buttons, links and emailed codes. If a button is missing, the
  step fails. **Setup** steps may use the API or database, and are marked as setup in the report.
- Add a journey as a folder with `<name>.spec.ts` that calls `uatJourney(...)`, then add it to the table above.
