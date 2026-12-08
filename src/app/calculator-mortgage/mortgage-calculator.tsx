"use client";

import { useState } from "react";
import { PreApprovalForm } from "@/components/pre-approval-form";
import { money } from "@/lib/flip-calc";
import { DSCR_MIN_DOWN_PCT, DSCR_TERM_YEARS, mortgage, TERMS } from "@/lib/mortgage-calc";
import { sendMortgageReport } from "./actions";

type Key = "price" | "downPayment" | "downPct" | "rate" | "monthlyRent" | "monthlyTaxes" | "monthlyInsurance" | "monthlyHoa" | "monthlyPmi";
type Unit = "$" | "%";

// Left blank, these count as $0; their labels say so.
const OPTIONAL: Key[] = ["monthlyHoa", "monthlyPmi"];
// Only for a regular mortgage, or only for a DSCR loan.
const MORTGAGE_ONLY: Key[] = ["monthlyPmi"];
const DSCR_ONLY_SECTIONS = ["Rental income"];

const sections: { title: string; fields: [Key, string, Unit][] }[] = [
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

// How the DSCR rates, judged on the two-decimal figure shown (1.195 shows as 1.20, so it rates green).
// `color` is the dot beside the DSCR on the plum results box; `ink` and `tint` are the message card below it,
// dark enough on light to read easily.
const DSCR_RATINGS = [
  {
    min: 1.2,
    color: "#3ddc97",
    ink: "#0b7a52",
    tint: "#e6f6ee",
    title: "This is a great DSCR!",
    body: "The rent covers the monthly mortgage with plenty of room to spare. This is the range we love to see for financing.",
  },
  {
    min: 0.8,
    color: "#f5c542",
    ink: "#8a5d00",
    tint: "#fdf3d7",
    title: "A little more cushion would help.",
    body: "The rent leaves a smaller buffer than preferred for expenses. A ratio below 1 means that rent may not cover your monthly payment. This range still qualifies for financing.",
  },
  {
    min: 0,
    color: "#ff6b81",
    ink: "#b3263e",
    tint: "#fde8ec",
    title: "This deal’s worth a second look.",
    body: "The rent covers less than 80% of the monthly payment. At this ratio, DSCR financing is unlikely.",
  },
];
const dscrRating = (dscr: number) => DSCR_RATINGS.find((r) => Number(dscr.toFixed(2)) >= r.min)!;

const toNumber = (s: string) => {
  const n = Number(s.replace(/[$,%\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : 0;
};
const format = (n: number, unit: Unit) => (unit === "$" ? Math.round(n).toLocaleString("en-US") : String(Math.round(n * 100) / 100));
const cents = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const pill = "whitespace-nowrap rounded-full border px-2 py-2 transition-colors";
const pillOn = "border-accent bg-accent text-accent-foreground";
const pillOff = "border-border bg-surface hover:border-accent";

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
  const [dscrLoan, setDscrLoan] = useState(true);
  const [term, setTerm] = useState<number>(TERMS[0]);
  const n = (k: Key) => toNumber(raw[k]);

  // DSCR loans need at least 20% down: below that, both down payment boxes go back up to 20% when the visitor
  // leaves them (or picks DSCR). The payment uses at least 20% all along (see mortgage-calc.ts).
  const atLeastDscrMinimum = (cur: Record<Key, string>) => {
    const price = toNumber(cur.price);
    if (!price || (toNumber(cur.downPayment) / price) * 100 >= DSCR_MIN_DOWN_PCT - 0.005) return cur;
    return { ...cur, downPct: String(DSCR_MIN_DOWN_PCT), downPayment: format((price * DSCR_MIN_DOWN_PCT) / 100, "$") };
  };
  const chooseDscr = (yes: boolean) => {
    setDscrLoan(yes);
    if (yes) setRaw(atLeastDscrMinimum);
  };

  // Down payment in dollars and percent stay in step: change one (or the price) and the other follows.
  const update = (key: Key, value: string) => {
    const next = { ...raw, [key]: value };
    const price = key === "price" ? toNumber(value) : n("price");
    if (key === "downPayment" && price) next.downPct = format((toNumber(value) / price) * 100, "%");
    if ((key === "downPct" || key === "price") && price) next.downPayment = format((price * toNumber(next.downPct)) / 100, "$");
    setRaw(next);
  };

  const inputs = {
    dscrLoan: dscrLoan ? 1 : 0,
    price: n("price"),
    downPayment: n("downPayment"),
    rate: n("rate"),
    termYears: term,
    monthlyRent: n("monthlyRent"),
    monthlyTaxes: n("monthlyTaxes"),
    monthlyInsurance: n("monthlyInsurance"),
    monthlyHoa: n("monthlyHoa"),
    monthlyPmi: n("monthlyPmi"),
  };
  const r = mortgage(inputs);
  const ready = r.loan > 0 && n("rate") > 0;
  const rating = r.dscr ? dscrRating(r.dscr) : undefined;
  const parts = SEGMENTS.map((s) => ({ ...s, value: r[s.key] })).filter((s) => s.value > 0);

  return (
    <div className="space-y-10">
      {/* The results panel stays in view while scrolling this grid only, so it never slides over the schedule below. */}
      <div className="grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="space-y-8">
          {sections.filter((s) => dscrLoan || !DSCR_ONLY_SECTIONS.includes(s.title)).map((s) => (
            <fieldset key={s.title} className="rounded-2xl border border-border bg-surface/60 p-5 sm:p-6">
              <legend className="px-1 font-display text-xl">{s.title}</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                {s.title === "The loan" && (
                  <div className="text-sm sm:col-span-2" role="radiogroup" aria-labelledby="dscr-loan">
                    <span id="dscr-loan" className="mb-1 block">
                      Is this a DSCR loan?
                    </span>
                    <div className="flex gap-2">
                      {[
                        [true, "Yes"],
                        [false, "No"],
                      ].map(([value, label]) => (
                        <button
                          key={String(value)}
                          type="button"
                          role="radio"
                          aria-checked={dscrLoan === value}
                          onClick={() => chooseDscr(value as boolean)}
                          className={`${pill} min-w-20 ${dscrLoan === value ? pillOn : pillOff}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {s.fields.filter(([key]) => !dscrLoan || !MORTGAGE_ONLY.includes(key)).map(([key, label, unit]) => (
                  <label key={key} className="block text-sm">
                    <span className="mb-1 block">
                      {label}
                      {OPTIONAL.includes(key) && <span className="text-muted"> (optional)</span>}
                      {dscrLoan && key === "downPct" && <span className="text-muted"> ({DSCR_MIN_DOWN_PCT}% minimum)</span>}
                    </span>
                    <span className="relative block">
                      {unit === "$" && <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">$</span>}
                      <input
                        inputMode="decimal"
                        value={raw[key]}
                        onChange={(e) => update(key, e.target.value)}
                        onBlur={() =>
                          raw[key].trim() &&
                          setRaw((cur) => {
                            const next = { ...cur, [key]: format(toNumber(cur[key]), unit) };
                            return dscrLoan && (key === "downPayment" || key === "downPct") ? atLeastDscrMinimum(next) : next;
                          })
                        }
                        className={`${field} ${unit === "$" ? "pl-7" : "pr-10"}`}
                      />
                      {unit === "%" && <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted">%</span>}
                    </span>
                  </label>
                ))}
                {s.title === "The loan" && dscrLoan && (
                  <dl className="flex gap-2 text-sm sm:col-span-2">
                    <dt className="text-muted">Loan term:</dt>
                    <dd>{DSCR_TERM_YEARS} years</dd>
                  </dl>
                )}
                {s.title === "The loan" && !dscrLoan && (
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
                          className={`${pill} max-[359px]:px-1 max-[359px]:text-xs sm:px-4 ${term === t ? pillOn : pillOff}`}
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
                {dscrLoan && (
                  <>
                    <p className="mt-3 flex items-center gap-2 text-lg">
                      DSCR <span className="font-display text-3xl">{r.dscr ? r.dscr.toFixed(2) : "—"}</span>
                      {rating && <span aria-hidden className="h-3.5 w-3.5 rounded-full" style={{ background: rating.color }} />}
                    </p>
                    {!rating && <p className="mt-1 text-sm opacity-80">Enter the rent and expenses to see the DSCR.</p>}
                  </>
                )}
              </>
            ) : (
              <p className="mt-2 text-lg">Enter the purchase price and interest rate to see your monthly payment.</p>
            )}
          </div>

          {ready && rating && (
            // Keyed on the rating so it pops in again whenever the color changes.
            <p
              key={rating.title}
              role="status"
              className="pop-in rounded-2xl border-l-4 px-5 py-4 leading-relaxed text-foreground"
              style={{ borderColor: rating.ink, background: rating.tint }}
            >
              <strong className="font-semibold" style={{ color: rating.ink }}>
                {rating.title}
              </strong>{" "}
              {rating.body}
            </p>
          )}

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
            inputs={inputs}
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
