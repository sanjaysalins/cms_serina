# Regional Anaesthesia CME site (CMC Vellore) - notes for Claude

Static website for the yearly Regional Anaesthesia CME, Cadaveric Workshop and Live Interactive USG Scanning at CMC Vellore.
Built on the BootstrapMade "TheEvent" template (Bootstrap 5, AOS, glightbox, swiper). **No build step**: edit the HTML and push.

- Live: https://cmcv-ra-cme-workshop.netlify.app/
- Hosting: Netlify. It deploys from GitHub `main` in about 20-30 seconds. There is no `netlify.toml`, `robots.txt` or `sitemap.xml`.
- **This repo is PUBLIC.** Never commit private data (personal emails or phone numbers of faculty, client emails, secrets).

## Private folder: `brief/`
The client's emails and files live in `brief/<year>/` on the owner's PC. It is **not** in `.gitignore`; it is hidden through `.git/info/exclude` (local to this clone).
A fresh clone must add the line `brief/` to `.git/info/exclude` before anything else. Always check `git status` before `git add`, and add files by name.
The `brief` folder also holds the planning pages, the draft email to the client, the local checker, and the flyer builder (see below). None of it is in the repo.

## Current state: 2027 edition (Saturday 27 Feb 2027, register and pay by Mon 15 Feb 2027)
- `index.html` - the live page. Sections: hero, About, Register (`#fees`: fees, register button, QR, flyer link), Programme (`#schedule`: Basic and Advanced tabs, fees and contact), Faculty (`#faculty`, photo and CV cards), Venue, Contact, Past Events (2025, 2024), footer. It also carries Open Graph tags and Event JSON-LD.
- `index-2025.html`, `index-2024.html` - archived old pages. Both are `noindex`. The owner chose to **leave them online**; do not offer to delete them again. The 2025 page still has the old 2025 sign-up link.
- No Word download any more (client, 27 Dec 2026: show the programme, fees and contacts on the page, not as a .docx).
- `assets/docs/RA-CME-27-Feb-2027-flyer.pdf` - the 2027 flyer in the 2025 layout (A4, clickable links). Linked from `#fees`.
- `assets/img/qr-register-2027.png` - the client's registration QR (resized). It decodes to `https://bit.ly/49KeRrH?r=qr`.
- Registration is a Google Apps Script form behind `https://bit.ly/49KeRrH` (registration only; the payment link is emailed to registrants). Do not submit it as a test.

## Facts that must match everywhere
Date, hours (7:00 AM to 5:00 PM), last date, fees (Basic Rs.5000, Advanced Workshops (Two) Rs.6000), the two contact doctors and phones, the email, the venue, the registration link and QR.
They appear in: `index.html` (title, meta, Open Graph, JSON-LD, hero, About, Register, Contact, footer), Programme, and the flyer. Change one, check the rest.
Footer line "Page last updated: ..." must be updated on every edit.

## Content rules
- Hours 7:00 AM to 5:00 PM (first and last slots of her Word programme).
- Faculty cards use only the one-slide CVs (no phone, email or address). Photos are in `assets/img/faculty-2027/`.
- Client decisions, open questions and anything about the client stay in `brief/2027/NOTES_PRIVATE.md`. This file is public, and Netlify serves it.

## Rolling the site to a new year (checklist)
1. Branch. Copy the current `index.html` to `index-<oldyear>.html`, add `<meta name="robots" content="noindex, nofollow">`, keep the old pay link only there.
2. Update every fact above, plus the title, description, Open Graph, JSON-LD dates, Past Events block and footer date.
3. New QR (crop to a square with a quiet zone, about 600 px) and check it decodes to the new link. Put the client's new programme on the page.
4. Run the local checker (`brief/2027/v2/check_2027_v2.cjs` for 2027) and make it fail on the old page as a sanity test.
5. Push only when the owner says so. After the push, poll the live URL for a new string, then check that served files are byte-identical to the originals.

## Flyer (local-only source)
`brief/2027/v2/flyer-first-design/build_flyer.cjs` draws the flyer in the 2025 layout and writes a PDF, a PNG and a WhatsApp JPG to the `out/` folder beside it.
All words are in one block at the top. Needs `npm install @napi-rs/canvas pdfkit` and `FLYER_TOOLS` pointing at that `node_modules` folder. The PDF has a hidden text layer and four links (QR, short link, website, email).
When the flyer changes, copy the PDF to `assets/docs/RA-CME-27-Feb-2027-flyer.pdf`, push when the owner says so, and re-attach it to the email.

## Gotchas
- Working files are CRLF on this Windows PC. Exact-text edits can miss; use line-ending tolerant replacements, and check with `git diff --ignore-cr-at-eol`.
- Pushing to `main` needs the owner's explicit yes. Never push without it; commit with the `Co-Authored-By` line.
- The 2025 YouTube video (`waDioBAGYU8`) shows "Video unavailable", so its player is hidden in an HTML comment. Restore it once the owner makes it public. The 2024 Drive "View Files" link needs a Google login.
- bit.ly slugs are case-sensitive. Print the link exactly as `https://bit.ly/49KeRrH`.

## Still open (not done)
- See `brief/2027/NOTES_PRIVATE.md`.
- Old public files that nothing links to any more: `files.zip`, `assets/img/2025.zip`, `speaker-details.html`, `forms/contact.php` (template code), `hero-bg.jpg.bk*`, the old 2025 QR image.
- Not checked by eye: layout, tabs and phone view of the live page (the owner asked that nothing opens a browser automatically).
