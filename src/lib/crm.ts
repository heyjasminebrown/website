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

/** A page's tag in the CRM, from its address: "/calculator-flip" → "Calculator-Flip", "/free/loan-ready" → "Loan-Ready". */
export const pageTag = (path: string) =>
  (path.split("/").filter(Boolean).pop() ?? "")
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("-");

/**
 * Sends a website form's contact to the CRM. Every form uses this, so all website contacts get Source
 * "Website" and a tag naming the page they came from. A single "name" field is split into first and last
 * name. The CRM needs a first name and an email, so a form submitted without an email is skipped.
 */
export async function sendFormToCrm(form: {
  path: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
}): Promise<boolean> {
  const [first, ...rest] = (form.name ?? "").trim().split(/\s+/);
  const firstName = form.firstName || first;
  if (!firstName || !form.email) {
    console.error(`[crm] Not sent to the CRM (it needs a first name and email): form on ${form.path}`);
    return false;
  }
  return sendLeadToCrm({
    firstName,
    lastName: form.lastName || rest.join(" ") || undefined,
    email: form.email,
    phone: form.phone || undefined,
    source: "Website",
    tags: [pageTag(form.path)],
    form: `heyjasminebrown.com${form.path}`,
  });
}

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
