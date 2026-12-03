@AGENTS.md

## The CRM is off limits

Never edit the CRM's code (heyjasminebrown/calljasminebrown, calljasminebrown.com), even if asked to fix
something that lives there. Jasmine has her CRM's own setup make CRM changes. Reading its docs (e.g.
docs/BOOKING-API.md) to use its API from this website is fine; when a change is needed on the CRM side,
describe what to change so she can pass it along.

## Approve link previews for new pages

Whenever you make a new page, show Jasmine its link preview (what appears when the link is texted or shared:
the Open Graph image, title and description) and get her approval before it goes live. Build and start the
site, run `node scripts/link-preview.mjs http://localhost:3000/<page> <out.png>`, and send her the picture
along with the exact title and description. Set the preview with `openGraph` (and `twitter`) in the page's
metadata; use `title: { absolute: "..." }` there when the preview title should differ from the browser tab.
