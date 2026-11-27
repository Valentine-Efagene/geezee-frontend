import { apiFetch } from "./api";

export type EmailTemplateSummary = {
  code: string;
  name: string;
  description: string | null;
  kind: "layout" | "message";
};

export type EmailTemplateDetail = EmailTemplateSummary & {
  layoutCode: string | null;
  subject: string;
  textBody: string;
  htmlBody: string;
  sampleVariables: Record<string, string>;
  isSystem: boolean;
  updatedAt: string;
};

export type DocumentTemplateSummary = {
  code: string;
  name: string;
  description: string | null;
};

export type DocumentTemplateDetail = DocumentTemplateSummary & {
  htmlTemplate: string;
  cssStyles: string | null;
  sampleVariables: Record<string, string>;
  isSystem: boolean;
  updatedAt: string;
};

export type EmailPreview = {
  subject?: string;
  text?: string;
  html?: string;
};

export function listEmailTemplates() {
  return apiFetch<EmailTemplateSummary[]>("/admin/email-templates");
}

export function getEmailTemplate(code: string) {
  return apiFetch<EmailTemplateDetail>(`/admin/email-templates/${encodeURIComponent(code)}`);
}

export function patchEmailTemplate(
  code: string,
  body: Partial<
    Pick<
      EmailTemplateDetail,
      "name" | "description" | "subject" | "textBody" | "htmlBody" | "sampleVariables"
    >
  >,
) {
  return apiFetch<EmailTemplateDetail>(
    `/admin/email-templates/${encodeURIComponent(code)}`,
    { method: "PATCH", body: JSON.stringify(body) },
  );
}

export function previewEmailTemplate(
  code: string,
  variables?: Record<string, string>,
) {
  return apiFetch<EmailPreview>(
    `/admin/email-templates/${encodeURIComponent(code)}/preview`,
    {
      method: "POST",
      body: JSON.stringify({ variables }),
    },
  );
}

export function listDocumentTemplates() {
  return apiFetch<DocumentTemplateSummary[]>("/admin/document-templates");
}

export function getDocumentTemplate(code: string) {
  return apiFetch<DocumentTemplateDetail>(
    `/admin/document-templates/${encodeURIComponent(code)}`,
  );
}

export function patchDocumentTemplate(
  code: string,
  body: Partial<
    Pick<
      DocumentTemplateDetail,
      "name" | "description" | "htmlTemplate" | "cssStyles" | "sampleVariables"
    >
  >,
) {
  return apiFetch<DocumentTemplateDetail>(
    `/admin/document-templates/${encodeURIComponent(code)}`,
    { method: "PATCH", body: JSON.stringify(body) },
  );
}

export function previewDocumentTemplate(
  code: string,
  variables?: Record<string, string>,
) {
  return apiFetch<{ html: string }>(
    `/admin/document-templates/${encodeURIComponent(code)}/preview`,
    {
      method: "POST",
      body: JSON.stringify({ variables }),
    },
  );
}