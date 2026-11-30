"use server";

import { site } from "@/content/site";
import { sendLeadToCrm } from "@/lib/crm";
import { saveLead } from "@/lib/leads";
import { sendEmail, sendFailureMessage } from "@/lib/send-email";

export type ShareState = { status: "idle" | "success" | "error"; message: string; values?: Record<string, string> };

/** Someone who saved Jasmine's contact card sends their own details back to her. */
export async function shareInfo(_prev: ShareState, formData: FormData): Promise<ShareState> {
  // Honeypot: bots fill in every field, people never see this one.
  if (formData.get("company")) return { status: "success", message: "Thanks! I'll be in touch soon." };

  const get = (key: string) => String(formData.get(key) ?? "").trim().slice(0, 200);
  const values = { firstName: get("firstName"), lastName: get("lastName"), email: get("email"), phone: get("phone") };
  if (!values.firstName || !values.lastName) {
    return { status: "error", values, message: "Please enter your first and last name." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    return { status: "error", values, message: "Please enter a valid email." };
  }
  if (values.phone && values.phone.replace(/\D/g, "").length < 10) {
    return { status: "error", values, message: "Please enter a full phone number, or leave it blank." };
  }

  const name = `${values.firstName} ${values.lastName}`;
  const [, saved, result] = await Promise.all([
    // Also add them to the CRM. Best-effort: the email and Supabase save below don't depend on it.
    sendLeadToCrm({
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      phone: values.phone || undefined,
      source: "Contact card",
      tags: ["Contact card"],
      form: "heyjasminebrown.com/contact",
    }),
    saveLead({
      source: "Contact card",
      name,
      email: values.email,
      phone: values.phone || undefined,
      details: { firstName: values.firstName, lastName: values.lastName },
    }),
    sendEmail({
      subject: `New contact from your card: ${name}`,
      text: [
        `${name} saved your contact card and shared their info with you.`,
        "",
        `First name: ${values.firstName}`,
        `Last name: ${values.lastName}`,
        `Email: ${values.email}`,
        `Phone: ${values.phone || "(not given)"}`,
        "",
        "From heyjasminebrown.com/contact",
      ].join("\n"),
      replyTo: values.email,
      to: [site.email, site.loanLeadsEmail],
    }),
  ]);
  // The details count as received if they reached either the database or the inbox.
  if (result !== "sent" && result !== "logged" && !saved) {
    return { status: "error", values, message: sendFailureMessage(result) };
  }
  return { status: "success", message: `Thanks, ${values.firstName}! I'll be in touch soon.` };
}
