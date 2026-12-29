# Feature check

What a customer or shop owner expects from an online shop, checked against [the PRD](../../docs/PRD.md) and common
e-commerce practice. "Covered by" names the UAT journey that proves it.

## Works

| Feature | Covered by |
| ------- | ---------- |
| Browse, filter by range, texture, lace, colour and stock, sort, search | [shop-browsing](shop-browsing/report.md) |
| Product page with photos, lengths, price, stock, delivery and returns | [product-photos](product-photos/report.md), [usability-phone](usability-phone/report.md) |
| Bag that survives closing the tab, with stock limits | [bag-and-menus](bag-and-menus/report.md) |
| Guest checkout with Paystack, confirmation page and email | [guest-checkout](guest-checkout/report.md) |
| Declined, abandoned, late and changed-price payments | [payment-retry](payment-retry/report.md), [product-admin](product-admin/report.md) |
| Track an order without an account; pickup or delivery | [delivery](delivery/report.md) |
| Accounts, order history, password change and reset | [account](account/report.md), [sign-up-help](sign-up-help/report.md) |
| Coming-soon products with a waitlist | [waitlist](waitlist/report.md) |
| Prices shown in other currencies (payment is in naira) | [bag-and-menus](bag-and-menus/report.md) |
| Policies, contact page and WhatsApp button | [shop-browsing](shop-browsing/report.md), [store-settings](store-settings/report.md) |
| Search engine listing, link previews, 404 pages, secure headers | [launch-checks](launch-checks/report.md) |
| Owner: products, photos, lengths, prices, stock, low-stock list | [product-admin](product-admin/report.md), [owner-mistakes](owner-mistakes/report.md) |
| Owner: email for each paid order | [finance](finance/report.md) |
| Owner: delivery status and customer updates | [delivery](delivery/report.md) |
| Owner: refunds, payouts and books | [orders-refunds](orders-refunds/report.md), [finance](finance/report.md) |
| Owner: email and receipt wording, contact details | [templates](templates/report.md), [store-settings](store-settings/report.md) |
| Delivery fee for each state, with a default for the rest | [store-settings](store-settings/report.md) |
| Clear messages when the server is down | [outage](outage/report.md) |

## In the PRD, but missing or partial

| Feature | Today |
| ------- | ----- |
| Filter by length and by price | Neither exists; price can only be sorted |
| Full order list with search | The overview shows the latest 15; finance lists paid orders only |
| Edit the home page (main picture, headline, featured pieces) | Fixed in code; "Featured edits" stays hidden because no screen can fill it |
| Product video | The API stores one; there is no upload, and the gallery ignores it |
| FAQ page | None |
| Saved delivery address | Name and email are filled in for signed-in shoppers, the address is not |
| This week's sales total | Today, this month and a 7-day chart |
| Add to bag from the product grid | "Choose" opens the product page |

## Common in online shops, not in the PRD

| Feature | Today |
| ------- | ----- |
| Customer reviews | None |
| Discount codes | None; the PRD leaves them out on purpose |
| Asking for a return online | By email or WhatsApp |
| Receipt for the customer | A receipt template can be edited, but nothing sends it |
| Visitor statistics | None, so sales cannot be traced to Instagram or ads |
| Reminder for an abandoned bag | None |
| Owner cancels an unpaid order | It is cancelled by itself and its stock released after two hours |
