// The Mortgage & DSCR Calculator's numbers, laid out for the emailed report (see deal-report.ts for the email itself).
import { money } from "@/lib/flip-calc";
import type { MortgageInputs, MortgageResult } from "@/lib/mortgage-calc";
import type { Headline, Section } from "@/lib/deal-report";

const cents = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const share = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;

export const mortgageHeadline = (r: MortgageResult): Headline => ({
  label: "Monthly payment",
  value: `${cents(r.monthlyPayment)}/mo`,
  ...(r.dscr ? { sub: { label: "DSCR", value: r.dscr.toFixed(2) } } : {}),
});

export function mortgageSections(i: MortgageInputs, r: MortgageResult): Section[] {
  return [
    {
      title: "The loan",
      rows: [
        { label: "Loan type", value: r.dscrLoan ? "DSCR loan" : "Regular mortgage" },
        { label: "Purchase price", value: money(i.price) },
        { label: "Down payment", value: money(r.downPayment), note: `${share(r.downPayment, i.price)} of the purchase price` },
        { label: "Loan amount", value: money(r.loan) },
        { label: "Interest rate", value: `${i.rate}%`, note: `${r.termYears}-year fixed` },
      ],
    },
    {
      title: "Payment breakdown",
      rows: [
        { label: "Principal & interest", value: cents(r.principalAndInterest) },
        ...(r.taxes ? [{ label: "Property taxes", value: cents(r.taxes) }] : []),
        ...(r.insurance ? [{ label: "Insurance", value: cents(r.insurance) }] : []),
        ...(r.hoa ? [{ label: "HOA dues", value: cents(r.hoa) }] : []),
        ...(r.pmi ? [{ label: "PMI", value: cents(r.pmi) }] : []),
        { label: "Monthly payment", value: cents(r.monthlyPayment), total: true },
      ],
    },
    ...(r.dscr
      ? [
          {
            title: "Rent & DSCR",
            rows: [
              { label: "Long-term rent", value: `${money(r.rent)}/mo` },
              { label: "DSCR", value: r.dscr.toFixed(2), note: "Monthly rent ÷ monthly payment", total: true },
            ],
          },
        ]
      : []),
    {
      title: `Over ${r.termYears} years`,
      rows: [
        { label: "Total interest", value: money(r.totalInterest) },
        { label: "Total of principal & interest", value: money(r.loan + r.totalInterest) },
      ],
    },
  ];
}
