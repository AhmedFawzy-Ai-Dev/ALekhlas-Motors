import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Avoid pulling next/image (via ProductImage) into the test.
vi.mock("@/components/product/ProductImage", () => ({
  invalidateUploadsIndex: () => {},
  ProductImage: () => null,
}));

import { AdminDashboard, type AdminModel, type AdminStrings } from "./AdminDashboard";
import type { CatalogStats } from "@/lib/dashboard";

// Every string resolves to its own key name, so assertions read naturally and the
// test never has to track the real dictionary. `dash` is a nested string-proxy.
const dash = new Proxy({}, { get: (_t, prop) => String(prop) });
const t = new Proxy(
  {},
  { get: (_t, prop) => (prop === "dash" ? dash : String(prop)) },
) as unknown as AdminStrings;

const models: AdminModel[] = [
  {
    brandId: "haojiang",
    brandName: "Haojiang",
    slug: "z250",
    name: "Haojiang Z250",
    colors: [{ id: "navy", name: "Navy", hex: "#071D49" }],
    angles: [{ id: "front", label: "Front" }],
  },
];

const catalog: CatalogStats = {
  totalModels: 1,
  totalBrands: 1,
  totalColors: 1,
  featuredCount: 0,
  priceMin: 100000,
  priceMax: 100000,
  priceAvg: 100000,
  monthlyAvg: 4000,
  stock: { "in-stock": 1, limited: 0, "new-arrival": 0, "sold-out": 0 },
  inStockTotal: 1,
  byCategory: [{ id: "naked", label: "Naked", count: 1 }],
  byBranchAvailable: [{ id: "cairo", label: "Cairo", count: 1 }],
  models: [
    {
      slug: "z250",
      name: "Haojiang Z250",
      brandId: "haojiang",
      brand: "Haojiang",
      category: "naked",
      cashPriceEGP: 100000,
      monthlyEstimateEGP: 4000,
      status: "in-stock",
      popularity: 10,
    },
  ],
};

const lead = {
  id: "inq_1",
  createdAt: "2026-12-19T00:00:00.000Z",
  status: "new",
  tab: "cash",
  name: "Mona",
  phone: "01000000000",
  model: "z250",
  branch: "cairo",
  message: "interested",
};

function jsonRes(data: unknown, ok = true, status = 200) {
  return { ok, status, json: async () => data, blob: async () => new Blob() } as unknown as Response;
}

function installFetch() {
  const fetchMock = vi.fn(async (url: string | URL, init?: RequestInit) => {
    const u = String(url);
    const method = (init?.method ?? "GET").toUpperCase();
    if (u.startsWith("/api/admin/uploads")) return jsonRes({});
    if (u.startsWith("/api/admin/models")) return jsonRes({});
    if (u.startsWith("/api/admin/inquiries") && method === "GET") return jsonRes({ ok: true, inquiries: [lead] });
    if (u.startsWith("/api/admin/inquiries") && method === "PATCH") {
      return jsonRes({ ok: true, inquiry: { ...lead, status: "contacted" } });
    }
    return jsonRes({}, false, 404);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderDashboard() {
  render(
    <AdminDashboard
      models={models}
      catalog={catalog}
      has3d={{}}
      modelNames={{ z250: "Haojiang Z250" }}
      branchNames={{ cairo: "Cairo" }}
      locale="en"
      t={t}
    />,
  );
}

/** The leads panel now lives behind the "Leads" tab — switch to it first. */
async function openLeadsTab() {
  await userEvent.click(screen.getByRole("button", { name: /tabLeads/ }));
}

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, String(v)),
    removeItem: (k: string) => void store.delete(k),
    clear: () => store.clear(),
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("AdminDashboard — leads panel", () => {
  it("shows the token hint and no leads before a token is entered", async () => {
    installFetch();
    renderDashboard();
    await openLeadsTab();
    expect(await screen.findByText("inquiriesHint")).toBeInTheDocument();
    expect(screen.queryByText("Mona")).toBeNull();
  });

  it("loads and renders leads once a token is present", async () => {
    localStorage.setItem("alekhlas_admin_token", "secret");
    installFetch();
    renderDashboard();
    await openLeadsTab();

    expect(await screen.findByText("Mona")).toBeInTheDocument();
    expect(screen.getByText("statusNew")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "markContacted" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "deleteLead" })).toBeInTheDocument();
  });

  it("marks a lead contacted (PATCH) and flips the status badge", async () => {
    localStorage.setItem("alekhlas_admin_token", "secret");
    const fetchMock = installFetch();
    renderDashboard();
    await openLeadsTab();

    await userEvent.click(await screen.findByRole("button", { name: "markContacted" }));

    expect(await screen.findByText("statusContacted")).toBeInTheDocument();
    const patch = fetchMock.mock.calls.find(([, init]) => (init as RequestInit)?.method === "PATCH");
    expect(patch).toBeTruthy();
    const body = JSON.parse((patch![1] as RequestInit).body as string);
    expect(body).toMatchObject({ id: "inq_1", status: "contacted" });
  });
});
