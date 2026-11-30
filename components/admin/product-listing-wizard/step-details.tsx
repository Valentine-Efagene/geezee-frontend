"use client";

import { Textarea } from "@/components/ui/textarea";

type CollectionOption = { slug: string; name: string };

type Props = {
  careGuide: string;
  deliveryInfo: string;
  collectionSlugs: string[];
  collections: CollectionOption[];
  onCareGuide: (v: string) => void;
  onDeliveryInfo: (v: string) => void;
  onToggleCollection: (slug: string) => void;
};

export function StepDetails({
  careGuide,
  deliveryInfo,
  collectionSlugs,
  collections,
  onCareGuide,
  onDeliveryInfo,
  onToggleCollection,
}: Props) {
  return (
    <section className="space-y-6">
      <header>
        <h2 className="font-serif text-xl text-stone-900">Details</h2>
        <p className="mt-1 text-sm text-stone-600">
          Care, delivery, and where this product appears in the shop.
        </p>
      </header>

      <label className="block text-sm">
        <span className="font-medium text-stone-800">Care guide</span>
        <Textarea
          className="mt-2 min-h-[120px]"
          value={careGuide}
          onChange={(e) => onCareGuide(e.target.value)}
          placeholder="Washing, storage, heat styling…"
        />
      </label>

      <label className="block text-sm">
        <span className="font-medium text-stone-800">Delivery information</span>
        <Textarea
          className="mt-2 min-h-[120px]"
          value={deliveryInfo}
          onChange={(e) => onDeliveryInfo(e.target.value)}
          placeholder="Delivery within 48 hours in Lagos…"
        />
      </label>

      <fieldset>
        <legend className="text-sm font-medium text-stone-800">
          Collections
        </legend>
        {collections.length === 0 ? (
          collectionSlugs.length > 0 ? (
            <>
              <ul
                className="mt-3 flex flex-wrap gap-2"
                aria-label="Selected collections"
              >
                {collectionSlugs.map((slug) => (
                  <li
                    key={slug}
                    className="rounded-full border border-stone-900 bg-stone-900 px-3 py-1 text-xs text-white"
                  >
                    {slug}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-sm text-stone-500">
                Collection labels could not be loaded; selections above are still
                saved with the product.
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-stone-500">
              No collections yet. Add them in catalog settings.
            </p>
          )
        ) : (
          <ul className="mt-3 flex flex-wrap gap-2">
            {collections.map((c) => {
              const selected = collectionSlugs.includes(c.slug);
              return (
                <li key={c.slug}>
                  <button
                    type="button"
                    className={
                      selected
                        ? "rounded-full border border-stone-900 bg-stone-900 px-3 py-1 text-xs text-white"
                        : "rounded-full border border-stone-200 bg-white px-3 py-1 text-xs text-stone-700 hover:border-stone-400"
                    }
                    onClick={() => onToggleCollection(c.slug)}
                    aria-pressed={selected}
                  >
                    {c.name}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </fieldset>
    </section>
  );
}