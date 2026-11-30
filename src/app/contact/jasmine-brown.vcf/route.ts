import { contactCard as c, fullName } from "@/content/contact-card";
import { contactPhotoJpeg } from "../contact-photo";

// The "Save Contact" file (vCard). iPhones open it straight into "Create New Contact"; Android saves it and opens
// it in Contacts. It only uses fixed details, so it's built once at deploy time.

/** vCard text values escape backslashes, commas and semicolons. */
const text = (s: string) => s.replace(/[\\,;]/g, (ch) => `\\${ch}`);

/** vCard lines are at most 75 characters; longer ones continue on lines starting with a space. */
const fold = (line: string) => line.match(/.{1,74}/g)!.join("\r\n ");

const vcard =
  [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${text(c.lastName)};${text(c.firstName)};${text(c.middleInitial)};;`,
    `FN:${text(fullName)}`,
    `ORG:${text(c.company)}`,
    `TITLE:${text(c.title)}`,
    `TEL;TYPE=CELL,VOICE:${c.phone.dial}`,
    `EMAIL;TYPE=INTERNET,WORK,PREF:${c.email.address}`,
    `URL:${c.website.url}`,
    `X-SOCIALPROFILE;TYPE=instagram:${c.instagram.url}`,
    `X-SOCIALPROFILE;TYPE=linkedin:${c.linkedin.url}`,
    `PHOTO;ENCODING=b;TYPE=JPEG:${contactPhotoJpeg}`,
    "END:VCARD",
  ]
    .map(fold)
    .join("\r\n") + "\r\n";

export function GET() {
  return new Response(vcard, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${c.firstName}-${c.lastName}.vcf"`,
    },
  });
}
