import type { Metadata } from "next";
import { Section } from "@/components/section";
import { ContactForm } from "@/app/contact/contact-form";
import { newsletter } from "@/content/site";

export const metadata: Metadata = {
  title: `${newsletter.name} Newsletter`,
  description: newsletter.intro,
  alternates: { canonical: "/subscribe" },
};

export default function SubscribePage() {
  return (
    <Section main eyebrow={newsletter.tagline} title={`${newsletter.name} Newsletter`}>
      <p className="mb-8 max-w-xl text-lg text-muted">{newsletter.intro}</p>
      <ContactForm page="/subscribe" topic="Newsletter" signup submitLabel="Subscribe" />
    </Section>
  );
}
