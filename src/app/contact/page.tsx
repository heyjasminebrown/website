import type { Metadata } from "next";
import Image from "next/image";
import { socialIcons } from "@/components/social-icons";
import { contactCard as c, fullName } from "@/content/contact-card";
import { SaveAndShare } from "./save-and-share";

// Jasmine's digital business card, laid out like her Blinq card in the site's colors.
// The link preview (when the page is texted or shared) has its own title; the browser tab keeps the one below.
const previewTitle = { absolute: "Contact Jasmine Brown • Hard Money Lender & Investor" };

export const metadata: Metadata = {
  title: "Contact Jasmine Brown",
  description: `${c.firstName} ${c.lastName}, Hard Money Lender & Investor. Save my contact info to your phone.`,
  alternates: { canonical: "/contact" },
  openGraph: { title: previewTitle, images: ["/images/Jasmine-Contact-Headshot.jpg"] },
  twitter: { card: "summary_large_image", title: previewTitle },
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

const rows: { href: string; icon: React.ReactNode; text: string; caption?: string; external?: boolean }[] = [
  { href: `mailto:${c.email.address}`, icon: icons.email, text: c.email.address, caption: c.email.caption },
  // Opens a new text message to her.
  { href: `sms:${c.phone.dial}`, icon: icons.phone, text: c.phone.display, caption: c.phone.caption },
  { href: c.instagram.url, icon: socialIcons.Instagram, text: c.instagram.text, external: true },
  { href: c.linkedin.url, icon: socialIcons.LinkedIn, text: c.linkedin.text, external: true },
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
          {/* Smaller on the narrowest phones so it doesn't overlap the photo. */}
          <div className="absolute -bottom-10 right-4 flex h-[4.5rem] w-32 overflow-hidden rounded-lg border-2 border-white bg-white shadow-md min-[380px]:-bottom-12 min-[380px]:right-5 min-[380px]:h-20 min-[380px]:w-36 sm:-bottom-14 sm:h-24 sm:w-44">
            <span className="w-4 bg-cv-green" />
            <span className="relative flex-1">
              <Image src="/images/Conventus-Logo.png" alt={c.company} fill sizes="144px" className="object-contain p-2" />
            </span>
            <span className="w-4 bg-cv-green" />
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
            className="relative -mt-14 h-28 w-28 rounded-full border-4 border-white shadow-md min-[380px]:-mt-[4.5rem] min-[380px]:h-36 min-[380px]:w-36"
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
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground [&_svg]:h-5 [&_svg]:w-5">
                    {r.icon}
                  </span>
                  <span>
                    <span className="block font-bold group-hover:underline">{r.text}</span>
                    {r.caption && <span className="block text-sm text-muted">{r.caption}</span>}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <SaveAndShare vcardHref="/contact/jasmine-brown.vcf" />
        </div>
      </div>
    </section>
  );
}
