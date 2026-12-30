# UAT coverage

_Written by every full `npm run uat`. Do not edit by hand._

| What | Covered |
| ---- | ------- |
| Screens opened | 38 of 38 (100%) |
| Screens checked on a phone | 38 of 38 (100%) |
| API actions done through the site | 62 of 68 (91.1%) |
| Browser code run | 91.97% of lines, 85.29% of functions, 74.81% of branches |

Browser code is what runs in the shopper's or owner's browser. Pages built on the server are counted under screens.

## Screens

| Screen | Desktop | Phone |
| ------ | ------- | ----- |
| `/` | ✅ | ✅ |
| `/about` | ✅ | ✅ |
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
| `/admin/settings` | ✅ | ✅ |
| `/cancellations` | ✅ | ✅ |
| `/cart` | ✅ | ✅ |
| `/checkout` | ✅ | ✅ |
| `/checkout/complete` | ✅ | ✅ |
| `/contact` | ✅ | ✅ |
| `/dashboard` | ✅ | ✅ |
| `/exchanges` | ✅ | ✅ |
| `/forgot-password` | ✅ | ✅ |
| `/login` | ✅ | ✅ |
| `/policies` | ✅ | ✅ |
| `/policies/[slug]` | ✅ | ✅ |
| `/privacy` | ✅ | ✅ |
| `/products/[slug]` | ✅ | ✅ |
| `/r/[token]` | ✅ | ✅ |
| `/returns` | ✅ | ✅ |
| `/settings/password` | ✅ | ✅ |
| `/shipping` | ✅ | ✅ |
| `/shop` | ✅ | ✅ |
| `/signup` | ✅ | ✅ |
| `/terms` | ✅ | ✅ |
| `/track` | ✅ | ✅ |

## API actions done through the site

| Action | Done |
| ------ | ---- |
| `GET /addresses` | ❌ |
| `POST /addresses` | ❌ |
| `DELETE /addresses/{id}` | ❌ |
| `PATCH /addresses/{id}` | ❌ |
| `POST /addresses/{id}/default` | ❌ |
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
| `GET /admin/settings` | ✅ |
| `PATCH /admin/settings` | ✅ |
| `POST /auth/change-password` | ✅ |
| `POST /auth/confirm-email` | ✅ |
| `POST /auth/forgot-password` | ✅ |
| `POST /auth/resend-confirmation` | ✅ |
| `POST /auth/reset-password` | ✅ |
| `POST /auth/sign-up` | ✅ |
| `POST /auth/token` | ✅ |
| `POST /auth/token/refresh` | ✅ |
| `POST /auth/token/revoke` | ✅ |
| `POST /checkout` | ✅ |
| `GET /geo/{countryCode}/{stateCode}/cities` | ✅ |
| `GET /geo/{countryCode}/states` | ✅ |
| `GET /home` | ✅ |
| `GET /me` | ✅ |
| `PATCH /me` | ❌ |
| `POST /orders/{id}/payment` | ✅ |
| `GET /orders/by-reference/{reference}` | ✅ |
| `GET /orders/mine` | ✅ |
| `POST /orders/track` | ✅ |
| `GET /products` | ✅ |
| `GET /products/{slug}` | ✅ |
| `POST /products/{slug}/waitlist` | ✅ |
| `GET /rider/handoff/{token}` | ✅ |
| `POST /rider/handoff/{token}/confirm` | ✅ |
| `GET /settings/checkout` | ✅ |
| `GET /settings/store` | ✅ |

Not used by any screen, and tested by the API's own suite instead:

- `POST /admin/products/{id}/variants`: the product form saves all variants together
- `PATCH /admin/products/{id}/variants/{variantId}`: the product form saves all variants together
- `DELETE /admin/products/{id}/variants/{variantId}`: the product form saves all variants together
- `POST /admin/products/{id}/collections`: the product form saves collections with the product
- `GET /collections`: the shop menu lists its two ranges, Classic and Elite, itself

## Browser code with the most left to run

| File | Lines run | Not run |
| ---- | --------- | ------- |
| `[project]/components/admin/product-listing-wizard/product-listing-wizard.tsx` | 77.88% | 138 |
| `[project]/components/admin/product-listing-wizard/product-edit-view.tsx` | 78.17% | 131 |
| `[project]/lib/auth.ts` | 80% | 64 |
| `[project]/components/ui/number-field.tsx` | 67.04% | 59 |
| `[project]/app/(storefront)/checkout/page.tsx` | 91.78% | 44 |
| `[project]/app/admin/email-templates/page.tsx` | 86.86% | 36 |
| `[project]/app/admin/document-templates/page.tsx` | 84.62% | 34 |
| `[project]/app/admin/orders/[id]/page.tsx` | 84.08% | 32 |
| `[project]/components/product-detail.tsx` | 87.05% | 29 |
| `[project]/components/account/order-tracking.tsx` | 59.09% | 27 |
| `[project]/app/admin/catalog/[id]/edit/page.tsx` | 63.77% | 25 |
| `[project]/app/(storefront)/forgot-password/page.tsx` | 86.05% | 24 |
| `[project]/components/rider-handoff-form.tsx` | 84.56% | 23 |
| `[project]/components/shop-filters.tsx` | 95.47% | 23 |
| `[project]/lib/admin-settings.ts` | 87.08% | 23 |
| `[project]/lib/cart.ts` | 80.51% | 23 |
| `[project]/components/admin/product-listing-wizard/step-photos.tsx` | 90.28% | 21 |
| `[project]/components/admin/delivery-panel.tsx` | 91.56% | 20 |
| `[project]/components/admin/finance/record-refund-form.tsx` | 92.34% | 20 |
| `[project]/components/admin/product-listing-wizard/step-variants.tsx` | 93.91% | 19 |
| `[project]/components/admin/product-listing-wizard/shared.ts` | 87.76% | 18 |
| `[project]/components/admin/product-listing-wizard/step-basics.tsx` | 94.1% | 17 |
| `[project]/components/shopping-region-control.tsx` | 86.4% | 17 |
| `[project]/app/(account)/dashboard/page.tsx` | 94.07% | 16 |
| `[project]/app/(storefront)/checkout/complete/page.tsx` | 92.16% | 16 |
