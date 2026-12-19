/**
 * Shared (client-safe) types + validation for customer inquiries (leads).
 * No Node APIs here — persistence lives in `inquiries.server.ts`.
 */

export type InquiryTab = "cash" | "installment";

/** Lifecycle of a lead in the admin inbox. */
export type InquiryStatus = "new" | "contacted";
export const INQUIRY_STATUSES: readonly InquiryStatus[] = ["new", "contacted"];

export interface InquiryInput {
  tab: InquiryTab;
  name: string;
  phone: string;
  /** motorcycle slug */
  model: string;
  /** branch id */
  branch: string;
  message: string;
}

export interface Inquiry extends InquiryInput {
  id: string;
  /** ISO timestamp */
  createdAt: string;
  status: InquiryStatus;
}

export const INQUIRY_LIMITS = {
  name: 80,
  phone: 32,
  model: 80,
  branch: 80,
  message: 1000,
} as const;

/** Name of the hidden honeypot field — real users never fill it; bots do. */
export const HONEYPOT_FIELD = "company";
/** Submissions faster than this after the form opened are almost certainly bots. */
export const MIN_FILL_MS = 2_500;

/**
 * Cheap, dependency-free spam heuristics shared by client and server. Returns a
 * reason string when the submission looks automated, or null when it looks human.
 * Deliberately conservative to avoid dropping genuine leads: a missing/implausible
 * `startedAt` is NOT treated as spam (only the honeypot and a clearly-too-fast
 * submit are), and the link check needs several links to trip.
 */
export function inquirySpamReason(
  raw: { company?: unknown; startedAt?: unknown; message?: unknown },
  now: number,
): "honeypot" | "too-fast" | "spammy-links" | null {
  if (typeof raw.company === "string" && raw.company.trim() !== "") return "honeypot";

  const startedAt = Number(raw.startedAt);
  if (Number.isFinite(startedAt) && startedAt > 0) {
    const elapsed = now - startedAt;
    if (elapsed >= 0 && elapsed < MIN_FILL_MS) return "too-fast";
  }

  if (typeof raw.message === "string") {
    const links = raw.message.match(/https?:\/\//gi);
    if (links && links.length >= 3) return "spammy-links";
  }

  return null;
}

/** Count digits in a phone string. */
export function phoneDigits(phone: string): number {
  return phone.replace(/\D/g, "").length;
}

/**
 * Validate + normalise an inquiry. Returns the cleaned input or a list of
 * field error codes. Shared by the client form and the API route so the server
 * never trusts the client.
 */
export function normaliseInquiry(
  raw: Partial<InquiryInput>,
): { ok: true; value: InquiryInput } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const tab: InquiryTab = raw.tab === "cash" ? "cash" : "installment";
  const name = String(raw.name ?? "").trim().slice(0, INQUIRY_LIMITS.name);
  const phone = String(raw.phone ?? "").trim().slice(0, INQUIRY_LIMITS.phone);
  const model = String(raw.model ?? "").trim().slice(0, INQUIRY_LIMITS.model);
  const branch = String(raw.branch ?? "").trim().slice(0, INQUIRY_LIMITS.branch);
  const message = String(raw.message ?? "").trim().slice(0, INQUIRY_LIMITS.message);

  if (name.length < 2) errors.push("name");
  if (phoneDigits(phone) < 8) errors.push("phone");
  if (!model) errors.push("model");

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: { tab, name, phone, model, branch, message } };
}

const CSV_COLUMNS = ["id", "createdAt", "status", "tab", "name", "phone", "model", "branch", "message"] as const;

/**
 * Serialise leads to CSV (RFC 4180, CRLF). Guards against CSV/formula injection
 * by prefixing a quote to any field that opens with a spreadsheet formula char,
 * so a crafted name/message can't execute when the dealership opens the file.
 */
export function inquiriesToCsv(rows: Inquiry[]): string {
  const esc = (value: unknown): string => {
    let s = String(value ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const lines = [CSV_COLUMNS.join(",")];
  for (const r of rows) {
    const row = r as unknown as Record<string, unknown>;
    lines.push(CSV_COLUMNS.map((c) => esc(row[c])).join(","));
  }
  return lines.join("\r\n");
}
