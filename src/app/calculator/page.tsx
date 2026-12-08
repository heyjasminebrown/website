import type { Metadata } from "next";
import Link from "next/link";
import { calculators, site } from "@/content/site";

const previewTitle = "Real Estate Calculators";

export const metadata: Metadata = {
  title: "Real Estate Calculators",
  alternates: { canonical: "/calculator" },
  description:
    "Free calculators for real estate investors to underwrite deals. We finance flips, new construction, DSCR, and multifamily.",
  // Setting openGraph here replaces the site-wide one, so the photo and site name are repeated.
  openGraph: {
    title: previewTitle,
    siteName: site.name,
    type: "website",
    images: [{ url: "/images/Jasmine-Home-1.jpg", width: 1365, height: 2048, alt: site.owner }],
  },
  twitter: { card: "summary_large_image", title: previewTitle },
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
              className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-accent"
            >
              <h2 className="text-2xl">{c.label}</h2>
              <p className="mt-2 flex-1 text-muted">{c.description}</p>
              <span className="mt-6 inline-block self-start rounded-full bg-accent px-5 py-2.5 text-accent-foreground transition-opacity group-hover:opacity-90">
                Open calculator
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
