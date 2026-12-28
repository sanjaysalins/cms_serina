// Builds the flyer (PDF + PNG + WhatsApp JPG).
// Once:  cd tools && npm install
// Run:   node tools/flyer/build_flyer.cjs brief/<year>/v<N>/to_send
// Needs the Montserrat fonts in C:/Windows/Fonts.
const fs = require('fs'), path = require('path'), { createRequire } = require('module');
const TOOLS = process.env.FLYER_TOOLS || path.join(__dirname, '..');
const req = createRequire(path.join(TOOLS, 'x.js'));
const { createCanvas, loadImage, GlobalFonts } = req('@napi-rs/canvas');
const PDFDocument = req('pdfkit');

const HERE = __dirname, A = path.join(HERE, 'assets'), OUT = path.resolve(process.argv[2] || path.join(HERE, 'out'));
fs.mkdirSync(OUT, { recursive: true });

// ---------- all the words on the flyer (edit here) ----------
const T = {
  title: ['REGIONAL ANAESTHESIA CME 2027', 'CADAVERIC WORKSHOP', 'LIVE INTERACTIVE USG SCANNING'],
  register1: 'REGISTER NOW', register2: 'TO SECURE YOUR SPOT',
  scan: 'Scan the QR code or tap the link',
  link: 'https://bit.ly/49KeRrH',
  heading: 'IMPORTANT DETAILS',
  date: ['Saturday, 27th February 2027'],
  time: ['7:00 AM - 5:00 PM'],
  venue: ['Department of Anatomy,', 'Christian Medical College,', 'Bagayam Campus,', 'Vellore - 632002, Tamil Nadu,', 'India.'],
  contact: ['Dr. Edward L Roshan: +91-9488242402', 'Dr. Noble Cherian: +91-9787685692', 'Mon-Fri, 8 AM - 4 PM', 'Email: anaesthesia@cmcvellore.ac.in'],
  fees: [['BASIC WORKSHOP', 'Rs. 5000/-'], ['ADVANCED WORKSHOPS (TWO)', 'Rs. 6000/-']],
  red1: 'Limited Slots - Open to Postgraduates & Consultants',
  red2: 'Last Date For Registration And Payment: 15th February, 2027.',
  org: ['Unit-II Regional Anaesthesia,', 'Department of Anaesthesia,', 'Christian Medical College,', 'Vellore, TN, INDIA.'],
  site: 'https://cmcv-ra-cme-workshop.netlify.app/',
};
const URL_PAY = 'https://bit.ly/49KeRrH', URL_SITE = 'https://cmcv-ra-cme-workshop.netlify.app/', MAIL = 'mailto:anaesthesia@cmcvellore.ac.in';

// ---------- look ----------
const W = 924, H = 1307, S = 2480 / W;               // A4 portrait at ~300 dpi
const BLUE = '#2d5fc4', PURPLE = '#7a4fd1', LILAC = '#c47be6', NAVY = '#0c4bb4', RED = '#ea2d2d', INK = '#1d1d2b';
const FD = 'C:/Windows/Fonts/';
for (const [f, n] of [['Montserrat-ExtraBold', 'MXB'], ['Montserrat-Bold', 'MB'], ['Montserrat-SemiBold', 'MSB'], ['Montserrat-Medium', 'MM'], ['Montserrat-Regular', 'MR']])
  GlobalFonts.registerFromPath(FD + f + '.ttf', n);

const cv = createCanvas(Math.round(W * S), Math.round(H * S)), ctx = cv.getContext('2d');
ctx.scale(S, S);

function grad(x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rr(x, y, w, h, r) { // rounded rect path, r can be a number or [tl,tr,br,bl]
  const [a, b, c, d] = Array.isArray(r) ? r : [r, r, r, r];
  ctx.beginPath(); ctx.moveTo(x + a, y); ctx.lineTo(x + w - b, y); ctx.arcTo(x + w, y, x + w, y + b, b);
  ctx.lineTo(x + w, y + h - c); ctx.arcTo(x + w, y + h, x + w - c, y + h, c); ctx.lineTo(x + d, y + h); ctx.arcTo(x, y + h, x, y + h - d, d);
  ctx.lineTo(x, y + a); ctx.arcTo(x, y, x + a, y, a); ctx.closePath();
}
// draw text; if maxW given, shrink the size until it fits. returns {w,size}
const REC = [];   // every text drawn, so the PDF can get an invisible text layer (copy / search / screen reader)
function txt(s, x, y, { f = 'MR', size = 16, color = INK, align = 'left', maxW = 0, underline = false } = {}) {
  let sz = size; ctx.font = `${sz}px ${f}`;
  if (maxW) while (ctx.measureText(s).width > maxW && sz > 8) { sz -= 0.5; ctx.font = `${sz}px ${f}`; }
  const w = ctx.measureText(s).width; REC.push({ s, x, y, size: sz, align, w, f }); ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y);
  if (underline) { const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; ctx.fillRect(x0, y + 4, w, Math.max(2, sz / 14)); }
  return { w, size: sz };
}
function fitAll(lines, f, size, maxW) { let sz = size; ctx.font = `${sz}px ${f}`; while (lines.some(l => ctx.measureText(l).width > maxW) && sz > 8) { sz -= 0.5; ctx.font = `${sz}px ${f}`; } return sz; }

(async () => {
  const logo = await loadImage(path.join(A, 'cmc-emblem.png'));
  const photo = await loadImage(path.join(A, 'anatomy-building.png'));
  const qr = await loadImage(path.join(HERE, '..', '..', 'assets', 'img', 'qr-register-2027.png'));

  // background
  ctx.fillStyle = grad(0, 0, 0, H, [[0, '#ffffff'], [1, '#eef0f8']]); ctx.fillRect(0, 0, W, H);

  // header: logo + title
  const lh = 128, lw = lh * logo.width / logo.height; ctx.drawImage(logo, 70, 14, lw, lh);
  const tsz = fitAll(T.title, 'MXB', 31, 612);
  T.title.forEach((l, i) => txt(l, 292, 52 + i * 41, { f: 'MXB', size: tsz, color: NAVY }));

  // purple panel (left)
  ctx.fillStyle = grad(0, 150, 545, 575, [[0, BLUE], [0.6, PURPLE], [1, LILAC]]); rr(0, 150, 545, 425, [0, 90, 0, 0]); ctx.fill();
  txt(T.register1, 190, 208, { f: 'MXB', size: 34, color: '#fff', align: 'center', maxW: 330 });
  txt(T.register2, 190, 250, { f: 'MXB', size: 34, color: '#fff', align: 'center', maxW: 330 });
  ctx.fillStyle = '#fff'; rr(82, 268, 216, 216, 10); ctx.fill(); ctx.drawImage(qr, 88, 274, 204, 204);
  txt(T.scan, 190, 512, { f: 'MM', size: 17, color: '#fff', align: 'center', maxW: 360 });
  txt(T.link, 190, 552, { f: 'MB', size: 28, color: '#fff', align: 'center', maxW: 380, underline: true });

  // building photo in a circle (right)
  const cx = 655, cy = 392, cr = 240;
  ctx.save(); ctx.shadowColor = 'rgba(30,20,80,.35)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 6; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, cr + 6, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 7); ctx.clip();
  const ph = cr * 2 + 8, pw = ph * photo.width / photo.height; ctx.drawImage(photo, cx - pw / 2, cy - ph / 2, pw, ph); ctx.restore();

  // IMPORTANT DETAILS
  txt(T.heading, 62, 662, { f: 'MXB', size: 40, color: NAVY });

  const iconDisc = (x, y, r) => { ctx.fillStyle = grad(x - r, y - r, x + r, y + r, [[0, BLUE], [1, LILAC]]); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
  const white = (lw = 3.4) => { ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  const icons = {
    date(x, y) { white(); rr(x - 17, y - 14, 34, 32, 5); ctx.stroke(); ctx.fillRect(x - 17, y - 14, 34, 10);
      ctx.beginPath(); ctx.moveTo(x - 8, y - 20); ctx.lineTo(x - 8, y - 9); ctx.moveTo(x + 8, y - 20); ctx.lineTo(x + 8, y - 9); ctx.stroke();
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) ctx.fillRect(x - 11 + c * 9, y + 1 + r * 9, 5, 5); },
    time(x, y) { white(); ctx.beginPath(); ctx.arc(x, y, 19, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y - 11); ctx.lineTo(x, y); ctx.lineTo(x + 9, y + 6); ctx.stroke(); },
    venue(x, y) { white(); ctx.beginPath(); ctx.moveTo(x, y + 22); ctx.bezierCurveTo(x - 22, y - 2, x - 18, y - 22, x, y - 22); ctx.bezierCurveTo(x + 18, y - 22, x + 22, y - 2, x, y + 22); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y - 7, 6.5, 0, 7); ctx.fill(); },
    contact(x, y) { white(); rr(x - 11, y - 20, 22, 40, 5); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y + 13, 2.4, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 4, y - 13); ctx.lineTo(x + 4, y - 13); ctx.stroke(); },
  };
  const tile = (key, label, lines, ix, iy, tx, maxW, ty, lh = 21) => {
    iconDisc(ix, iy, 44); icons[key](ix, iy);
    txt(label, tx, ty, { f: 'MXB', size: 20, color: NAVY });
    const sz = fitAll(lines, 'MM', 16, maxW);
    lines.forEach((l, i) => txt(l, tx, ty + 27 + i * lh, { f: 'MM', size: sz, color: INK }));
  };
  tile('date', 'DATE', T.date, 58, 726, 122, 300, 716);
  tile('time', 'TIME', T.time, 490, 726, 554, 330, 716);
  tile('venue', 'VENUE', T.venue, 58, 846, 122, 300, 818);
  tile('contact', 'CONTACT US', T.contact, 490, 846, 554, 335, 818);

  // fees
  T.fees.forEach(([label, price], i) => {
    const x = i ? 474 : 40, w = 410, y = 940, h = 60;
    ctx.fillStyle = '#ecebfb'; rr(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = grad(x, y, x + w, y, [[0, BLUE], [1, LILAC]]); ctx.lineWidth = 2.5; rr(x, y, w, h, 14); ctx.stroke();
    txt(label, x + w / 2, y + 24, { f: 'MSB', size: 15, color: NAVY, align: 'center', maxW: w - 24 });
    txt(price, x + w / 2, y + 51, { f: 'MXB', size: 26, color: PURPLE, align: 'center' });
  });

  txt('Applied for CME points and TNMC credit hours  |  Payment link will be emailed after registration', W / 2, 1022, { f: 'MSB', size: 17, color: NAVY, align: 'center', maxW: 870 });

  // red lines
  txt(T.red1, W / 2, 1054, { f: 'MXB', size: 27, color: RED, align: 'center', maxW: 880 });
  txt(T.red2, W / 2, 1088, { f: 'MXB', size: 27, color: RED, align: 'center', maxW: 880 });

  // organised by bar
  ctx.fillStyle = grad(0, 0, W, 0, [[0, BLUE], [0.6, PURPLE], [1, '#a35fd8']]); ctx.fillRect(0, 1102, W, 126);   // right end a little deeper so the white text stays readable
  txt('ORGANIZED BY', 46, 1176, { f: 'MXB', size: 36, color: '#fff', maxW: 350 });
  const osz = fitAll(T.org, 'MM', 24, 470);
  T.org.forEach((l, i) => txt(l, 424, 1134 + i * 28, { f: 'MM', size: osz, color: '#fff' }));

  // website footer
  iconDisc(76, 1268, 30); white(2.6); ctx.beginPath(); ctx.arc(76, 1268, 15, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.ellipse(76, 1268, 6.5, 15, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(61, 1268); ctx.lineTo(91, 1268); ctx.moveTo(63, 1260); ctx.lineTo(89, 1260); ctx.moveTo(63, 1276); ctx.lineTo(89, 1276); ctx.stroke();
  txt(T.site, 124, 1278, { f: 'MB', size: 27, color: NAVY, maxW: 770, underline: true });

  // ---------- write files ----------
  const base = 'RA-CME-27-Feb-2027-flyer';
  fs.writeFileSync(path.join(OUT, base + '.png'), await cv.encode('png'));
  const jpgBig = await cv.encode('jpeg', 92);
  // smaller JPG for WhatsApp / email (1240 px wide)
  const sm = createCanvas(1240, Math.round(1240 * H / W)), sctx = sm.getContext('2d'); sctx.drawImage(cv, 0, 0, sm.width, sm.height);
  fs.writeFileSync(path.join(OUT, base + '-whatsapp.jpg'), await sm.encode('jpeg', 90));

  const doc = new PDFDocument({ size: 'A4', margin: 0, info: { Title: 'Regional Anaesthesia CME, Cadaveric Workshop & Live Interactive USG Scanning - 27 February 2027', Subject: 'Flyer for the 27 February 2027 edition' } });
  doc.pipe(fs.createWriteStream(path.join(OUT, base + '.pdf')));
  const PW = doc.page.width, PH = doc.page.height, k = PW / W;
  doc.image(jpgBig, 0, 0, { width: PW, height: PH });
  // invisible text layer: same words, same places, so the PDF can be searched, copied and read aloud
  for (const r of REC) {
    const bold = r.f === 'MXB' || r.f === 'MB' || r.f === 'MSB', fn = bold ? 'Helvetica-Bold' : 'Helvetica';
    doc.font(fn).fontSize(r.size * k); const natural = doc.widthOfString(r.s) || 1; const fs2 = r.size * k * (r.w * k) / natural;
    const x0 = (r.align === 'center' ? r.x - r.w / 2 : r.align === 'right' ? r.x - r.w : r.x) * k;
    doc.save(); doc.fillOpacity(0).font(fn).fontSize(fs2).text(r.s, x0, r.y * k - fs2 * 0.78, { lineBreak: false }); doc.restore();
  }
  doc.link(82 * k, 268 * k, 216 * k, 216 * k, URL_PAY);          // QR
  doc.link(30 * k, 526 * k, 330 * k, 36 * k, URL_PAY);           // short link
  doc.link(124 * k, 1250 * k, 770 * k, 36 * k, URL_SITE);        // website
  doc.link(554 * k, 888 * k, 335 * k, 24 * k, MAIL);             // email
  doc.end();
  console.log('done ->', OUT);
})();
