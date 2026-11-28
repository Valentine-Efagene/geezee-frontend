"use client";

type Props = {
  isPublished: boolean;
  isNewSeason: boolean;
  onIsPublished: (v: boolean) => void;
  onIsNewSeason: (v: boolean) => void;
  onDelete: () => void;
  deleting: boolean;
};

export function StepPublishing({
  isPublished,
  isNewSeason,
  onIsPublished,
  onIsNewSeason,
  onDelete,
  deleting,
}: Props) {
  return (
    <section className="space-y-8">
      <header>
        <h2 className="font-serif text-xl text-stone-900">Publishing</h2>
      </header>

      <label className="flex items-center justify-between gap-4 rounded-sm border border-stone-200 bg-stone-50 px-4 py-3 text-sm">
        <span className="font-medium text-stone-800">Published on shop</span>
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-stone-300"
          checked={isPublished}
          onChange={(e) => onIsPublished(e.target.checked)}
        />
      </label>

      <label className="flex items-center justify-between gap-4 rounded-sm border border-stone-200 bg-white px-4 py-3 text-sm">
        <span className="text-stone-700">Mark as new season</span>
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-stone-300"
          checked={isNewSeason}
          onChange={(e) => onIsNewSeason(e.target.checked)}
        />
      </label>

      <section className="border-t border-red-200 pt-8">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-red-700">
          Danger zone
        </h3>
        <p className="mt-2 text-sm text-stone-600">
          Deleting a product removes it from the catalog permanently.
        </p>
        <button
          type="button"
          className="mt-4 text-sm font-medium text-red-700 underline underline-offset-2 hover:text-red-900 disabled:opacity-50"
          onClick={onDelete}
          disabled={deleting}
        >
          Delete permanently
        </button>
      </section>
    </section>
  );
}