// The connection to Jasmine's CRM (calljasminebrown.com). The CRM owns its APIs and documents them in its own
// repository (docs/BOOKING-API.md, docs/LEADS-API.md); this site only calls them, always from the server.
// Never edit the CRM's code from here (see CLAUDE.md).

// Vercel keeps quotes pasted around a value, which would break the URL or secret.
export const env = (key: string) => process.env[key]?.trim().replace(/^["']|["']$/g, "") || undefined;

/** The CRM's address. CRM_URL is only for testing against a stand-in CRM. */
export const crmOrigin = () => (env("CRM_URL") ?? "https://www.calljasminebrown.com").replace(/\/+$/, "");

export type CrmLead = {
  firstName: string;
  lastName?: string;
  email: string;
  phone?: string;
  // The new contact's Source in the CRM, e.g. "Contact card".
  source: string;
  tags?: string[];
  // Shown on the contact's CRM timeline as "Signed up on <form>".
  form: string;
};

/**
 * Adds a website sign-up to the CRM as a contact (POST /api/leads). The CRM leaves existing contacts alone.
 * Best-effort: the website has already emailed and saved the lead, so a CRM problem never blocks the visitor.
 * Returns true if the CRM accepted it. Never throws.
 */
export async function sendLeadToCrm(lead: CrmLead): Promise<boolean> {
  const secret = env("LEADS_API_SECRET");
  if (!secret) {
    console.error("[crm] LEADS_API_SECRET is not set; lead not sent to the CRM:", lead.email);
    return false;
  }
  try {
    const res = await fetch(`${crmOrigin()}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${secret}` },
      body: JSON.stringify(lead),
      cache: "no-store",
      // Don't keep the visitor waiting on a slow CRM.
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("[crm] Leads API error", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (err) {
    console.error("[crm] Could not reach the CRM", err);
    return false;
  }
}
