import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import os from "node:os";
import path from "node:path";
import { promises as fs } from "node:fs";
import type { InquiryInput } from "./inquiries";

// The module derives its data dir from process.cwd() at import time, so each test
// points cwd at a throwaway temp dir and re-imports the module fresh.
let tmp: string;

const sample: InquiryInput = {
  tab: "cash",
  name: "Ahmed",
  phone: "01001234567",
  model: "haojiang-z250",
  branch: "",
  message: "hi",
};

async function load() {
  return import("./inquiries.server");
}

beforeEach(async () => {
  vi.resetModules();
  tmp = await fs.mkdtemp(path.join(os.tmpdir(), "alekhlas-leads-"));
  vi.spyOn(process, "cwd").mockReturnValue(tmp);
});

afterEach(async () => {
  vi.restoreAllMocks();
  await fs.rm(tmp, { recursive: true, force: true });
});

describe("inquiries.server persistence", () => {
  it("appends with status 'new' and reads newest-first", async () => {
    const { appendInquiry, readInquiries } = await load();
    const a = await appendInquiry({ ...sample, name: "First" });
    const b = await appendInquiry({ ...sample, name: "Second" });
    expect(a.status).toBe("new");
    expect(a.id).toMatch(/^inq_/);

    const rows = await readInquiries();
    expect(rows.map((r) => r.name)).toEqual(["Second", "First"]);
    expect(rows.every((r) => r.status === "new")).toBe(true);
    expect(b.id).not.toBe(a.id);
  });

  it("defaults status to 'new' for legacy rows written without it", async () => {
    const dir = path.join(tmp, ".data");
    await fs.mkdir(dir, { recursive: true });
    const legacy = { id: "inq_old", createdAt: "2026-01-01T00:00:00.000Z", ...sample };
    await fs.writeFile(path.join(dir, "inquiries.jsonl"), `${JSON.stringify(legacy)}\n`, "utf8");

    const { readInquiries } = await load();
    const rows = await readInquiries();
    expect(rows).toHaveLength(1);
    expect(rows[0]!.status).toBe("new");
  });

  it("updates a lead's status, and returns null for an unknown id", async () => {
    const { appendInquiry, updateInquiryStatus, readInquiries } = await load();
    const rec = await appendInquiry(sample);

    const updated = await updateInquiryStatus(rec.id, "contacted");
    expect(updated?.status).toBe("contacted");
    expect(await updateInquiryStatus("inq_missing", "contacted")).toBeNull();

    const rows = await readInquiries();
    expect(rows[0]!.status).toBe("contacted");
  });

  it("deletes a lead, and returns false for an unknown id", async () => {
    const { appendInquiry, deleteInquiry, readInquiries } = await load();
    const a = await appendInquiry({ ...sample, name: "Keep" });
    const b = await appendInquiry({ ...sample, name: "Drop" });

    expect(await deleteInquiry(b.id)).toBe(true);
    expect(await deleteInquiry("inq_missing")).toBe(false);

    const rows = await readInquiries();
    expect(rows.map((r) => r.name)).toEqual(["Keep"]);
    expect(rows.some((r) => r.id === a.id)).toBe(true);
  });

  it("returns an empty list when nothing has been stored", async () => {
    const { readInquiries } = await load();
    expect(await readInquiries()).toEqual([]);
  });
});
