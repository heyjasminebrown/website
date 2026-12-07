"use client";

import { useState } from "react";
import { PreApprovalForm } from "@/components/pre-approval-form";
import { money } from "@/lib/flip-calc";
import { DSCR_MIN_DOWN_PCT, DSCR_TERM_YEARS, mortgage, TERMS } from "@/lib/mortgage-calc";
import { sendMortgageReport } from "./actions";

type Key = "price" | "downPayment" | "downPct" | "rate" | "monthlyRent" | "monthlyTaxes" | "monthlyInsurance" | "monthlyHoa" | "monthlyPmi";
type Unit = "$" | "%";

// Left blank, these count as $0; their labels say so.
const OPTIONAL: Key[] = ["monthlyRent", "monthlyHoa", "monthlyPmi"];

const sections: { title: string; note?: string; fields: [Key, string, Unit][] }[] = [
  {
    title: "The loan",
    fields: [
      ["price", "Purchase price", "$"],
      ["rate", "Interest rate", "%"],
      ["downPayment", "Down payment", "$"],
      ["downPct", "Down payment (%)", "%"],
    ],
  },
  {
    // Part of every mortgage payment, rental or not.
    title: "Monthly expenses",
    fields: [
      ["monthlyTaxes", "Property taxes", "$"],
      ["monthlyInsurance", "Insurance", "$"],
      ["monthlyHoa", "HOA dues", "$"],
      ["monthlyPmi", "PMI", "$"],
    ],
  },
  {
    title: "Rental income",
    note: "Buying a rental? Enter the monthly rent to see the DSCR.",
    fields: [["monthlyRent", "Long-term rent", "$"]],
  },
];

// Chart colors, checked for color-blind and normal-vision separation; each segment also has a labeled row.
const SEGMENTS = [
  { key: "principalAndInterest", label: "Principal & interest", color: "#7a4aa0" },
  { key: "taxes", label: "Property taxes", color: "#e0703a" },
  { key: "insurance", label: "Insurance", color: "#13a08a" },
  { key: "hoa", label: "HOA dues", color: "#d9a300" },
  { key: "pmi", label: "PMI", color: "#6cb4e8" },
] as const;

const toNumber = (s: string) => {
  const n = Number(s.replace(/[$,%\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : 0;
};
const format = (n: number, unit: Unit) => (unit === "$" ? Math.round(n).toLocaleString("en-US") : String(Math.round(n * 100) / 100));
const cents = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const field =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-accent/30";

export function MortgageCalculator() {
  const [raw, setRaw] = useState<Record<Key, string>>({
    price: "",
    downPayment: "",
    downPct: "20",
    rate: "",
    monthlyRent: "",
    monthlyTaxes: "",
    monthlyInsurance: "",
    monthlyHoa: "",
    monthlyPmi: "",
  });
  const [term, setTerm] = useState<number>(TERMS[0]);
  const n = (k: Key) => toNumber(raw[k]);

  // Down payment in dollars and percent stay in step: change one (or the price) and the other follows.
  const update = (key: Key, value: string) => {
    const next = { ...raw, [key]: value };
    const price = key === "price" ? toNumber(value) : n("price");
    if (key === "downPayment" && price) next.downPct = format((toNumber(value) / price) * 100, "%");
    if ((key === "downPct" || key === "price") && price) next.downPayment = format((price * toNumber(next.downPct)) / 100, "$");
    setRaw(next);
  };

  const r = mortgage({
    price: n("price"),
    downPayment: n("downPayment"),
    rate: n("rate"),
    termYears: term,
    monthlyRent: n("monthlyRent"),
    monthlyTaxes: n("monthlyTaxes"),
    monthlyInsurance: n("monthlyInsurance"),
    monthlyHoa: n("monthlyHoa"),
    monthlyPmi: n("monthlyPmi"),
  });
  const ready = r.loan > 0 && n("rate") > 0;
  // Rounded the way the Down payment (%) box shows it, so 19.996% doesn't count as under 20%.
  const downPct = n("price") ? Math.round((n("downPayment") / n("price")) * 10000) / 100 : 0;
  const parts = SEGMENTS.map((s) => ({ ...s, value: r[s.key] })).filter((s) => s.value > 0);

  return (
    <div className="space-y-10">
      {/* The results panel stays in view while scrolling this grid only, so it never slides over the schedule below. */}
      <div className="grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="space-y-8">
          {sections.map((s) => (
            <fieldset key={s.title} className="rounded-2xl border border-border bg-surface/60 p-5 sm:p-6">
              <legend className="px-1 font-display text-xl">{s.title}</legend>
              {s.note && <p className="mb-4 text-sm text-muted">{s.note}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                {s.fields.map(([key, label, unit]) => (
                  <label key={key} className="block text-sm">
                    <span className="mb-1 block">
                      {label}
                      {OPTIONAL.includes(key) && <span className="text-muted"> (optional)</span>}
                    </span>
                    <span className="relative block">
                      {unit === "$" && <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">$</span>}
                      <input
                        inputMode="decimal"
                        value={raw[key]}
                        onChange={(e) => update(key, e.target.value)}
                        onBlur={() => raw[key].trim() && setRaw((cur) => ({ ...cur, [key]: format(toNumber(cur[key]), unit) }))}
                        className={`${field} ${unit === "$" ? "pl-7" : "pr-10"}`}
                      />
                      {unit === "%" && <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted">%</span>}
                    </span>
                  </label>
                ))}
                {s.title === "The loan" && (
                  <div className="text-sm sm:col-span-2" role="radiogroup" aria-labelledby="loan-term">
                    <span id="loan-term" className="mb-1 block">
                      Loan term
                    </span>
                    {/* One row of four on phones too. */}
                    <div className="grid grid-cols-4 gap-2 sm:flex">
                      {TERMS.map((t) => (
                        <button
                          key={t}
                          type="button"
                          role="radio"
                          aria-checked={term === t}
                          onClick={() => setTerm(t)}
                          className={`whitespace-nowrap rounded-full border px-2 py-2 transition-colors max-[359px]:px-1 max-[359px]:text-xs sm:px-4 ${
                            term === t
                              ? "border-accent bg-accent text-accent-foreground"
                              : "border-border bg-surface hover:border-accent"
                          }`}
                        >
                          {t} years
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {s.title === "The loan" && (
                  // Worked out from the price and down payment, so it's shown as text rather than a box to type in.
                  <dl className="flex gap-2 text-sm sm:col-span-2">
                    <dt className="text-muted">Loan amount:</dt>
                    <dd className="tabular-nums">{r.loan ? money(r.loan) : "—"}</dd>
                  </dl>
                )}
              </div>
            </fieldset>
          ))}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-2xl bg-accent p-6 text-blush">
            <p className="text-sm uppercase tracking-wider opacity-80">Monthly payment</p>
            {ready ? (
              <>
                <p className="mt-1 font-display text-5xl">
                  {cents(r.monthlyPayment)}
                  <span className="text-2xl">/mo</span>
                </p>
                <p className="mt-3 text-lg">
                  DSCR <span className="font-display text-3xl">{r.dscr ? r.dscr.toFixed(2) : "—"}</span>
                </p>
                {r.dscr ? (
                  <>
                    <p className="mt-1 text-sm opacity-80">
                      DSCR loans are {DSCR_TERM_YEARS}-year loans{r.pmi ? " and don't carry PMI, so the DSCR leaves it out" : ""}.
                    </p>
                    {downPct < DSCR_MIN_DOWN_PCT && (
                      <p className="mt-2 rounded-lg bg-blush/15 px-3 py-2 text-sm">
                        DSCR loans need at least {DSCR_MIN_DOWN_PCT}% down. This down payment is {downPct}%.
                      </p>
                    )}
                  </>
                ) : (
                  <p className="mt-1 text-sm opacity-80">Enter the rent and expenses to see the DSCR.</p>
                )}
              </>
            ) : (
              <p className="mt-2 text-lg">Enter the purchase price and interest rate to see your monthly payment.</p>
            )}
          </div>

          {ready && (
            <div className="rounded-2xl border border-border bg-surface p-5">
              <p className="text-sm font-medium">Payment breakdown</p>
              {/* One bar, split by share of the monthly payment; the rows below carry the labels and amounts. */}
              <div className="mt-3 flex h-4 gap-0.5 overflow-hidden rounded" role="img" aria-label="Monthly payment breakdown">
                {parts.map((p) => (
                  <span
                    key={p.key}
                    title={`${p.label}: ${cents(p.value)}/mo`}
                    className="h-full transition-opacity hover:opacity-80"
                    style={{ width: `${(p.value / r.monthlyPayment) * 100}%`, background: p.color }}
                  />
                ))}
              </div>
              <dl className="mt-4 space-y-2 text-sm">
                {parts.map((p) => (
                  <div key={p.key} className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2">
                      <span aria-hidden className="h-3 w-3 shrink-0 rounded-sm" style={{ background: p.color }} />
                      {p.label}
                    </dt>
                    <dd className="tabular-nums">
                      {cents(p.value)} <span className="text-muted">({Math.round((p.value / r.monthlyPayment) * 100)}%)</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <p className="text-sm text-muted">Payments are based on a {r.termYears}-year fixed-rate loan.</p>

          <PreApprovalForm
            action={sendMortgageReport}
            inputs={{
              price: n("price"),
              downPayment: n("downPayment"),
              rate: n("rate"),
              termYears: term,
              monthlyRent: n("monthlyRent"),
              monthlyTaxes: n("monthlyTaxes"),
              monthlyInsurance: n("monthlyInsurance"),
              monthlyHoa: n("monthlyHoa"),
              monthlyPmi: n("monthlyPmi"),
            }}
          />
        </aside>
      </div>

      {ready && (
        <details className="rounded-2xl border border-border bg-surface p-5">
          <summary className="cursor-pointer font-display text-xl">Amortization schedule</summary>
          <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-1 text-sm">
            {[
              [`Total interest over ${r.termYears} years`, money(r.totalInterest)],
              ["Total of principal & interest", money(r.loan + r.totalInterest)],
            ].map(([label, value]) => (
              <div key={label} className="flex gap-2">
                <dt className="text-muted">{label}:</dt>
                <dd className="tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[480px] text-right text-sm tabular-nums">
              <thead className="text-muted">
                <tr className="border-b border-border">
                  <th className="py-2 text-left font-normal">Year</th>
                  <th className="py-2 font-normal">Principal</th>
                  <th className="py-2 font-normal">Interest</th>
                  <th className="py-2 font-normal">Balance left</th>
                </tr>
              </thead>
              <tbody>
                {r.schedule.map((y) => (
                  <tr key={y.year} className="border-b border-border/60 last:border-0">
                    <td className="py-1.5 text-left">{y.year}</td>
                    <td className="py-1.5">{money(y.principal)}</td>
                    <td className="py-1.5">{money(y.interest)}</td>
                    <td className="py-1.5">{money(y.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  );
}
