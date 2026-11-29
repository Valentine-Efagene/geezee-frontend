# Design inspiration (reference only)

Use these sites for **layout and UX patterns**, not branding or copy.

### Photography & motion (dev / until launch)

- **Product & hero stills:** [Unsplash](https://unsplash.com) (and similar free stock with clear licenses). Curated defaults live in `web/lib/placeholder-media.ts` and catalog seed.
- **Hero / editorial stills:** Full-bleed posters from `public/hero/` (see README). Hero uses subtle Ken Burns on `motion-safe`; swap when campaign photography lands.
- **Production:** Replace with Ofure’s campaign photography and brand identity when ready.

| Site | URL | Borrow |
|------|-----|--------|
| **Luchy's Wigs** | [luchyswigs.com/collections/all](https://luchyswigs.com/collections/all) | Shopify-style product grid; image hover/carousel on cards; name + ₦ price; Add/Choose on card; collection + “edit” naming (style → length/colour); premium price band in naira |
| **Slayed by fauzahxo** | [fauzahxo.com](https://fauzahxo.com) | Full-width editorial hero + short tagline; “New this season” block; boutique glam feel; filters by texture, colour, lace; descriptive product titles |
| **Good Hair Global** | [goodhairglobal.com](https://goodhairglobal.com/) | Luxury editorial tone; **two product ranges** as the primary story; country/currency before shop; “From” pricing; range labels on cards (e.g. Ready to ship · Premium); bag overlay; founder/story blocks; bestsellers + ready-to-ship rails |

Full product context: [PRD.md](./PRD.md#inspiration-sites).

## Good Hair Global → Geezee (client direction)

**Ranges (not GHG’s names):** Client wants **Classic** and **Elite** as the two flagship collections — same idea as GHG’s *Essentials* vs *Premium* (“two ranges, one standard”). Products can still use Geezee naming (texture/colour/lace); range is assigned via **collections** in admin.

| GHG pattern | Geezee today | Target |
|-------------|--------------|--------|
| First visit: country → shopping currency | NGN only (`formatNgn`) | **Display currency** picker (header + optional welcome step); **charge in NGN** via Paystack unless client later adds international settlement |
| Homepage: two large range tiles + copy | `HomeRangesSection` + rails | Done — Classic / Elite panels → `/shop?collection=` |
| Nav: SHOP → Essentials / Premium | Shop dropdown | Done — Classic, Elite, Shop all |
| Cards: `RANGE · TYPE` eyebrow + **From** price | Range badge + From price | Done — `collectionSlugs`, `maxPriceKobo` from API |
| Sticky top chrome (promo + nav) | Sticky nav only | Done: `StickyStorefrontChrome` (announcement + header) |
| Bag: slide-over drawer | Bag drawer + `/cart` | Done: `BagDrawer` sidesheet, header opens bag, `/cart` for full view |
| Product → Shopify checkout | PDP carousel + edit chips + bag drawer | Done: `ProductGallery`, accordions, qty, sticky add-to-bag |
| Shipping bar (e.g. free over $999) | `AnnouncementBar` | Done — override via `NEXT_PUBLIC_STORE_ANNOUNCEMENT` |
| Currency in header | — | `NGN · United Kingdom` style control; persist in cookie/localStorage |

### Technical notes (already in repo)

- API: `GET /products?collection=<slug>` and `GET /collections` (`api/src/catalog/catalog.service.ts`).
- Admin: products already support `collectionSlugs` in the listing wizard.
- Shop passes `collection`; seed creates **classic** / **elite** (existing DBs: assign in admin or re-seed empty catalog).

### Suggested build order

1. **Collections content** — Seed on fresh DB; assign in admin for live DBs.
2. **Editorial polish** — Done for cards, bar, PDP related rail.
3. **Bag drawer** — Done (`components/bag/`). Optional: first-visit region modal.
4. **Display FX** — Done: `ShoppingRegionControl` + `/api/fx` (Frankfurter crosses, `NGN_PER_USD` anchor). Checkout stays ₦ via Paystack.

### Out of scope until client confirms

- Shopify-style multi-market checkout and duties
- City-name products only (GHG uses Monaco, Cairo, etc. — optional aesthetic, not required)