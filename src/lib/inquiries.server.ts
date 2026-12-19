/**
 * Server-only persistence for customer inquiries (leads), stored as JSON Lines
 * in /.data/inquiries.jsonl. Simple, dependency-free, and durable enough for a
 * single-node deployment; swap for a database by replacing these two functions.
 */
import { promises as fs } from "fs";
import path from "path";
import type { Inquiry, InquiryInput, InquiryStatus } from "./inquiries";

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "inquiries.jsonl");

function newId(): string {
  return `inq_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** Read every record in append (chronological) order, tolerating old rows. */
async function readAll(): Promise<Inquiry[]> {
  let raw: string;
  try {
    raw = await fs.readFile(FILE, "utf8");
  } catch {
    return [];
  }
  const rows: Inquiry[] = [];
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const r = JSON.parse(trimmed) as Inquiry;
      if (r && typeof r === "object" && typeof r.id === "string") {
        // Default status so records written before the field existed still load.
        r.status = r.status === "contacted" ? "contacted" : "new";
        rows.push(r);
      }
    } catch {
      /* skip malformed line */
    }
  }
  return rows;
}

/**
 * Rewrite the whole file (chronological order). Read-modify-write is not atomic;
 * acceptable for a single-admin, low-volume inbox. Writes a tmp file then renames
 * so a crash can't leave a half-written file.
 */
async function writeAll(rows: Inquiry[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const body = rows.length ? `${rows.map((r) => JSON.stringify(r)).join("\n")}\n` : "";
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, body, "utf8");
  await fs.rename(tmp, FILE);
}

/** Append an inquiry and return the stored record. */
export async function appendInquiry(input: InquiryInput): Promise<Inquiry> {
  const record: Inquiry = { id: newId(), createdAt: new Date().toISOString(), status: "new", ...input };
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.appendFile(FILE, `${JSON.stringify(record)}\n`, "utf8");
  return record;
}

/** Read inquiries, newest first (bounded). */
export async function readInquiries(limit = 500): Promise<Inquiry[]> {
  const rows = await readAll();
  rows.reverse();
  return rows.slice(0, limit);
}

/** Set a lead's status. Returns the updated record, or null if the id is unknown. */
export async function updateInquiryStatus(id: string, status: InquiryStatus): Promise<Inquiry | null> {
  const rows = await readAll();
  let updated: Inquiry | null = null;
  for (const r of rows) {
    if (r.id === id) {
      r.status = status;
      updated = r;
    }
  }
  if (!updated) return null;
  await writeAll(rows);
  return updated;
}

/** Delete a lead by id. Returns true if a record was removed. */
export async function deleteInquiry(id: string): Promise<boolean> {
  const rows = await readAll();
  const next = rows.filter((r) => r.id !== id);
  if (next.length === rows.length) return false;
  await writeAll(next);
  return true;
}
