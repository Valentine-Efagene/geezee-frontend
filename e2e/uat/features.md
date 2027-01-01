# Feature check

What a customer or shop owner expects from an online shop, checked against [the PRD](../../docs/PRD.md) and common
e-commerce practice. "Covered by" names the UAT journey that proves it.

## Works

| Feature | Covered by |
| ------- | ---------- |
| Browse, filter by range, texture, lace, colour, length, price and stock, sort, search | [shop-browsing](shop-browsing/report.md) |
| Owner edits the About page, FAQ, policies and home page tiles | [shop-content](shop-content/report.md) |
| One product in several colours, each with its own photos | [colour-options](colour-options/report.md) |
| Product page with photos, zoom, video, lengths, price, stock, delivery and returns | [product-photos](product-photos/report.md), [usability-phone](usability-phone/report.md) |
| Bag that survives closing the tab, with stock limits | [bag-and-menus](bag-and-menus/report.md) |
| Guest checkout with Paystack, confirmation page and email | [guest-checkout](guest-checkout/report.md) |
| Declined, abandoned, late and changed-price payments | [payment-retry](payment-retry/report.md), [product-admin](product-admin/report.md) |
| Track an order without an account; pickup or delivery | [delivery](delivery/report.md) |
| Accounts, order history, password change and reset | [account](account/report.md), [sign-up-help](sign-up-help/report.md) |
| Two-step sign-in, Google sign-in, new-browser emails, change email, export and delete account | [account-security](account-security/report.md) |
| Resume payment, cancel, and download a receipt | [order-self-service](order-self-service/report.md) |
| Pay in installments, on plans the owner sets up | [installments](installments/report.md) |
| Paid pre-orders for sold-out and coming-soon wigs, and what to buy in | [pre-orders](pre-orders/report.md) |
| Sales on chosen wigs, for every way to pay or only one | [sales](sales/report.md) |
| Reviews from verified buyers, with photos, checked by the owner | [reviews](reviews/report.md) |
| Wishlist, with or without an account, and a share button | [wishlist](wishlist/report.md) |
| Length, density and cap-size guide the owner writes | [store-settings](store-settings/report.md) |
| Prices shown in other currencies (payment is in naira) | [bag-and-menus](bag-and-menus/report.md) |
| Policies, FAQ, contact page and WhatsApp button | [shop-browsing](shop-browsing/report.md), [store-settings](store-settings/report.md) |
| Search engine listing, link previews, 404 pages, secure headers | [launch-checks](launch-checks/report.md) |
| Owner: products, photos, lengths, prices, stock, low-stock list | [product-admin](product-admin/report.md), [owner-mistakes](owner-mistakes/report.md) |
| Owner: email for each paid order | [finance](finance/report.md) |
| Owner: delivery status and customer updates | [delivery](delivery/report.md) |
| Owner: refunds, payouts and books | [orders-refunds](orders-refunds/report.md), [finance](finance/report.md) |
| Owner: email and receipt wording, contact details | [templates](templates/report.md), [store-settings](store-settings/report.md) |
| Delivery fee for each state, with a default for the rest | [store-settings](store-settings/report.md) |
| Owner asks Claude about the shop; Claude can read and not change anything | [claude](claude/report.md) |
| Clear messages when the server is down | [outage](outage/report.md) |

## In the PRD, but missing or partial

| Feature | Today |
| ------- | ----- |
| Full order list with search | The overview shows the latest 15; finance lists paid orders only |
| Edit the home page (main picture, headline, featured pieces) | Fixed in code; "Featured edits" stays hidden because no screen can fill it |
| Saved delivery address | Signed-in shoppers keep an address book and can reuse it at checkout |
| This week's sales total | Today, this month and a 7-day chart |
| Add to bag from the product grid | "Choose" opens the product page |

## Common in online shops, not in the PRD

| Feature | Today |
| ------- | ----- |
| Discount codes | None; the PRD leaves them out on purpose |
| Asking for a return online | By email or WhatsApp |
| Visitor statistics | None, so sales cannot be traced to Instagram or ads |
| Reminder for an abandoned bag | None |
| Owner cancels an unpaid order | The customer can; otherwise it is cancelled by itself and its stock released after two hours |
