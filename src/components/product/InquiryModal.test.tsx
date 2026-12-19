import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { InquiryModal } from "./InquiryModal";
import { getDictionary } from "@/i18n/getDictionary";

const dict = getDictionary("en");

function okFetch() {
  return vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true, id: "inq_x" }) });
}

function renderModal() {
  render(<InquiryModal open onClose={() => {}} locale="en" dict={dict} />);
}

beforeEach(() => {
  vi.restoreAllMocks();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("InquiryModal", () => {
  it("renders the form and a hidden honeypot field when open", () => {
    vi.stubGlobal("fetch", okFetch());
    renderModal();
    expect(screen.getByPlaceholderText(dict.inquiry.namePlaceholder)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(dict.inquiry.phonePlaceholder)).toBeInTheDocument();
    // Honeypot label is present (off-screen, aria-hidden) but exists in the DOM.
    expect(screen.getByText("Company")).toBeInTheDocument();
  });

  it("blocks submission and shows errors when name/phone are invalid", async () => {
    const fetchMock = okFetch();
    vi.stubGlobal("fetch", fetchMock);
    renderModal();

    await userEvent.click(screen.getByRole("button", { name: dict.inquiry.submit }));

    expect(await screen.findByText(dict.inquiry.errorName)).toBeInTheDocument();
    expect(screen.getByText(dict.inquiry.errorPhone)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("posts a valid inquiry (with spam-guard fields) and shows success", async () => {
    const fetchMock = okFetch();
    vi.stubGlobal("fetch", fetchMock);
    renderModal();

    await userEvent.type(screen.getByPlaceholderText(dict.inquiry.namePlaceholder), "Ahmed");
    await userEvent.type(screen.getByPlaceholderText(dict.inquiry.phonePlaceholder), "01001234567");
    await userEvent.click(screen.getByRole("button", { name: dict.inquiry.submit }));

    expect(await screen.findByText(dict.inquiry.success)).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("/api/inquiry");
    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.name).toBe("Ahmed");
    expect(body.phone).toBe("01001234567");
    expect(body.model).toBeTruthy();
    // Anti-spam plumbing: empty honeypot + a numeric open timestamp are always sent.
    expect(body.company).toBe("");
    expect(typeof body.startedAt).toBe("number");
    expect(body.startedAt).toBeGreaterThan(0);
  });

  it("shows a network error when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({ ok: false }) }));
    renderModal();

    await userEvent.type(screen.getByPlaceholderText(dict.inquiry.namePlaceholder), "Ahmed");
    await userEvent.type(screen.getByPlaceholderText(dict.inquiry.phonePlaceholder), "01001234567");
    await userEvent.click(screen.getByRole("button", { name: dict.inquiry.submit }));

    expect(await screen.findByText(dict.inquiry.networkError)).toBeInTheDocument();
  });
});
