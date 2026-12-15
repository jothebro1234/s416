/**
 * Guideline document directory.
 *
 * Staff: set `url` (an external link, e.g. a Google Doc) or `file` (a PDF in
 * /public/documents/) when a document is published. Documents with neither are
 * listed as "Not yet published". Department guideline links live in
 * content/departments.ts (`guidelinesUrl`).
 */

export interface GuidelineDocument {
  id: string;
  title: string;
  category: "Community" | "Applications";
  classification: string;
  description: string;
  /** Route of an on-site reader, if the document has been transcribed. */
  page?: string;
  file?: string;
  url?: string | null;
  published?: string;
  updated?: string;
  issuer?: string;
}

export const documents: GuidelineDocument[] = [
  {
    id: "code-of-ethics",
    title: "Code of Ethics",
    category: "Community",
    classification: "Public",
    description:
      "Regulates the Foundation's day-to-day operations: the infraction system, code of conduct, facility protocols, and facility locations.",
    page: "/guidelines/code-of-ethics",
    file: "/documents/site-416-code-of-ethics.pdf",
    published: "2026-11-28",
    updated: "2026-11-28",
    issuer: "Server Administration",
  },
  {
    id: "community-regulations",
    title: "Community Regulations",
    category: "Community",
    classification: "Public",
    description: "Rules for the Discord community and Roblox group.",
    url: null,
  },
  {
    id: "application-requirements",
    title: "Application Requirements",
    category: "Applications",
    classification: "Public",
    description: "Requirements and expectations for department applicants.",
    url: null,
  },
];
