"use client";

import { useActionState } from "react";

export type ReportState = {
  status: "idle" | "success" | "error";
  message: string;
  values?: Record<string, string>;
};

const initialState: ReportState = { status: "idle", message: "" };

const field =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-accent/30";

/**
 * The "Get Your Pre-Approval" form under a calculator's results. The calculator's numbers ride along as hidden
 * fields; `action` (the calculator's server action) emails the analysis and saves the lead.
 */
export function PreApprovalForm({
  action,
  inputs,
}: {
  action: (prev: ReportState, formData: FormData) => Promise<ReportState>;
  inputs: Record<string, number>;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const v = state.values ?? {};

  if (state.status === "success") {
    return <p className="rounded-2xl border border-border bg-surface p-6">{state.message}</p>;
  }

  return (
    <form action={formAction} className="space-y-4 rounded-2xl border border-border bg-surface p-6">
      <div>
        <h2 className="text-2xl">Get Your Pre-Approval</h2>
        <p className="mt-1 text-sm text-muted">
          I&apos;ll email you this analysis and reach out about funding options for your deal.
        </p>
      </div>
      {Object.entries(inputs).map(([k, n]) => (
        <input key={k} type="hidden" name={k} value={n} />
      ))}
      <input name="name" required placeholder="Your name" autoComplete="name" defaultValue={v.name} aria-label="Your name" className={field} />
      <input name="email" type="email" required placeholder="Email" autoComplete="email" defaultValue={v.email} aria-label="Email" className={field} />
      <input name="phone" type="tel" required placeholder="Phone" autoComplete="tel" defaultValue={v.phone} aria-label="Phone" className={field} />
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <p aria-live="polite" className="text-sm text-red-600">
        {state.status === "error" && state.message}
      </p>
      <button
        disabled={pending}
        className="w-full rounded-full bg-accent px-6 py-3 text-accent-foreground hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Sending…" : "I'm Ready!"}
      </button>
    </form>
  );
}
