import { describe, it, expect, afterEach, vi } from "vitest";
import { notifyNewLead } from "./notify";
import type { Inquiry } from "./inquiries";

const lead: Inquiry = {
  id: "inq_1",
  createdAt: "2026-12-19T00:00:00.000Z",
  status: "new",
  tab: "installment",
  name: "Ahmed",
  phone: "01001234567",
  model: "haojiang-z250",
  branch: "cairo",
  message: "interested",
};

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.LEAD_WEBHOOK_URL;
});

describe("notifyNewLead", () => {
  it("does nothing (no network) when no webhook is configured", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    delete process.env.LEAD_WEBHOOK_URL;

    await notifyNewLead(lead);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("POSTs the lead to the configured webhook", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    process.env.LEAD_WEBHOOK_URL = "https://hooks.example.com/x";

    await notifyNewLead(lead);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://hooks.example.com/x");
    expect((init as RequestInit).method).toBe("POST");
    const body = JSON.parse((init as RequestInit).body as string);
    expect(body).toMatchObject({ event: "new_lead", id: "inq_1", name: "Ahmed", phone: "01001234567" });
  });

  it("never throws when the webhook request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")));
    process.env.LEAD_WEBHOOK_URL = "https://hooks.example.com/x";

    await expect(notifyNewLead(lead)).resolves.toBeUndefined();
  });
});
