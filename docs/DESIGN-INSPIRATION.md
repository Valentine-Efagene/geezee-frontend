# Design inspiration (reference only)

Use these sites for **layout and UX patterns**, not branding or copy.

### Photography & motion (dev / until launch)

- **Product & hero stills:** [Unsplash](https://unsplash.com) (and similar free stock with clear licenses). Curated defaults live in `web/lib/placeholder-media.ts` and catalog seed.
- **Optional hero loop:** Optimized **GIF** or short **MP4** (e.g. Pexels, Coverr) via `NEXT_PUBLIC_HERO_MOTION_URL` in `web/.env.local`. Without it, the home hero uses a subtle Ken Burns animation on the still. Respect `prefers-reduced-motion`.
- **Production:** Replace with Ofure’s campaign photography and brand identity when ready.

| Site | URL | Borrow |
|------|-----|--------|
| **Luchy's Wigs** | [luchyswigs.com/collections/all](https://luchyswigs.com/collections/all) | Shopify-style product grid; image hover/carousel on cards; name + ₦ price; Add/Choose on card; collection + “edit” naming (style → length/colour); premium price band in naira |
| **Slayed by fauzahxo** | [fauzahxo.com](https://fauzahxo.com) | Full-width editorial hero + short tagline; “New this season” block; boutique glam feel; filters by texture, colour, lace; descriptive product titles |

Full product context: [PRD.md](./PRD.md#inspiration-sites).