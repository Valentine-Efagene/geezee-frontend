"use client";

import { Check } from "lucide-react";
import { Icon } from "@/components/icons/icon";
import { Input } from "@/components/ui/input";
import { plainLinkClassName } from "@/lib/plain-link";
import { Textarea } from "@/components/ui/textarea";
import {
  COLOUR_CHIPS,
  DESCRIPTION_MAX,
  LACE_TYPES,
  NAME_MAX,
  RANGE_COLLECTION_OPTIONS,
  TEXTURES,
} from "./constants";
import { SwitchField } from "@/components/ui/switch-field";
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
  nameError?: string;
  slugError?: string;
  descriptionError?: string;
  collectionError?: string;
  slugPath: string;
  /** Wizard includes care/delivery/new season; edit page uses a separate Details section. */
  includeOptionalDetails?: boolean;
  collectionSlug?: string;
  onCollectionSlug?: (slug: string) => void;
};

function FieldSuccess({ children }: { children: string }) {
  return (
    <p className="mt-1 flex items-center gap-1 text-xs text-emerald-700">
      <Icon icon={Check} className="size-3.5" />
      {children}
    </p>
  );
}

export function StepBasics({
  values,
  onChange,
  colourError,
  nameError,
  slugError,
  descriptionError,
  collectionError,
  slugPath,
  includeOptionalDetails = true,
  collectionSlug = "",
  onCollectionSlug,
}: Props) {
  const nameOk = values.name.trim().length >= 2;
  const slugOk = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug);
  const nameEmpty = !values.name.trim();

  return (
    <section className="space-y-8">
      <header>
        <h2 className="font-serif text-xl text-stone-900">The basics</h2>
      </header>

      <div className="space-y-6">
        <div>
          <label className="block text-sm">
            <span className="font-medium text-stone-800">
              Name <span className="text-stone-500">(required)</span>
            </span>
            <Input
              className="mt-2"
              value={values.name}
              maxLength={NAME_MAX}
              onChange={(e) => onChange({ name: e.target.value })}
              required
            />
          </label>
          {nameError ? (
            <p className="mt-1 text-xs text-red-700" role="alert">
              {nameError}
            </p>
          ) : nameEmpty ? (
            <p className="mt-1 text-xs text-red-700" role="alert">
              Name is required.
            </p>
          ) : nameOk ? (
            <FieldSuccess>Looks good</FieldSuccess>
          ) : (
            <p className="mt-1 text-xs text-red-700" role="alert">
              Use at least 2 characters.
            </p>
          )}
          <p className="mt-1 text-xs text-stone-500">
            {values.name.length} / {NAME_MAX}
          </p>
        </div>

        <div>
          <p className="text-sm font-medium text-stone-800">Web address</p>
          <p className="mt-2 font-mono text-sm text-stone-600">{slugPath}</p>
          {values.slugManual ? (
            <Input
              className="mt-2 font-mono md:text-sm"
              value={values.slug}
              onChange={(e) =>
                onChange({ slug: e.target.value.toLowerCase() })
              }
              pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
              aria-label="Web address"
            />
          ) : (
            <p className="mt-1 text-xs text-stone-500">
              Made from the name as you type.{" "}
              <button
                type="button"
                className={plainLinkClassName({ tone: "default" })}
                onClick={() => onChange({ slugManual: true })}
              >
                Edit manually
              </button>
            </p>
          )}
          {slugError ? (
            <p className="mt-1 text-xs text-red-700" role="alert">
              {slugError}
            </p>
          ) : slugOk && values.slug ? (
            <FieldSuccess>Available</FieldSuccess>
          ) : null}
        </div>

        <div>
          <label className="block text-sm">
            <span className="font-medium text-stone-800">
              Description{" "}
              <span className="font-normal text-stone-500">(optional)</span>
            </span>
            <Textarea
              className="mt-2 min-h-[120px]"
              value={values.description}
              maxLength={DESCRIPTION_MAX}
              onChange={(e) => onChange({ description: e.target.value })}
            />
          </label>
          {descriptionError ? (
            <p className="mt-1 text-xs text-red-700" role="alert">
              {descriptionError}
            </p>
          ) : null}
          <p className="mt-1 text-xs text-stone-500">
            {values.description.length} / {DESCRIPTION_MAX}
          </p>
        </div>

        {onCollectionSlug ? (
          <div className="space-y-2">
            <span className="text-sm font-medium text-stone-800">
              Collection <span className="text-stone-500">(required)</span>
            </span>
            <SegmentedControl
              name="Collection"
              value={collectionSlug}
              onChange={onCollectionSlug}
              options={RANGE_COLLECTION_OPTIONS.map((c) => ({
                value: c.slug,
                label: c.label,
              }))}
            />
            {collectionError ? (
              <p className="text-xs text-red-700" role="alert">
                {collectionError}
              </p>
            ) : !collectionSlug ? (
              <p className="text-xs text-red-700" role="alert">
                Choose Classic or Elite so filters work on the shop.
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <span className="text-sm font-medium text-stone-800">
              Texture <span className="text-stone-500">(required)</span>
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
              Lace <span className="text-stone-500">(required)</span>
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
              Colour <span className="text-stone-500">(required)</span>
            </span>
            <Input
              className={cn("mt-2", colourError && "border-red-500")}
              value={values.colour}
              onChange={(e) => onChange({ colour: e.target.value })}
            />
          </label>
          {colourError ? (
            <p className="mt-1 text-xs text-red-700" role="alert">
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
          <SwitchField
            label="Mark as new season"
            checked={values.isNewSeason}
            onCheckedChange={(isNewSeason) => onChange({ isNewSeason })}
            className="border-stone-200 bg-stone-50"
          />
        </fieldset>
      ) : null}
    </section>
  );
}