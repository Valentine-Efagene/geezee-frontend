# UAT coverage

_Written by every full `npm run uat`. Do not edit by hand._

| What | Covered |
| ---- | ------- |
| Screens opened | 45 of 45 (100%) |
| Screens checked on a phone | 45 of 45 (100%) |
| API actions done through the site | 93 of 93 (100%) |
| Browser code run | 91.22% of lines, 83.8% of functions, 75.63% of branches |

Browser code is what runs in the shopper's or owner's browser. Pages built on the server are counted under screens.

## Screens

| Screen | Desktop | Phone |
| ------ | ------- | ----- |
| `/` | ✅ | ✅ |
| `/about` | ✅ | ✅ |
| `/addresses` | ✅ | ✅ |
| `/admin` | ✅ | ✅ |
| `/admin/catalog` | ✅ | ✅ |
| `/admin/catalog/[id]/edit` | ✅ | ✅ |
| `/admin/catalog/new` | ✅ | ✅ |
| `/admin/deliveries` | ✅ | ✅ |
| `/admin/document-templates` | ✅ | ✅ |
| `/admin/email-templates` | ✅ | ✅ |
| `/admin/finance` | ✅ | ✅ |
| `/admin/finance/accounts` | ✅ | ✅ |
| `/admin/finance/journal` | ✅ | ✅ |
| `/admin/finance/orders` | ✅ | ✅ |
| `/admin/finance/refunds` | ✅ | ✅ |
| `/admin/finance/settlements` | ✅ | ✅ |
| `/admin/orders/[id]` | ✅ | ✅ |
| `/admin/reviews` | ✅ | ✅ |
| `/admin/settings` | ✅ | ✅ |
| `/cancellations` | ✅ | ✅ |
| `/cart` | ✅ | ✅ |
| `/checkout` | ✅ | ✅ |
| `/checkout/complete` | ✅ | ✅ |
| `/contact` | ✅ | ✅ |
| `/dashboard` | ✅ | ✅ |
| `/dashboard/orders/[id]` | ✅ | ✅ |
| `/exchanges` | ✅ | ✅ |
| `/faq` | ✅ | ✅ |
| `/forgot-password` | ✅ | ✅ |
| `/login` | ✅ | ✅ |
| `/policies` | ✅ | ✅ |
| `/policies/[slug]` | ✅ | ✅ |
| `/privacy` | ✅ | ✅ |
| `/products/[slug]` | ✅ | ✅ |
| `/profile` | ✅ | ✅ |
| `/r/[token]` | ✅ | ✅ |
| `/returns` | ✅ | ✅ |
| `/settings/password` | ✅ | ✅ |
| `/settings/security` | ✅ | ✅ |
| `/shipping` | ✅ | ✅ |
| `/shop` | ✅ | ✅ |
| `/signup` | ✅ | ✅ |
| `/terms` | ✅ | ✅ |
| `/track` | ✅ | ✅ |
| `/wishlist` | ✅ | ✅ |

## API actions done through the site

| Action | Done |
| ------ | ---- |
| `GET /addresses` | ✅ |
| `POST /addresses` | ✅ |
| `DELETE /addresses/{id}` | ✅ |
| `PATCH /addresses/{id}` | ✅ |
| `POST /addresses/{id}/default` | ✅ |
| `GET /admin/collections` | ✅ |
| `GET /admin/dashboard` | ✅ |
| `GET /admin/deliveries` | ✅ |
| `GET /admin/document-templates` | ✅ |
| `GET /admin/document-templates/{code}` | ✅ |
| `PATCH /admin/document-templates/{code}` | ✅ |
| `POST /admin/document-templates/{code}/preview` | ✅ |
| `GET /admin/email-templates` | ✅ |
| `GET /admin/email-templates/{code}` | ✅ |
| `PATCH /admin/email-templates/{code}` | ✅ |
| `POST /admin/email-templates/{code}/preview` | ✅ |
| `GET /admin/finance/accounts` | ✅ |
| `GET /admin/finance/journal` | ✅ |
| `GET /admin/finance/refunds` | ✅ |
| `POST /admin/finance/refunds` | ✅ |
| `GET /admin/finance/settlements` | ✅ |
| `GET /admin/finance/summary` | ✅ |
| `POST /admin/finance/sync-settlements` | ✅ |
| `POST /admin/media/upload-url` | ✅ |
| `GET /admin/orders` | ✅ |
| `GET /admin/orders/{orderId}` | ✅ |
| `POST /admin/orders/{orderId}/cancellation` | ✅ |
| `PUT /admin/orders/{orderId}/delivery` | ✅ |
| `GET /admin/orders/{orderId}/refund-context` | ✅ |
| `GET /admin/products` | ✅ |
| `POST /admin/products` | ✅ |
| `DELETE /admin/products/{id}` | ✅ |
| `GET /admin/products/{id}` | ✅ |
| `PATCH /admin/products/{id}` | ✅ |
| `POST /admin/products/{id}/media` | ✅ |
| `DELETE /admin/products/{id}/media/{mediaId}` | ✅ |
| `PATCH /admin/products/{id}/media/{mediaId}` | ✅ |
| `PUT /admin/products/{id}/media/order` | ✅ |
| `GET /admin/products/{id}/waitlist` | ✅ |
| `GET /admin/products/{id}/waitlist/export.csv` | ✅ |
| `POST /admin/products/{id}/waitlist/notify` | ✅ |
| `GET /admin/reviews` | ✅ |
| `PATCH /admin/reviews/{id}` | ✅ |
| `GET /admin/settings` | ✅ |
| `PATCH /admin/settings` | ✅ |
| `POST /auth/change-password` | ✅ |
| `POST /auth/confirm-email` | ✅ |
| `POST /auth/forgot-password` | ✅ |
| `POST /auth/google` | ✅ |
| `POST /auth/resend-confirmation` | ✅ |
| `POST /auth/reset-password` | ✅ |
| `POST /auth/sign-up` | ✅ |
| `POST /auth/token` | ✅ |
| `POST /auth/token/refresh` | ✅ |
| `POST /auth/token/revoke` | ✅ |
| `POST /auth/token/second-factor` | ✅ |
| `GET /catalog/filters` | ✅ |
| `POST /checkout` | ✅ |
| `GET /geo/{countryCode}/{stateCode}/cities` | ✅ |
| `GET /geo/{countryCode}/states` | ✅ |
| `GET /home` | ✅ |
| `GET /me` | ✅ |
| `PATCH /me` | ✅ |
| `POST /me/delete` | ✅ |
| `POST /me/email` | ✅ |
| `POST /me/email/confirm` | ✅ |
| `GET /me/export` | ✅ |
| `POST /me/second-factor/disable` | ✅ |
| `POST /me/second-factor/enable` | ✅ |
| `POST /me/second-factor/recovery-codes` | ✅ |
| `POST /me/second-factor/setup` | ✅ |
| `GET /me/security` | ✅ |
| `POST /me/sign-out-everywhere` | ✅ |
| `POST /orders/{id}/cancel` | ✅ |
| `POST /orders/{id}/payment` | ✅ |
| `POST /orders/{id}/receipt` | ✅ |
| `POST /orders/{id}/reviews` | ✅ |
| `POST /orders/{id}/reviews/mine` | ✅ |
| `POST /orders/{id}/reviews/photo-url` | ✅ |
| `GET /orders/mine` | ✅ |
| `POST /orders/track` | ✅ |
| `POST /orders/view` | ✅ |
| `GET /products` | ✅ |
| `GET /products/{slug}` | ✅ |
| `GET /products/{slug}/reviews` | ✅ |
| `POST /products/{slug}/waitlist` | ✅ |
| `GET /rider/handoff/{token}` | ✅ |
| `POST /rider/handoff/{token}/confirm` | ✅ |
| `GET /settings/checkout` | ✅ |
| `GET /settings/store` | ✅ |
| `GET /wishlist` | ✅ |
| `POST /wishlist` | ✅ |
| `DELETE /wishlist/{productId}` | ✅ |

Not used by any screen, and tested by the API's own suite instead:

- `POST /admin/products/{id}/variants`: the product form saves all variants together
- `PATCH /admin/products/{id}/variants/{variantId}`: the product form saves all variants together
- `DELETE /admin/products/{id}/variants/{variantId}`: the product form saves all variants together
- `POST /admin/products/{id}/collections`: the product form saves collections with the product
- `GET /orders/by-reference/{reference}`: the order page asks with POST /orders/view, which keeps the phone out of the address
- `GET /collections`: the shop menu lists its two ranges, Classic and Elite, itself

## Browser code with the most left to run

| File | Lines run | Not run |
| ---- | --------- | ------- |
| `[project]/components/admin/product-listing-wizard/product-listing-wizard.tsx` | 77.6% | 142 |
| `[project]/components/admin/product-listing-wizard/product-edit-view.tsx` | 78.5% | 129 |
| `[project]/app/(storefront)/checkout/page.tsx` | 86.18% | 115 |
| `[project]/app/(account)/addresses/page.tsx` | 78.38% | 56 |
| `[project]/lib/auth.ts` | 85.6% | 52 |
| `[project]/app/(account)/profile/page.tsx` | 72.96% | 43 |
| `[project]/app/(account)/settings/security/page.tsx` | 87.09% | 43 |
| `[project]/app/admin/email-templates/page.tsx` | 87.46% | 36 |
| `[project]/app/(account)/dashboard/orders/[id]/page.tsx` | 67.92% | 34 |
| `[project]/app/admin/document-templates/page.tsx` | 85.47% | 34 |
| `[project]/components/address-form.tsx` | 90.24% | 32 |
| `[project]/components/account/order-reviews.tsx` | 89.55% | 30 |
| `[project]/components/product-detail.tsx` | 90.07% | 30 |
| `[project]/lib/admin-settings.ts` | 84.9% | 29 |
| `[project]/app/(storefront)/forgot-password/page.tsx` | 84.62% | 28 |
| `[project]/app/admin/orders/[id]/page.tsx` | 86.47% | 28 |
| `[project]/app/(storefront)/signup/page.tsx` | 90.63% | 27 |
| `[project]/components/account/order-tracking.tsx` | 59.09% | 27 |
| `[project]/app/admin/reviews/page.tsx` | 82.67% | 26 |
| `[project]/app/admin/catalog/[id]/edit/page.tsx` | 63.77% | 25 |
| `[project]/lib/cart.ts` | 78.81% | 25 |
| `[project]/components/product-reviews.tsx` | 74.44% | 23 |
| `[project]/components/rider-handoff-form.tsx` | 84.56% | 23 |
| `[project]/components/shop-filters.tsx` | 96.38% | 23 |
| `[project]/lib/customer-shape.ts` | 78.22% | 22 |
