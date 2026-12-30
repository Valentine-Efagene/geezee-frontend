"use client";

import { ChevronLeft } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { PlainLink } from "@/components/ui/plain-link";
import { Button, linkButtonClassName } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminTemplatesSkeleton } from "@/components/ui/skeleton-layouts";
import { Skeleton } from "@/components/ui/skeleton";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { Textarea } from "@/components/ui/textarea";
import {
  getEmailTemplate,
  listEmailTemplates,
  patchEmailTemplate,
  previewEmailTemplate,
  type EmailTemplateDetail,
  type EmailTemplateSummary,
} from "@/lib/admin-templates";

export default function AdminEmailTemplatesPage() {
  const [list, setList] = useState<EmailTemplateSummary[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [detail, setDetail] = useState<EmailTemplateDetail | null>(null);
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [previewTab, setPreviewTab] = useState<"html" | "text">("html");
  const [preview, setPreview] = useState<{
    subject?: string;
    text?: string;
    html?: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  const loadList = useCallback(() => {
    setLoading(true);
    listEmailTemplates()
      .then((items) => {
        setList(items);
        setSelected((prev) => prev ?? items[0]?.code ?? null);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Could not load templates"),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    if (!selected) return;
    setError(null);
    setDirty(false);
    setPreview(null);
    getEmailTemplate(selected)
      .then((t) => {
        setDetail(t);
        setVariables(t.sampleVariables ?? {});
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Could not load template"),
      );
  }, [selected]);

  const variableKeys = useMemo(
    () => Object.keys(variables).sort(),
    [variables],
  );

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (!detail) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await patchEmailTemplate(detail.code, {
        name: detail.name,
        description: detail.description ?? undefined,
        subject: detail.subject,
        textBody: detail.textBody,
        htmlBody: detail.htmlBody,
        sampleVariables: variables,
      });
      setDetail(updated);
      setDirty(false);
      loadList();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function onPreview() {
    if (!selected) return;
    setPreviewing(true);
    setError(null);
    try {
      const result = await previewEmailTemplate(selected, variables);
      setPreview(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Preview failed");
    } finally {
      setPreviewing(false);
    }
  }

  if (loading && list.length === 0) {
    return <AdminTemplatesSkeleton label="Loading email templates" />;
  }

  return (
    <div className="min-w-0 max-w-full">
      <PlainLink href="/admin" tone="muted" className="inline-flex items-center gap-1">
        <Icon icon={ChevronLeft} className="size-4" />
        Admin
      </PlainLink>
      <h1 className="mt-2 font-serif text-2xl text-stone-900">Email templates</h1>
      <p className="mt-1 text-sm text-stone-600">
        Edit copy and layout. Use {"{{placeholders}}"} for dynamic values.
      </p>
      {error ? (
        <p className="mt-4 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      <div className="mt-6 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,240px)_1fr]">
        <ul className="divide-y divide-stone-200 rounded-none border border-stone-200 bg-white">
          {list.map((t) => (
            <li key={t.code}>
              <button
                type="button"
                onClick={() => setSelected(t.code)}
                className={`w-full px-4 py-3 text-left text-sm ${
                  selected === t.code ? "bg-stone-100" : "hover:bg-stone-50"
                }`}
              >
                <p className="font-medium text-stone-900">{t.name}</p>
                <p className="text-xs text-stone-500">
                  {t.kind === "layout" ? "Layout" : "Message"} · {t.code}
                </p>
              </button>
            </li>
          ))}
        </ul>

        {detail ? (
          <form onSubmit={onSave} className="space-y-5">
            <p className="text-sm text-stone-600">{detail.description}</p>
            <label className="block text-sm">
              <span className="text-stone-600">Name</span>
              <Input
                className="mt-1"
                value={detail.name}
                onChange={(e) => {
                  setDetail({ ...detail, name: e.target.value });
                  setDirty(true);
                }}
              />
            </label>
            {detail.kind === "message" ? (
              <label className="block text-sm">
                <span className="text-stone-600">Subject</span>
                <Input
                  className="mt-1"
                  value={detail.subject}
                  onChange={(e) => {
                    setDetail({ ...detail, subject: e.target.value });
                    setDirty(true);
                  }}
                />
              </label>
            ) : null}
            <label className="block text-sm">
              <span className="text-stone-600">Plain text body</span>
              <Textarea
                className="mt-1 font-mono md:text-xs"
                value={detail.textBody}
                onChange={(e) => {
                  setDetail({ ...detail, textBody: e.target.value });
                  setDirty(true);
                }}
                rows={6}
              />
            </label>
            <label className="block text-sm">
              <span className="text-stone-600">HTML body</span>
              <Textarea
                className="mt-1 font-mono md:text-xs"
                value={detail.htmlBody}
                onChange={(e) => {
                  setDetail({ ...detail, htmlBody: e.target.value });
                  setDirty(true);
                }}
                rows={10}
              />
            </label>

            <button
              type="button"
              className={linkButtonClassName({ variant: "secondary" })}
              onClick={onPreview}
              disabled={previewing}
            >
              <SpinnerButtonContent
                pending={previewing}
                tone="default"
                label="Previewing"
              >
                Refresh preview
              </SpinnerButtonContent>
            </button>

            <div className="grid gap-3 sm:grid-cols-2">
              {variableKeys.map((key) => (
                <label key={key} className="block text-sm">
                  <span className="font-mono text-xs text-stone-500">{`{{${key}}}`}</span>
                  <Input
                    className="mt-1"
                    value={variables[key] ?? ""}
                    onChange={(e) =>
                      setVariables((prev) => ({
                        ...prev,
                        [key]: e.target.value,
                      }))
                    }
                  />
                </label>
              ))}
            </div>

            {preview ? (
              <div className="rounded-none border border-stone-200 bg-white p-4">
                {preview.subject ? (
                  <p className="mb-3 text-sm">
                    <span className="text-stone-500">Subject: </span>
                    {preview.subject}
                  </p>
                ) : null}
                <div className="mb-2 flex gap-2">
                  <button
                    type="button"
                    className={`rounded px-2 py-1 text-xs ${
                      previewTab === "html" ? "bg-stone-200" : ""
                    }`}
                    onClick={() => setPreviewTab("html")}
                  >
                    HTML
                  </button>
                  <button
                    type="button"
                    className={`rounded px-2 py-1 text-xs ${
                      previewTab === "text" ? "bg-stone-200" : ""
                    }`}
                    onClick={() => setPreviewTab("text")}
                  >
                    Text
                  </button>
                </div>
                {previewTab === "html" && preview.html ? (
                  <iframe
                    title="Email preview"
                    className="h-[360px] w-full rounded border border-stone-200 bg-white"
                    sandbox=""
                    srcDoc={preview.html}
                  />
                ) : (
                  <pre className="max-h-[360px] overflow-auto text-xs whitespace-pre-wrap">
                    {preview.text}
                  </pre>
                )}
              </div>
            ) : null}

            <Button type="submit" disabled={saving || !dirty} fullWidth>
              <SpinnerButtonContent pending={saving} label="Saving">
                Save template
              </SpinnerButtonContent>
            </Button>
          </form>
        ) : (
          <div
            className="space-y-4 border border-stone-200 bg-white p-5"
            role="status"
            aria-busy="true"
            aria-label="Loading template"
          >
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        )}
      </div>
    </div>
  );
}