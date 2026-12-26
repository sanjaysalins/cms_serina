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
- `index.html` - the live page. Sections: hero, About, Register (`#fees`: fees, pay button, QR, OTP help, flyer link), Programme (`#schedule`: Basic and Advanced tabs, Word download), Faculty (`#faculty`, text-only cards), Venue, Contact, Past Events (2025, 2024), footer. It also carries Open Graph tags and Event JSON-LD.
- `index-2025.html`, `index-2024.html` - archived old pages. Both are `noindex`. The owner chose to **leave them online**; do not offer to delete them again. The 2025 page still has the old 2025 sign-up link.
- `assets/docs/Programme-Regional-Anaesthesia-CME-2027.docx` - the client's own Word file, byte-for-byte. Do not edit it.
- `assets/docs/RA-CME-27-Feb-2027-flyer.pdf` - the 2027 flyer (A4, clickable links, copyable text). Linked from `#fees`.
- `assets/img/qr-register-2027.png` - QR for the registration link. It decodes to `https://bit.ly/4jlFg3o?r=qr`.
- Registration is **CMC's own portal** behind `https://bit.ly/4jlFg3o` (email plus one-time password; the email comes from CMCIT-NOREPLY@CMCIT.ORG). The login page names no event or year. Do not sign up on it as a test.

## Facts that must match everywhere
Date, hours (7:00 AM to 5:00 PM), last date, fees (Basic Rs.4500, Advanced Workshops (Two) Rs.5500), the two contact doctors and phones, the email, the venue, the pay link and QR.
They appear in: `index.html` (title, meta, Open Graph, JSON-LD, hero, About, Register, Contact, footer), the flyer, and the Word programme. Change one, check the rest.
Footer line "Page last updated: ..." must be updated on every edit.

## Assumptions made for the client (awaiting her answer; fix when she replies)
- Venue = Department of Anatomy, Bagayam Campus (same as 2025). Not stated in the 2027 files. The flyer's building photo is that building, so change the photo too if the venue changes.
- "Open to Postgraduates & Consultants" and "Limited Slots" (same as 2025).
- Hours 7:00 AM to 5:00 PM (first and last slots of her Word programme).
- Flyer shows fees (the 2025 flyer did not). Easy to remove.
- The Word programme of 24 Dec 2026 is the final content (it was last saved 21 Dec, before she mentioned "some changes").
- Faculty names are exactly as she typed them (including spellings and one missing surname, Dr. Vansh). Eight external faculty owe a CV and photo; cards stay text-only until they arrive.

## Rolling the site to a new year (checklist)
1. Branch. Copy the current `index.html` to `index-<oldyear>.html`, add `<meta name="robots" content="noindex, nofollow">`, keep the old pay link only there.
2. Update every fact above, plus the title, description, Open Graph, JSON-LD dates, Past Events block and footer date.
3. New QR (crop to a square with a quiet zone, about 600 px) and check it decodes to the new link. Copy the client's new Word programme unchanged.
4. Run the local checker (`brief/<year>/plan/check_<year>.cjs`, 86 checks for 2027) and make it fail on the old page as a sanity test.
5. Push only when the owner says so. After the push, poll the live URL for a new string, then check that served files are byte-identical to the originals.

## Flyer (local-only source)
`brief/2027/flyer/build_flyer.cjs` draws the flyer in the 2025 layout and writes a PDF, a PNG and a WhatsApp JPG to `brief/2027/flyer/out/`.
All words are in one block at the top. Needs `npm install @napi-rs/canvas pdfkit` and `FLYER_TOOLS` pointing at that `node_modules` folder. The PDF has a hidden text layer and four links (QR, short link, website, email).
When the flyer changes, copy the PDF to `assets/docs/RA-CME-27-Feb-2027-flyer.pdf`, push, and re-attach it to the email.

## Gotchas
- Working files are CRLF on this Windows PC. Exact-text edits can miss; use line-ending tolerant replacements, and check with `git diff --ignore-cr-at-eol`.
- Pushing to `main` needs the owner's explicit yes. Never push without it; commit with the `Co-Authored-By` line.
- The 2025 YouTube video (`waDioBAGYU8`) shows "Video unavailable", so its player is hidden in an HTML comment. Restore it once the owner makes it public. The 2024 Drive "View Files" link needs a Google login.
- bit.ly slugs are case-sensitive. Print the link exactly as `https://bit.ly/4jlFg3o`.

## Still open (not done)
- Client's answers on the venue, the flyer, and the faculty spellings; CVs and photos for the 8 external faculty.
- Old public files that nothing links to any more: the Hadzic textbook PDF (looks like a commercial book, licence not checked; ask the client before removing), `files.zip`, `assets/img/2025.zip`, `speaker-details.html`, `forms/contact.php` (template code), `hero-bg.jpg.bk*`, the old 2025 QR image.
- Quote or invoice for the client (she said she has a budget).
- Not checked by eye: layout, tabs and phone view of the live page (the owner asked that nothing opens a browser automatically).
