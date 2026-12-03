import type { Metadata } from "next";
import { DscrCalculator } from "./dscr-calculator";

export const metadata: Metadata = {
  title: "DSCR Mortgage Calculator",
  alternates: { canonical: "/calculator-dscr" },
  description:
    "See the monthly payment on a 30-year rental property loan, including taxes, insurance and HOA, and the DSCR your rent covers.",
};

export default function DscrCalculatorPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <p className="text-sm uppercase tracking-wider text-muted">Free tool</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">DSCR Mortgage Calculator</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        See the monthly payment on your rental property, including taxes, insurance and HOA, and the DSCR your rent
        covers.
      </p>
      <div className="mt-12">
        <DscrCalculator />
      </div>
      <p className="mt-12 max-w-3xl text-xs text-muted">
        This calculator provides estimates for illustration only. Results depend on the information you enter and are
        not a loan offer, commitment to lend, or financial advice. DSCR is shown as monthly rent divided by the full
        monthly payment (principal, interest, taxes, insurance and HOA).
      </p>
    </section>
  );
}
