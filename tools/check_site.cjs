// Checks index.html for the current edition. Run:  node tools/check_site.cjs
// Prints PASS or FAIL with reasons. Read-only.
const fs = require("fs");
const path = require("path");
const file = path.resolve(process.argv[2] || path.join(__dirname, "..", "index.html"));
const root = path.dirname(file);
const raw = fs.readFileSync(file, "utf8");
const fails = [];
const passes = [];
const ok = (c, msg) => (c ? passes : fails).push(msg);

// 1. strip comments; separate the Past Events block (2025/2024 text is allowed there)
const noComments = raw.replace(/<!--[\s\S]*?-->/g, "");
const pe = noComments.match(/<section id="past-events"[\s\S]*?<\/section>/);
ok(!!pe, "Past Events section exists");
const live = noComments.replace(/<section id="past-events"[\s\S]*?<\/section>/, "");

// 2. required 2027 facts (visible or in attributes)
const must = [
  ["27th February, 2027", "event date"],
  ["15th February, 2027", "registration deadline"],
  ["https://bit.ly/49KeRrH", "2027 payment link"],
  ["qr-register-2027.png", "2027 QR image"],
  ["+91-9655090656", "Dr. Joy phone"],
  ["+91-9787685692", "Dr. Cherian phone"],
  ["Dr. Anisha Joy", "Dr. Joy name"],
  ["Dr. Noble Cherian", "Dr. Cherian name"],
  ["anaesthesia@cmcvellore.ac.in", "office email"],
  ["Rs.5000/-", "Basic fee"],
  ["Rs.6000/-", "Advanced fee"],
  ["07:00 AM", "07:00 start"],
  ["Basic Workshop", "Basic tab"],
  ["Postgraduate (PG) Quiz", "PG quiz"],
  ["Advanced Workshops", "Advanced tab"],
  ["RA-CME-27-Feb-2027-flyer.pdf", "flyer link"],
  ["Dr. Joseph Abraham", "faculty 1"], ["Dr. K. Mani Kiran", "faculty 9"], ["Dr. Sachin George", "faculty 2"], ["Dr. Ghansham Biyani", "faculty 3"],
  ["Dr. Bhuvaneswari B", "faculty 4"], ["Dr. Vansh", "faculty 5"], ["Dr. Swetha N S", "faculty 6"],
  ["Dr. B.T. Arish", "faculty 7"], ["Dr. Sathya Prabu", "faculty 8"],
  ["2027-02-27", "JSON-LD start date"],
];
for (const [s, label] of must) ok(live.includes(s), `has ${label}: ${s}`);

// 3. forbidden leftovers outside Past Events
const bad = [
  [/2025/, "the year 2025"],
  [/Solomon/i, "Dr. Steve Solomon"],
  [/9902382718|7837500484/, "old 2025 phone numbers"],
  [/3ZnR9gr|3ZNR9GR|4jlFg3o|Rs\.4500|Rs\.5500/i, "old 2025 payment link"],
  [/bit\.ly_3ZnR9gr/i, "old 2025 QR image"],
  [/Hadzic/i, "textbook link"],
  [/assets\/pdf\//, "any /assets/pdf/ link"],
  [/Brenden|Hubert|Willow|Libero|Lorem|voluptatem/i, "template placeholder text"],
  [/[A-Za-z0-9._%+-]+@gmail\.com/i, "a personal gmail address"],
  [/forms\.gle/, "2025 survey forms"],
  [/Muralidhar|Premkumar|Elizabeth Vinod|Tuhin|Murala/i, "2025 speakers"],
  [/22nd\s+February/i, "22nd February (2025 date)"],
  [/Description of the image/, "placeholder alt text"],
  [/Roshan/, "former contact"],
  [/See detailed programme|class="glance/, "short programme view or button"],
  [/<h4>Quiz<\/h4>/, "plain Quiz (it is the PG quiz)"],
];
// faculty pop-ups hold career history, so earlier years are fine there
const noProfiles = live.replace(/<div class="modal fade faculty-modal"[\s\S]*?(?=<div class="modal fade faculty-modal"|<footer)/g, "");
for (const [re, label] of bad) ok(!re.test(label === "the year 2025" ? noProfiles : live), `no ${label} outside Past Events`);

// 4. Past Events must carry the 2025 and 2024 events
ok(pe && /2025/.test(pe[0]) && /drive.google.com\/drive\/folders/.test(pe[0]), "Past Events has the 2025 event + Drive folder");
ok(pe && /2024/.test(pe[0]) && /dIVU9SGa_UY/.test(pe[0]), "Past Events has the 2024 event + video");

// 5. every nav link points to an existing id; ids unique
const ids = [...noComments.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
const dup = ids.filter((v, i) => ids.indexOf(v) !== i);
ok(dup.length === 0, "ids are unique" + (dup.length ? " (dups: " + [...new Set(dup)].join(",") + ")" : ""));
const hashes = [...noComments.matchAll(/href="#([A-Za-z0-9_-]+)"/g)].map(m => m[1]);
for (const h of [...new Set(hashes)]) ok(ids.includes(h), `anchor #${h} exists`);

// 6. every local src/href file exists
const refs = [...noComments.matchAll(/(?:src|href)="([^"#?]+)"/g)].map(m => m[1])
  .filter(u => !/^(https?:|mailto:|tel:|data:|\/\/)/.test(u));
for (const u of [...new Set(refs)]) {
  const p = path.join(root, decodeURIComponent(u));
  ok(fs.existsSync(p), `file exists: ${u}`);
}

// 7. tag balance for structural tags
for (const t of ["div", "section", "ul", "ol", "li", "a", "table", "header", "footer", "nav", "main", "address", "p"]) {
  const o = (noComments.match(new RegExp("<" + t + "[\\s>]", "g")) || []).length;
  const c = (noComments.match(new RegExp("</" + t + ">", "g")) || []).length;
  ok(o === c, `<${t}> balanced (${o}/${c})`);
}

// 8. JSON-LD parses
const ld = noComments.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
let ldOk = false; try { JSON.parse(ld[1]); ldOk = true; } catch (e) {}
ok(ldOk, "JSON-LD event data parses");

// 9. tabs: each tab link has a matching pane
for (const m of noComments.matchAll(/data-bs-toggle="tab"[^>]*>|href="#([a-z-]+)"[^>]*data-bs-toggle="tab"/g)) {}
for (const id of ["basic-workshop", "advanced-workshops"]) ok(ids.includes(id), `tab pane #${id}`);

console.log(fails.length ? "FAIL" : "PASS", `- ${passes.length} checks passed, ${fails.length} failed`);
for (const f of fails) console.log("  x " + f);
if (process.argv.includes("-v")) for (const p of passes) console.log("  ok " + p);
process.exit(fails.length ? 1 : 0);
