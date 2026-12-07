"use server";

import type { ReportState } from "@/components/pre-approval-form";
import { site } from "@/content/site";
import { sendFormToCrm } from "@/lib/crm";
import { escapeHtml, reportHtml, reportText } from "@/lib/deal-report";
import { mortgageHeadline, mortgageSections } from "@/lib/mortgage-report";
import { money } from "@/lib/flip-calc";
import { hasLoan, mortgage, parseMortgageInputs } from "@/lib/mortgage-calc";
import { saveLead } from "@/lib/leads";
import { sendEmail, sendFailureMessage } from "@/lib/send-email";

const TITLE = "Mortgage analysis";

export async function sendMortgageReport(_prev: ReportState, formData: FormData): Promise<ReportState> {
  // Honeypot: bots fill in every field, people never see this one.
  if (formData.get("company")) return { status: "success", message: "Your report is on its way!" };

  const get = (key: string) => String(formData.get(key) ?? "").trim().slice(0, 200);
  const values = { name: get("name"), email: get("email"), phone: get("phone") };
  if (!values.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    return { status: "error", values, message: "Please enter your name and a valid email." };
  }
  if (values.phone.replace(/\D/g, "").length < 10) {
    return { status: "error", values, message: "Please enter a full phone number." };
  }

  // Recalculate on the server rather than trusting numbers sent from the browser.
  const i = parseMortgageInputs((key) => formData.get(key));
  if (!hasLoan(i)) {
    return { status: "error", values, message: "Enter your purchase price and interest rate first, then send your report." };
  }
  const r = mortgage(i);
  const headline = mortgageHeadline(r);
  const sections = mortgageSections(i, r);
  const report = reportText(headline, sections);
  const firstName = values.name.split(" ")[0];
  const summary = `${headline.value} payment${r.dscr ? `, ${r.dscr.toFixed(2)} DSCR` : ""}`;

  const lead = `Name: ${values.name}\nEmail: ${values.email}\nPhone: ${values.phone}`;
  const [saved, result] = await Promise.all([
    saveLead({
      source: "Mortgage & DSCR Calculator",
      name: values.name,
      email: values.email,
      phone: values.phone,
      details: {
        inputs: i,
        dscrLoan: r.dscrLoan,
        loanAmount: Math.round(r.loan),
        monthlyPayment: Number(r.monthlyPayment.toFixed(2)),
        dscr: r.dscr ? Number(r.dscr.toFixed(2)) : null,
      },
    }),
    sendEmail({
      subject: `Mortgage calculator lead: ${values.name} (${money(r.loan)} ${r.dscrLoan ? "DSCR loan" : "mortgage"})`,
      text: `${lead}\n\n${report}`,
      html: reportHtml({
        title: TITLE,
        preheader: `${values.name} ran a ${money(r.loan)} loan: ${summary}`,
        top: `
          <p style="margin:0 0 4px;font-size:24px;">New mortgage calculator lead</p>
          <p style="margin:0;font-size:16px;line-height:1.6;">
            <strong>${escapeHtml(values.name)}</strong><br>
            <a href="mailto:${escapeHtml(values.email)}" style="color:#34223a;">${escapeHtml(values.email)}</a><br>
            <a href="tel:${escapeHtml(values.phone.replace(/[^\d+]/g, ""))}" style="color:#34223a;">${escapeHtml(values.phone)}</a>
          </p>
          <p style="margin:12px 0 0;font-size:14px;color:#6b5a70;">Reply to this email to reach them directly.</p>`,
        headline,
        sections,
      }),
      replyTo: values.email,
      to: site.loanLeadsEmail,
    }),
    // Best-effort; the save and email above don't depend on it.
    sendFormToCrm({ path: "/calculator-mortgage", name: values.name, email: values.email, phone: values.phone }),
  ]);
  if (result === "logged") return { status: "success", message: "Dev mode: report logged to the server console." };
  // The lead counts as received if it reached either the database or the inbox.
  if (result !== "sent" && !saved) return { status: "error", values, message: sendFailureMessage(result) };

  // The lead's copy is a nice-to-have: Jasmine already has their details if this fails.
  await sendEmail({
    to: values.email,
    replyTo: site.loanLeadsEmail,
    subject: "Your mortgage analysis",
    text: [
      `Hi ${firstName},`,
      "",
      "Thanks for running your numbers through my mortgage & DSCR calculator! Here's your analysis.",
      "",
      report,
      "",
      "Ready to talk about funding this deal? Just reply to this email.",
      "",
      site.owner,
      site.url,
      "",
      "These figures are estimates for illustration only and are not a loan offer or commitment to lend.",
    ].join("\n"),
    html: reportHtml({
      title: TITLE,
      preheader: `Your loan: ${summary}`,
      top: `
        <p style="margin:0 0 12px;font-size:24px;">Hi ${escapeHtml(firstName)},</p>
        <p style="margin:0;font-size:16px;line-height:1.6;">
          Thanks for running your numbers through my mortgage &amp; DSCR calculator! Here's your analysis.
          Ready to talk about funding it? Reply to this email or tap the button below.
        </p>`,
      headline,
      sections,
      cta: {
        label: "Let's talk about funding",
        href: `mailto:${site.loanLeadsEmail}?subject=${encodeURIComponent("Funding my loan")}`,
      },
    }),
  });

  return {
    status: "success",
    message: `Your report is on its way to ${values.email}. I'll be in touch about funding your deal!`,
  };
}
