"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AdminField } from "@/components/admin/admin-field";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { Textarea } from "@/components/ui/textarea";
import { saveContent } from "@/lib/admin-content";
import { focusFirstError } from "@/lib/focus-first-error";
import { revalidateStorefrontSettings } from "@/lib/revalidate-catalog-client";
import { shopPage, type ShopPage } from "@/lib/shop-pages";

const wordsIn = (html: string) =>
  html.replace(/<[^>]*>|&nbsp;/g, " ").trim();

/** Today in Lagos, the latest date a page can carry. */
const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());

export function ShopPageForm({
  page,
  showsDate,
  hint,
}: {
  page: ShopPage;
  /** Only policies show when they last changed. */
  showsDate: boolean;
  hint?: string;
}) {
  const [saved, setSaved] = useState(page);
  const [summary, setSummary] = useState(page.summary);
  const [body, setBody] = useState(page.body);
  /** Null until the owner picks one. */
  const [date, setDate] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function save() {
    const next: Record<string, string> = {};
    if (!summary.trim()) next.summary = "Write a short introduction";
    if (wordsIn(saved.body) && !wordsIn(body)) next.body = "Write something for this page";
    if (date !== null && !date) next.date = "Choose a date";
    if (date && date > today()) next.date = "The date can't be in the future";
    setErrors(next);
    if (Object.keys(next).length) {
      focusFirstError(next, "page-");
      return;
    }
    setSaving(true);
    try {
      const content = await saveContent({
        pages: [{ slug: page.slug, summary, body, ...(date ? { updatedOn: date } : {}) }],
      });
      setSaved(shopPage(content, page.slug) ?? saved);
      setDate(null);
      await revalidateStorefrontSettings();
      toast.success("Page saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save the page");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <AdminField
        id="page-summary"
        label="Introduction"
        hint="Under the page title, and in search results."
        error={errors.summary}
      >
        <Textarea rows={2} maxLength={500} value={summary} onChange={(e) => setSummary(e.target.value)} />
      </AdminField>
      <RichTextEditor
        id="page-body"
        label="Page text"
        hint={hint}
        error={errors.body}
        initialHtml={page.body}
        onChange={setBody}
      />
      {showsDate ? (
        <AdminField
          id="page-date"
          label="Last updated"
          hint="Becomes today when you save a change, unless you choose a date here."
          error={errors.date}
        >
          <Input
            type="date"
            className="w-48"
            max={today()}
            value={date ?? saved.updatedOn}
            onChange={(e) => setDate(e.target.value)}
          />
        </AdminField>
      ) : null}
      <Button type="submit" disabled={saving}>
        <SpinnerButtonContent pending={saving} label="Save page">
          Save page
        </SpinnerButtonContent>
      </Button>
    </form>
  );
}
