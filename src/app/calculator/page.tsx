import type { Metadata } from "next";
import Link from "next/link";
import { calculators, site } from "@/content/site";

const previewTitle = "Real Estate Calculators";

export const metadata: Metadata = {
  title: "Real Estate Calculators",
  alternates: { canonical: "/calculator" },
  description:
    "Free calculators for real estate investors to underwrite deals. We finance flips, new construction, DSCR, and multifamily.",
  // The preview picture is drawn by opengraph-image.tsx in this folder (a calculator, not the site-wide photo).
  // Setting openGraph here replaces the site-wide one, so the site name is repeated.
  openGraph: { title: previewTitle, siteName: site.name, type: "website" },
  twitter: { card: "summary_large_image", title: previewTitle },
};

// Line icons for each calculator's card, drawn on a 24×24 grid.
const icons: Record<string, React.ReactNode> = {
  // A house with a rising arrow: profit on a flip.
  "/calculator-flip": (
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9v12h14V9" />
      <path d="m8.5 17 3-3 2 2 3-3.5" />
      <path d="M14.5 12.5h2v2" />
    </>
  ),
  // A calendar with a percent sign: a monthly interest payment.
  "/calculator-interest-only": (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
      <path d="m9.5 18.5 5-6" />
      <circle cx="9.75" cy="13.25" r="0.9" />
      <circle cx="14.25" cy="17.75" r="0.9" />
    </>
  ),
  // A house key: a home or rental purchase.
  "/calculator-mortgage": (
    <>
      <circle cx="8" cy="15.5" r="4.5" />
      <circle cx="8" cy="15.5" r="1.25" />
      <path d="m11.2 12.3 8.8-8.8" />
      <path d="m16.5 7 2.5 2.5M14 9.5l2 2" />
    </>
  ),
};

export default function CalculatorsPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl sm:text-5xl">Real Estate Calculators</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Run the numbers on your next deal. Pick a calculator to get started.
      </p>
      <ul className="mt-12 grid gap-6 md:grid-cols-3">
        {calculators.map((c) => (
          <li key={c.href}>
            <Link
              href={c.href}
              className="group flex h-full flex-col items-center rounded-2xl border border-border bg-surface p-8 text-center transition-colors hover:border-accent"
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="mb-5 h-20 w-20 text-accent transition-transform group-hover:-translate-y-0.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {icons[c.href]}
              </svg>
              <h2 className="text-2xl">{c.label}</h2>
              <p className="mt-2 flex-1 text-muted">{c.description}</p>
              <span className="mt-6 inline-block rounded-full bg-accent px-5 py-2.5 text-accent-foreground transition-opacity group-hover:opacity-90">
                Open calculator
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
