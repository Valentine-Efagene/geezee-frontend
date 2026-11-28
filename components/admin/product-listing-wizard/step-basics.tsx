"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  COLOUR_CHIPS,
  DESCRIPTION_MAX,
  LACE_TYPES,
  NAME_MAX,
  TEXTURES,
} from "./constants";
import { SegmentedControl } from "./segmented-control";
import { cn } from "@/lib/cn";

export type BasicsFormState = {
  name: string;
  slug: string;
  slugManual: boolean;
  description: string;
  texture: (typeof TEXTURES)[number];
  colour: string;
  laceType: (typeof LACE_TYPES)[number];
  careGuide: string;
  deliveryInfo: string;
  isNewSeason: boolean;
};

type Props = {
  values: BasicsFormState;
  onChange: (patch: Partial<BasicsFormState>) => void;
  colourError: boolean;
  slugPath: string;
  /** Wizard includes care/delivery/new season; edit page uses a separate Details section. */
  includeOptionalDetails?: boolean;
};

function FieldSuccess({ children }: { children: string }) {
  return (
    <p className="mt-1 flex items-center gap-1 text-xs text-emerald-700">
      <span aria-hidden>✓</span>
      {children}
    </p>
  );
}

export function StepBasics({
  values,
  onChange,
  colourError,
  slugPath,
  includeOptionalDetails = true,
}: Props) {
  const nameOk = values.name.trim().length >= 2;
  const slugOk = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug);

  return (
    <section className="space-y-8">
      <header>
        <h2 className="font-serif text-xl text-stone-900">The basics</h2>
      </header>

      <div className="space-y-6">
        <div>
          <label className="block text-sm">
            <span className="font-medium text-stone-800">
              Name <span className="text-stone-400">(required)</span>
            </span>
            <Input
              className="mt-2"
              value={values.name}
              maxLength={NAME_MAX}
              onChange={(e) => onChange({ name: e.target.value })}
              required
            />
          </label>
          {nameOk ? <FieldSuccess>Looks good</FieldSuccess> : null}
          <p className="mt-1 text-xs text-stone-500">
            {values.name.length} / {NAME_MAX}
          </p>
        </div>

        <div>
          <p className="text-sm font-medium text-stone-800">Slug</p>
          <p className="mt-2 font-mono text-sm text-stone-600">{slugPath}</p>
          {values.slugManual ? (
            <Input
              className="mt-2 font-mono text-sm"
              value={values.slug}
              onChange={(e) =>
                onChange({ slug: e.target.value.toLowerCase() })
              }
              pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
            />
          ) : (
            <p className="mt-1 text-xs text-stone-500">
              Made from the name as you type.{" "}
              <button
                type="button"
                className="text-stone-700 underline underline-offset-2"
                onClick={() => onChange({ slugManual: true })}
              >
                Edit manually
              </button>
            </p>
          )}
          {slugOk && values.slug ? <FieldSuccess>Available</FieldSuccess> : null}
        </div>

        <div>
          <label className="block text-sm">
            <span className="font-medium text-stone-800">
              Description{" "}
              <span className="font-normal text-stone-400">(optional)</span>
            </span>
            <Textarea
              className="mt-2 min-h-[120px]"
              value={values.description}
              maxLength={DESCRIPTION_MAX}
              onChange={(e) => onChange({ description: e.target.value })}
            />
          </label>
          <p className="mt-1 text-xs text-stone-500">
            {values.description.length} / {DESCRIPTION_MAX}
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <span className="text-sm font-medium text-stone-800">
              Texture <span className="text-stone-400">(required)</span>
            </span>
            <SegmentedControl
              name="Texture"
              value={values.texture}
              onChange={(v) =>
                onChange({
                  texture: v as BasicsFormState["texture"],
                })
              }
              options={TEXTURES.map((t) => ({
                value: t,
                label: t.charAt(0).toUpperCase() + t.slice(1),
              }))}
            />
          </div>
          <div className="space-y-2">
            <span className="text-sm font-medium text-stone-800">
              Lace <span className="text-stone-400">(required)</span>
            </span>
            <SegmentedControl
              name="Lace"
              value={values.laceType}
              onChange={(v) =>
                onChange({
                  laceType: v as BasicsFormState["laceType"],
                })
              }
              options={LACE_TYPES.map((t) => ({
                value: t,
                label: t === "none" ? "None" : t,
              }))}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm">
            <span className="font-medium text-stone-800">
              Colour <span className="text-stone-400">(required)</span>
            </span>
            <Input
              className={cn("mt-2", colourError && "border-red-500")}
              value={values.colour}
              onChange={(e) => onChange({ colour: e.target.value })}
            />
          </label>
          {colourError ? (
            <p className="mt-1 text-xs text-red-600" role="alert">
              Add a colour so shoppers can filter by it.
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            {COLOUR_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                className={cn(
                  "rounded-full border px-3 py-1 text-xs transition-colors",
                  values.colour === chip
                    ? "border-stone-900 bg-stone-900 text-white"
                    : "border-stone-200 bg-white text-stone-700 hover:border-stone-400",
                )}
                onClick={() => onChange({ colour: chip })}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </div>

      {includeOptionalDetails ? (
        <fieldset className="space-y-4 border-t border-stone-200 pt-8">
          <legend className="text-xs font-medium uppercase tracking-wider text-stone-500">
            More details, optional
          </legend>
          <label className="block text-sm">
            <span className="text-stone-600">Care guide</span>
            <Textarea
              className="mt-1 min-h-[80px]"
              value={values.careGuide}
              onChange={(e) => onChange({ careGuide: e.target.value })}
              placeholder="Washing, storage, heat styling…"
            />
          </label>
          <label className="block text-sm">
            <span className="text-stone-600">Delivery information</span>
            <Textarea
              className="mt-1 min-h-[80px]"
              value={values.deliveryInfo}
              onChange={(e) => onChange({ deliveryInfo: e.target.value })}
            />
          </label>
          <label className="flex items-center justify-between gap-4 text-sm">
            <span className="text-stone-700">Mark as new season</span>
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-stone-300"
              checked={values.isNewSeason}
              onChange={(e) => onChange({ isNewSeason: e.target.checked })}
            />
          </label>
        </fieldset>
      ) : null}
    </section>
  );
}