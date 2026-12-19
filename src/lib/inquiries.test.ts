import { describe, it, expect } from "vitest";
import { normaliseInquiry, inquirySpamReason, inquiriesToCsv, MIN_FILL_MS, type Inquiry } from "./inquiries";

describe("normaliseInquiry", () => {
  it("accepts and trims a valid inquiry", () => {
    const r = normaliseInquiry({ name: "  Ahmed  ", phone: "+20 100 123 4567", model: "x", tab: "cash", message: " hi " });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.name).toBe("Ahmed");
      expect(r.value.tab).toBe("cash");
      expect(r.value.message).toBe("hi");
    }
  });

  it("rejects short name, too-few phone digits, and missing model", () => {
    const r = normaliseInquiry({ name: "A", phone: "12", model: "" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.sort()).toEqual(["model", "name", "phone"]);
  });

  it("defaults an unknown tab to installment", () => {
    const r = normaliseInquiry({ name: "Ahmed", phone: "01001234567", model: "x", tab: "weird" as never });
    expect(r.ok && r.value.tab).toBe("installment");
  });
});

describe("inquirySpamReason", () => {
  const now = 1_000_000;

  it("flags a filled honeypot", () => {
    expect(inquirySpamReason({ company: "Acme" }, now)).toBe("honeypot");
  });

  it("flags a submit faster than the minimum fill time", () => {
    expect(inquirySpamReason({ startedAt: now - 500 }, now)).toBe("too-fast");
  });

  it("allows a submit after the minimum fill time", () => {
    expect(inquirySpamReason({ startedAt: now - (MIN_FILL_MS + 1000) }, now)).toBeNull();
  });

  it("does not flag a missing or invalid startedAt (avoids false positives)", () => {
    expect(inquirySpamReason({}, now)).toBeNull();
    expect(inquirySpamReason({ startedAt: "nope" }, now)).toBeNull();
  });

  it("flags a message with several links but allows one", () => {
    expect(inquirySpamReason({ message: "http://a http://b http://c" }, now)).toBe("spammy-links");
    expect(inquirySpamReason({ message: "see http://a for details" }, now)).toBeNull();
  });

  it("empty honeypot is not spam", () => {
    expect(inquirySpamReason({ company: "   " }, now)).toBeNull();
  });
});

describe("inquiriesToCsv", () => {
  const base: Inquiry = {
    id: "inq_1",
    createdAt: "2026-12-19T00:00:00.000Z",
    status: "new",
    tab: "cash",
    name: "Ahmed",
    phone: "01001234567",
    model: "haojiang-z250",
    branch: "cairo",
    message: "hi",
  };

  it("writes a header row and CRLF line endings", () => {
    const csv = inquiriesToCsv([base]);
    const [header, row] = csv.split("\r\n");
    expect(header).toBe('id,createdAt,status,tab,name,phone,model,branch,message');
    expect(row).toContain('"inq_1"');
    expect(row).toContain('"Ahmed"');
  });

  it("escapes embedded quotes", () => {
    const csv = inquiriesToCsv([{ ...base, name: 'A "quote" man' }]);
    expect(csv).toContain('"A ""quote"" man"');
  });

  it("neutralises spreadsheet formula injection", () => {
    const csv = inquiriesToCsv([{ ...base, name: "=cmd|'/c calc'!A1" }]);
    expect(csv).toContain(`"'=cmd`);
  });

  it("emits only the header for no rows", () => {
    expect(inquiriesToCsv([])).toBe("id,createdAt,status,tab,name,phone,model,branch,message");
  });
});
