import type { Metadata } from "next";
import { site } from "@/content/site";
import { MortgageCalculator } from "./mortgage-calculator";

export const metadata: Metadata = {
  title: "Mortgage & DSCR Calculator",
  alternates: { canonical: "/calculator-mortgage" },
  // The link preview shows the calculator's name alone, without " · Hey Jasmine Brown". Setting openGraph here
  // replaces the site-wide one, so the photo and site name are repeated.
  openGraph: {
    title: "Mortgage & DSCR Calculator",
    siteName: site.name,
    type: "website",
    images: [{ url: "/images/Jasmine-Home-1.jpg", width: 1365, height: 2048, alt: site.owner }],
  },
  twitter: { card: "summary_large_image", title: "Mortgage & DSCR Calculator" },
  description:
    "See your monthly mortgage payment, including taxes, insurance and HOA, over 10 to 30 years. Add the rent to see the DSCR on a rental property.",
};

export default function DscrCalculatorPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl sm:text-5xl">Mortgage &amp; DSCR Calculator</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        See your monthly payment, including taxes, insurance and HOA. Buying a rental? Add the rent to see the DSCR
        it covers.
      </p>
      <div className="mt-12">
        <MortgageCalculator />
      </div>
      <p className="mt-12 max-w-3xl text-xs text-muted">
        This calculator provides estimates for illustration only. Results depend on the information you enter and are
        not a loan offer, commitment to lend, or financial advice. DSCR is shown as monthly rent divided by the
        monthly payment (principal, interest, taxes, insurance and HOA), not counting PMI, which DSCR loans don&apos;t
        carry.
      </p>
    </section>
  );
}
