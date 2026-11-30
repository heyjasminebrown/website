import type { Metadata } from "next";
import Image from "next/image";
import { socialIcons } from "@/components/social-icons";
import { contactCard as c, fullName } from "@/content/contact-card";

// Jasmine's digital business card, laid out like her Blinq card in the site's colors.
export const metadata: Metadata = {
  title: "Contact Jasmine Brown",
  description: `${fullName}, ${c.title} at ${c.company}. Save my contact info to your phone.`,
  alternates: { canonical: "/contact" },
  openGraph: { images: ["/images/Jasmine-Contact-Headshot.jpg"] },
};

const icon = "h-5 w-5";
const icons = {
  email: (
    <svg viewBox="0 0 24 24" fill="currentColor" className={icon} aria-hidden>
      <path d="M3 5h18a1 1 0 0 1 1 1v.4l-10 6.25L2 6.4V6a1 1 0 0 1 1-1zm-1 3.75V18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V8.75l-9.47 5.92a1 1 0 0 1-1.06 0z" />
    </svg>
  ),
  phone: (
    <svg viewBox="0 0 24 24" fill="currentColor" className={icon} aria-hidden>
      <path d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
    </svg>
  ),
  link: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className={icon} aria-hidden>
      <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />
    </svg>
  ),
};

// The Instagram and LinkedIn rows show each brand's own logo instead of a plum circle.
const logos = {
  instagram: (
    <span
      className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white [&_svg]:h-6 [&_svg]:w-6"
      style={{ background: "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285aeb 90%)" }}
    >
      {socialIcons.Instagram}
    </span>
  ),
  linkedin: (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#0a66c2] text-white [&_svg]:h-6 [&_svg]:w-6">
      {socialIcons.LinkedIn}
    </span>
  ),
};

const rows: { href: string; icon: React.ReactNode; logo?: boolean; text: string; caption?: string; external?: boolean }[] = [
  { href: `mailto:${c.email.address}`, icon: icons.email, text: c.email.address, caption: c.email.caption },
  // Opens a new text message to her.
  { href: `sms:${c.phone.dial}`, icon: icons.phone, text: c.phone.display, caption: c.phone.caption },
  { href: c.instagram.url, icon: logos.instagram, logo: true, text: c.instagram.text, external: true },
  { href: c.linkedin.url, icon: logos.linkedin, logo: true, text: c.linkedin.text, external: true },
  { href: c.website.url, icon: icons.link, text: c.website.text },
];

export default function ContactPage() {
  return (
    <section className="px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-md overflow-hidden rounded-[2rem] bg-white shadow-xl">
        {/* Cover photo from Jasmine's Blinq card. It's a small, wide image, so the cover stays short to keep it sharp. */}
        <div className="relative h-40 bg-accent sm:h-44">
          <Image
            src="/images/Jasmine-Contact-Cover.jpg"
            alt=""
            fill
            priority
            sizes="448px"
            className="object-cover"
          />
          <div className="absolute -bottom-12 right-5 flex h-[4.5rem] w-40 overflow-hidden rounded-lg border-2 border-white bg-white shadow-md">
            <span className="w-3 bg-cv-green" />
            <span className="flex flex-1 items-center justify-center text-sm font-semibold tracking-[0.2em] text-cv-green">
              {c.company.toUpperCase()}
            </span>
            <span className="w-3 bg-cv-green" />
          </div>
        </div>

        <div className="px-7 pb-10">
          <Image
            src="/images/Jasmine-Contact-Headshot.jpg"
            alt={fullName}
            width={480}
            height={480}
            priority
            sizes="144px"
            className="-mt-[4.5rem] relative h-36 w-36 rounded-full border-4 border-white shadow-md"
          />
          <h1 className="mt-5 text-4xl">{fullName}</h1>
          <p className="mt-3 text-xl text-muted">
            {c.title}
            <br />
            {c.company}
          </p>

          <ul className="mt-8 space-y-3">
            {rows.map((r) => (
              <li key={r.href}>
                <a
                  href={r.href}
                  {...(r.external && { target: "_blank", rel: "noreferrer" })}
                  className="group flex items-center gap-4 rounded-xl py-1"
                >
                  {r.logo ? (
                    r.icon
                  ) : (
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground [&_svg]:h-5 [&_svg]:w-5">
                      {r.icon}
                    </span>
                  )}
                  <span>
                    <span className="block font-bold group-hover:underline">{r.text}</span>
                    {r.caption && <span className="block text-sm text-muted">{r.caption}</span>}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-10 text-center">
            <a
              href="/contact/jasmine-brown.vcf"
              className="inline-block rounded-full bg-accent px-12 py-4 text-xl font-bold text-accent-foreground shadow-lg ring-4 ring-accent/15 hover:opacity-90"
            >
              Save Contact
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
