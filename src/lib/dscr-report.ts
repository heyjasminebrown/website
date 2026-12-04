// The DSCR Mortgage Calculator's numbers, laid out for the emailed report (see deal-report.ts for the email itself).
import { money } from "@/lib/flip-calc";
import { TERM_YEARS, type MortgageInputs, type MortgageResult } from "@/lib/mortgage-calc";
import type { Headline, Section } from "@/lib/deal-report";

const cents = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const share = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;

export const dscrHeadline = (r: MortgageResult): Headline => ({
  label: "Monthly payment",
  value: `${cents(r.monthlyPayment)}/mo`,
  ...(r.dscr ? { sub: { label: "DSCR", value: r.dscr.toFixed(2) } } : {}),
});

export function dscrSections(i: MortgageInputs, r: MortgageResult): Section[] {
  return [
    {
      title: "The loan",
      rows: [
        { label: "Purchase price", value: money(i.price) },
        { label: "Down payment", value: money(i.downPayment), note: `${share(i.downPayment, i.price)} of the purchase price` },
        { label: "Loan amount", value: money(r.loan) },
        { label: "Interest rate", value: `${i.rate}%`, note: `${TERM_YEARS}-year fixed` },
      ],
    },
    {
      title: "Payment breakdown",
      rows: [
        { label: "Principal & interest", value: cents(r.principalAndInterest) },
        ...(r.taxes ? [{ label: "Property taxes", value: cents(r.taxes) }] : []),
        ...(r.insurance ? [{ label: "Insurance", value: cents(r.insurance) }] : []),
        ...(r.hoa ? [{ label: "HOA dues", value: cents(r.hoa) }] : []),
        { label: "Monthly payment", value: cents(r.monthlyPayment), total: true },
      ],
    },
    ...(r.dscr
      ? [
          {
            title: "Rent & DSCR",
            rows: [
              { label: "Long-term rent", value: `${money(i.monthlyRent)}/mo` },
              { label: "DSCR", value: r.dscr.toFixed(2), note: "Monthly rent ÷ monthly payment", total: true },
            ],
          },
        ]
      : []),
    {
      title: `Over ${TERM_YEARS} years`,
      rows: [
        { label: "Total interest", value: money(r.totalInterest) },
        { label: "Total of principal & interest", value: money(r.loan + r.totalInterest) },
      ],
    },
  ];
}
