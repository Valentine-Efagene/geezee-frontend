# UAT coverage

_Written by every full `npm run uat`. Do not edit by hand._

| What | Covered |
| ---- | ------- |
| Screens opened | 56 of 56 (100%) |
| Screens checked on a phone | 56 of 56 (100%) |
| API actions done through the site | 114 of 114 (100%) |
| Browser code run | 91.58% of lines, 85.44% of functions, 77.24% of branches |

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
| `/admin/content` | ✅ | ✅ |
| `/admin/content/[slug]` | ✅ | ✅ |
| `/admin/content/textures` | ✅ | ✅ |
| `/admin/deliveries` | ✅ | ✅ |
| `/admin/document-templates` | ✅ | ✅ |
| `/admin/email-templates` | ✅ | ✅ |
| `/admin/finance` | ✅ | ✅ |
| `/admin/finance/accounts` | ✅ | ✅ |
| `/admin/finance/journal` | ✅ | ✅ |
| `/admin/finance/orders` | ✅ | ✅ |
| `/admin/finance/refunds` | ✅ | ✅ |
| `/admin/finance/settlements` | ✅ | ✅ |
| `/admin/orders` | ✅ | ✅ |
| `/admin/orders/[id]` | ✅ | ✅ |
| `/admin/payment-plans` | ✅ | ✅ |
| `/admin/payment-plans/[id]` | ✅ | ✅ |
| `/admin/payment-plans/new` | ✅ | ✅ |
| `/admin/reviews` | ✅ | ✅ |
| `/admin/sales` | ✅ | ✅ |
| `/admin/sales/[id]` | ✅ | ✅ |
| `/admin/sales/new` | ✅ | ✅ |
| `/admin/settings` | ✅ | ✅ |
| `/admin/to-stock` | ✅ | ✅ |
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
| `GET /admin/finance/daily-revenue` | ✅ |
| `GET /admin/finance/journal` | ✅ |
| `GET /admin/finance/refunds` | ✅ |
| `POST /admin/finance/refunds` | ✅ |
| `GET /admin/finance/settlements` | ✅ |
| `GET /admin/finance/summary` | ✅ |
| `POST /admin/finance/sync-settlements` | ✅ |
| `POST /admin/media/upload-url` | ✅ |
| `GET /admin/orders` | ✅ |
| `GET /admin/orders/{orderId}` | ✅ |
| `POST /admin/orders/{orderId}/cancel` | ✅ |
| `POST /admin/orders/{orderId}/cancellation` | ✅ |
| `PUT /admin/orders/{orderId}/delivery` | ✅ |
| `POST /admin/orders/{orderId}/delivery/correction` | ✅ |
| `DELETE /admin/orders/{orderId}/delivery/rider-link` | ✅ |
| `POST /admin/orders/{orderId}/delivery/rider-link` | ✅ |
| `GET /admin/orders/{orderId}/refund-context` | ✅ |
| `GET /admin/orders/part-paid` | ✅ |
| `GET /admin/payment-plans` | ✅ |
| `POST /admin/payment-plans` | ✅ |
| `DELETE /admin/payment-plans/{id}` | ✅ |
| `GET /admin/payment-plans/{id}` | ✅ |
| `PUT /admin/payment-plans/{id}` | ✅ |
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
| `GET /admin/sales` | ✅ |
| `POST /admin/sales` | ✅ |
| `DELETE /admin/sales/{id}` | ✅ |
| `GET /admin/sales/{id}` | ✅ |
| `PUT /admin/sales/{id}` | ✅ |
| `POST /admin/sales/{id}/activate` | ✅ |
| `POST /admin/sales/{id}/end` | ✅ |
| `GET /admin/sales/products` | ✅ |
| `GET /admin/settings` | ✅ |
| `PATCH /admin/settings` | ✅ |
| `GET /admin/to-stock` | ✅ |
| `POST /admin/to-stock/{variantId}/arrived` | ✅ |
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
| `POST /checkout/quote` | ✅ |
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
| `[project]/components/admin/product-listing-wizard/product-listing-wizard.tsx` | 76.61% | 153 |
| `[project]/app/(storefront)/checkout/page.tsx` | 84.06% | 149 |
| `[project]/components/admin/product-listing-wizard/product-edit-view.tsx` | 78.39% | 134 |
| `[project]/app/(account)/addresses/page.tsx` | 77.44% | 60 |
| `[project]/lib/auth.ts` | 86.03% | 51 |
| `[project]/app/(account)/profile/page.tsx` | 73.49% | 44 |
| `[project]/app/(account)/settings/security/page.tsx` | 87.09% | 43 |
| `[project]/app/(account)/dashboard/orders/[id]/page.tsx` | 66.67% | 40 |
| `[project]/components/admin/sale-form.tsx` | 92.73% | 38 |
| `[project]/app/admin/email-templates/page.tsx` | 87.46% | 36 |
| `[project]/lib/phone.ts` | 78.13% | 35 |
| `[project]/app/admin/document-templates/page.tsx` | 85.47% | 34 |
| `[project]/components/product-detail.tsx` | 91.64% | 32 |
| `[project]/lib/admin-settings.ts` | 83.92% | 32 |
| `[project]/app/(storefront)/checkout/complete/page.tsx` | 89.55% | 30 |
| `[project]/components/account/order-reviews.tsx` | 89.55% | 30 |
| `[project]/components/address-form.tsx` | 90.88% | 30 |
| `[project]/components/admin/payment-plan-form.tsx` | 92.86% | 29 |
| `[project]/components/admin/product-listing-wizard/step-variants.tsx` | 92.11% | 28 |
| `[project]/app/(storefront)/forgot-password/page.tsx` | 85.56% | 27 |
| `[project]/app/(storefront)/signup/page.tsx` | 90.78% | 27 |
| `[project]/app/admin/reviews/page.tsx` | 82.67% | 26 |
| `[project]/app/admin/orders/[id]/page.tsx` | 92.23% | 24 |
| `[project]/components/admin/product-listing-wizard/shared.ts` | 87.69% | 24 |
| `[project]/components/product-reviews.tsx` | 74.44% | 23 |
