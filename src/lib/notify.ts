/**
 * Server-only new-lead notification. OFF by default: nothing is sent unless the
 * dealership sets LEAD_WEBHOOK_URL to their own endpoint (e.g. a Slack/Make/Zapier
 * webhook, or an internal service that emails the sales team). The destination is
 * entirely the operator's choice, so no customer data leaves the server otherwise.
 *
 * Fire-and-forget: failures and timeouts are swallowed so a flaky webhook can never
 * break or slow down lead capture.
 */
import type { Inquiry } from "./inquiries";

const TIMEOUT_MS = 5_000;

export async function notifyNewLead(lead: Inquiry): Promise<void> {
  const url = process.env.LEAD_WEBHOOK_URL;
  if (!url) return;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "new_lead",
        id: lead.id,
        createdAt: lead.createdAt,
        tab: lead.tab,
        name: lead.name,
        phone: lead.phone,
        model: lead.model,
        branch: lead.branch,
        message: lead.message,
      }),
      signal: controller.signal,
    });
  } catch {
    // Intentionally ignored — notification is best-effort.
  } finally {
    clearTimeout(timer);
  }
}
