'use strict';
// العربية لغتي: International Arabic Language Day, 96 s, for the student Massa Ahmed Badreddine. A Baghdadi Qaida page comes alive:
// verses, roots, the Qaida's spell-then-join method, then seven arched niches,
// each with one letter card; the cards fly together and join into «العَرَبِيَّة». render(t) depends only on t. Uses lib.js (MIT).

const DUR = 96;
// voice lines: start times (s) and measured lengths of out/vo/*.wav
const VO = [[3.0, 7.19], [11.2, 8.12], [20.6, 7.88], [29.8, 10.91], [42.0, 7.2], [50.2, 7.64], [59.2, 3.87], [65.0, 4.17], [71.0, 8.33], [81.0, 3.15]];
const VOTXT = [
  'في الثامن عشر من ديسمبر، يحتفي العالم بلغة الضاد، أجملِ ما نطق به لسان.',
  'لغةٌ شرّفها الله تعالى، فأنزل بها كتابه العزيز قرآنًا عربيًّا، هدًى ونورًا للعالمين.',
  'بها نتلو آياته ونتدبّر معانيه، فكلُّ حرفٍ نتعلّمه خطوةٌ نحو فهم كلام الله.',
  'لغةٌ واسعة البيان، دقيقة المعاني، للكلمة فيها جذرٌ وفروع، كالشجرة الطيبة: أصلها ثابتٌ وفرعها في السماء.',
  'ومن هنا نؤمن أنّ القراءةَ بابُ المعرفة، وأنّ كلَّ طفلٍ يستحقُّ أن يقرأَ بثقةٍ وطلاقة.',
  'فالقراءة رحلةٌ ممتعةٌ يعيشُها الطالبُ خطوةً بخطوة: حرفًا، فمقطعًا، فكلمة.',
  'وها هي الحروف تتقدّم، حرفًا بعد حرف…',
  'حتى تجتمع الحروف في كلمةٍ واحدة: العربية.',
  'فاللغةُ العربيةُ ليست حروفًا نقرؤُها فحسب، بل هويّةٌ نحياها، وأمانةٌ نورّثُها لأبنائِنا.',
  'العربية لغتي… فخري وهويتي.'];
// subtitles: long lines split at the comma nearest the middle; the split time follows the character count
const SUBS = (() => {
  const out = [];
  VO.forEach(([t0, d], i) => {
    const s = VOTXT[i], next = VO[i + 1] ? VO[i + 1][0] : t0 + d + 1.5, end = Math.min(next - .15, t0 + d + .9);
    let parts = [s];
    if (s.length > 52) {
      let best = -1; for (let k = 0; k < s.length; k++) if ('،:'.includes(s[k]) && (best < 0 || Math.abs(k - s.length / 2) < Math.abs(best - s.length / 2))) best = k;
      if (best > 0) parts = [s.slice(0, best + 1).trim(), s.slice(best + 1).trim()];
    }
    if (parts.length === 1) out.push([t0, end, s]);
    else { const tm = t0 + d * parts[0].length / s.length; out.push([t0, tm, parts[0]], [tm, end, parts[1]]); }
  });
  return out.map(([a, b, s]) => [+a.toFixed(2), +b.toFixed(2), s]);
})();


// palette: the Qaida page
const CREAM = '#f7f0dc', MAROON = '#7a1f3d', PURP = '#5b2a6e', LAV = '#d9cdea', RED = '#c8102e', INKC = '#3a1c24', GREEN = '#1f6b45', GOLD = '#b88a2a';
const AR = (w, px) => `${w} ${px}px ${w >= 700 ? 'AmiriB' : 'AmiriR'}`;

function makePaper() {
  const c = cnv(W, H), g = c.getContext('2d'), R = mulberry(7);
  g.fillStyle = CREAM; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${120 + R() * 60 | 0},${90 + R() * 40 | 0},${60 + R() * 30 | 0},${R() * .05})`; g.fillRect(R() * W, R() * H, 1 + R() * 2, 1 + R() * 2); }
  const v = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.0); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(110,70,40,.22)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  // Qaida double border: maroon outer, purple inner, lavender band between
  g.fillStyle = LAV; g.fillRect(28, 28, W - 56, 14); g.fillRect(28, H - 42, W - 56, 14); g.fillRect(28, 28, 14, H - 56); g.fillRect(W - 42, 28, 14, H - 56);
  g.strokeStyle = MAROON; g.lineWidth = 6; g.strokeRect(22, 22, W - 44, H - 44);
  g.strokeStyle = PURP; g.lineWidth = 3; g.strokeRect(46, 46, W - 92, H - 92);
  for (const [x, y] of [[46, 46], [W - 46, 46], [46, H - 46], [W - 46, H - 46]]) { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = MAROON; g.fillRect(-11, -11, 22, 22); g.fillStyle = LAV; g.fillRect(-5, -5, 10, 10); g.restore(); }
  return c;
}
function text(g, s, x, y, px, col, { w = 700, a = 1, wipe = 1, id = null, align = 'center' } = {}) {
  if (a <= 0 || wipe <= 0) return;
  g.save(); g.globalAlpha *= a; g.font = AR(w, px); g.direction = 'rtl'; g.textAlign = align; g.textBaseline = 'middle';
  const tw = g.measureText(s).width, x0 = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x;
  if (wipe < 1) { g.beginPath(); g.rect(x0 + tw * (1 - wipe) - 4, y - px * 1.2, tw * wipe + 8, px * 2.4); g.clip(); }
  g.fillStyle = col; g.fillText(s, x, y); g.restore();
  if (id !== null && wipe >= 1 && a > .85) TX.push({ id, text: s, x0, y0: y - px * .8, x1: x0 + tw, y1: y + px * .8 });
}
function frameBox(g, cx, cy, w, h, col = MAROON, a = 1, fill = 'rgba(255,251,240,.85)') {
  g.save(); g.globalAlpha *= a; g.fillStyle = fill; g.fillRect(cx - w / 2, cy - h / 2, w, h);
  g.strokeStyle = col; g.lineWidth = 4; g.strokeRect(cx - w / 2, cy - h / 2, w, h); g.lineWidth = 1.5; g.strokeRect(cx - w / 2 + 8, cy - h / 2 + 8, w - 16, h - 16); g.restore();
}
function ornament(g, cx, cy, w, a) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.strokeStyle = GOLD; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx - w / 2, cy); g.lineTo(cx - 26, cy); g.moveTo(cx + 26, cy); g.lineTo(cx + w / 2, cy); g.stroke();
  g.translate(cx, cy); g.rotate(Math.PI / 4); g.fillStyle = MAROON; g.fillRect(-10, -10, 20, 20); g.fillStyle = GOLD; g.fillRect(-4, -4, 8, 8); g.restore(); }
function heart(g, x, y, s, a) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); g.fillStyle = '#2e9e5b'; g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-30, -8, -14, -30, 0, -14); g.bezierCurveTo(14, -30, 30, -8, 0, 12); g.fill(); g.restore(); }

function cells(g, letters, cx, cy, cs, p) {
  const n = letters.length; letters.forEach((ch, j) => { const x = cx + ((n - 1) / 2 - j) * (cs + 10), q = popS(seg(p, j * .15, j * .15 + .6)); if (q <= 0) return;
    g.save(); g.translate(x, cy); g.scale(q, q); g.fillStyle = 'rgba(255,251,240,.92)'; g.fillRect(-cs / 2, -cs / 2, cs, cs); g.strokeStyle = MAROON; g.lineWidth = 4; g.strokeRect(-cs / 2, -cs / 2, cs, cs);
    g.strokeStyle = LAV; g.lineWidth = 3; g.strokeRect(-cs / 2 + 6, -cs / 2 + 6, cs - 12, cs - 12); g.font = AR(700, cs * .6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = RED; g.fillText(ch, 0, 4); g.restore(); });
}
function branch(g, x0, y0, x1, y1, p) { if (p <= 0) return; g.save(); g.strokeStyle = GOLD; g.lineWidth = 3; g.setLineDash([2, 8]); g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0);
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - 20; g.quadraticCurveTo(mx, my, lerp(x0, x1, p), lerp(y0, y1, p)); g.stroke(); g.restore(); }
function drawCard(g, i, x, y, s, glow, rot) {
  const w = 118 * s, h = 128 * s;
  g.save(); g.translate(x, y); g.rotate(rot);
  g.shadowColor = 'rgba(40,10,20,.35)'; g.shadowBlur = 14 * s; g.shadowOffsetY = 6 * s;
  g.fillStyle = '#fffaf0'; g.fillRect(-w / 2, -h / 2, w, h); g.shadowColor = 'transparent';
  if (glow > 0) { g.fillStyle = `rgba(244,214,130,${.55 * glow})`; g.fillRect(-w / 2, -h / 2, w, h); }
  g.strokeStyle = MAROON; g.lineWidth = 4 * s; g.strokeRect(-w / 2, -h / 2, w, h); g.strokeStyle = LAV; g.lineWidth = 3 * s; g.strokeRect(-w / 2 + 6 * s, -h / 2 + 6 * s, w - 12 * s, h - 12 * s);
  g.font = AR(700, 70 * s); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = RED; g.fillText(LET[i], 0, 6 * s);
  g.restore();
}
function subAt(t) { for (const s of SUBS) if (t >= s[0] - .15 && t < s[1] + .2) return s; return null; }
function drawSub(g, t) {
  const s = subAt(t); if (!s) return;
  const a = ss(seg(t, s[0] - .15, s[0] + .1)) * (1 - ss(seg(t, s[1], s[1] + .2)));
  g.save(); g.globalAlpha = a; g.font = AR(700, 42); g.direction = 'rtl'; const tw = g.measureText(s[2]).width, cy = 990;
  g.fillStyle = 'rgba(255,250,236,.94)'; g.beginPath(); g.roundRect(960 - tw / 2 - 40, cy - 34, tw + 80, 68, 14); g.fill(); g.strokeStyle = MAROON; g.lineWidth = 2.5; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INKC; g.fillText(s[2], 960, cy + 2); g.restore();
}


// ---------------------------------------------------------------- seven niches, seven letters of «العَرَبِيَّة» (no photographs)
const LET = ['ا', 'لْـ', 'ـعَـ', 'ـرَ', 'بِـ', 'ـيَّـ', 'ـة'];
const FW = 228, FH = 380;
const SLOT = LET.map((_, i) => ({ x: 960 + (3 - i) * 250, y: 470 }));
const ENTER = i => 58.6 + i * .75;
const T = { lift: 65.4, arrive: 66.9, join: 67.6, joined: 68.6, strip: 69.8, slogan: 81.0, endIn: 84.6, fadeOut: 95.0 };
let PAPER, WORDX = null;
const WORD = 'العَرَبِيَّة';

function archPath(cx, cy, w, h) {   // a Qaida-style arched niche
  const x0 = cx - w / 2, x1 = cx + w / 2, y1 = cy + h / 2, sp = cy - h / 2 + w * .42, top = cy - h / 2;
  return P2(q => { q.moveTo(x0, y1); q.lineTo(x0, sp); q.quadraticCurveTo(x0, top + w * .08, cx, top); q.quadraticCurveTo(x1, top + w * .08, x1, sp); q.lineTo(x1, y1); q.closePath(); });
}
function backdrop(g, path, cx, cy, w, h, t, seed) {   // inside a niche: lavender light, a slowly drifting eight-point star lattice
  g.save(); g.clip(path);
  const gr = g.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); gr.addColorStop(0, '#efe6f6'); gr.addColorStop(1, '#d9cdea'); g.fillStyle = gr; g.fillRect(cx - w, cy - h, w * 2, h * 2);
  g.strokeStyle = 'rgba(122,31,61,.12)'; g.lineWidth = 1.5; const st = 46, off = (t * 6 + seed * 13) % st;
  for (let y = cy - h / 2 - st + off; y < cy + h / 2 + st; y += st) for (let x = cx - w / 2 - st; x < cx + w / 2 + st; x += st) {
    g.beginPath(); for (let j = 0; j < 8; j++) { const an = j * Math.PI / 4, r = j % 2 ? 7 : 15; const px = x + Math.cos(an) * r, py = y + Math.sin(an) * r; j ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.stroke(); }
  g.restore();
}
function niche(g, k, cx, cy, w, h, t, a) {   // an arched Qaida niche with a drifting star lattice; returns where its card sits
  if (a <= 0) return null;
  g.save(); g.globalAlpha *= a;
  const outer = archPath(cx, cy, w + 22, h + 22), inner = archPath(cx, cy, w, h);
  g.fillStyle = '#fffaf0'; g.fill(outer); g.strokeStyle = MAROON; g.lineWidth = 4; g.stroke(outer);
  backdrop(g, inner, cx, cy, w, h, t, k);
  g.strokeStyle = PURP; g.lineWidth = 2; g.stroke(inner);
  g.restore();
  return [cx, cy + h * .08 + 6 * Math.sin(t * 1.4 + k)];
}
function rosette(g, cx, cy, r, t, a, ch = null) {   // a slowly turning eight-point star medallion, a letter at its heart
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(cx, cy);
  g.save(); g.rotate(t * .12);
  for (const [rr, col, lw] of [[r, MAROON, 4], [r * .78, GOLD, 3]]) {
    g.beginPath(); for (let j = 0; j < 16; j++) { const an = j * Math.PI / 8, q = j % 2 ? rr * .72 : rr; j ? g.lineTo(Math.cos(an) * q, Math.sin(an) * q) : g.moveTo(q, 0); } g.closePath();
    g.fillStyle = rr === r ? 'rgba(255,250,236,.92)' : 'rgba(217,205,234,.55)'; g.fill(); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }
  g.restore();
  g.beginPath(); g.arc(0, 0, r * .42, 0, TAU); g.fillStyle = '#fffaf0'; g.fill(); g.strokeStyle = PURP; g.lineWidth = 2.5; g.stroke();
  if (ch) { g.font = AR(700, r * .5); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = RED; g.fillText(ch, 0, r * .04); }
  g.restore();
}

// ---------------------------------------------------------------- scenes
function sceneTitle(g, t) {
  const a = ss(seg(t, .3, 1.2)) * (1 - ss(seg(t, 19.6, 20.4))); if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  const up = lerp(0, -60, eio(seg(t, 10.4, 11.4)));
  ornament(g, 960, 215 + up, 760, ss(seg(t, .8, 2)));
  text(g, 'اليوم العالمي للغة العربية', 960, 330 + up, 112, RED, { wipe: eio(seg(t, 1.0, 3.0)), id: 'title' });
  text(g, '١٨ ديسمبر', 960, 460 + up, 64, MAROON, { a: ss(seg(t, 2.6, 3.4)), id: 'date' });
  const va = ss(seg(t, 11.0, 12.0));
  if (va > 0) {
    frameBox(g, 960, 700, 1300, 230, GREEN, va);
    text(g, '﴿إِنَّا أَنزَلْنَاهُ قُرْآنًا عَرَبِيًّا لَّعَلَّكُمْ تَعْقِلُونَ﴾', 960, 675, 64, GREEN, { a: va, wipe: eio(seg(t, 11.4, 13.2)), id: 'v1' });
    text(g, '[يوسف: ٢]', 960, 765, 34, INKC, { w: 400, a: ss(seg(t, 13.0, 13.6)), id: 'v1r' });
  }
  g.restore();
}
function sceneTilawa(g, t) {
  const a = ss(seg(t, 20.2, 20.9)) * (1 - ss(seg(t, 28.9, 29.6))); if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  rosette(g, 1440, 470, 250, t, ss(seg(t, 20.4, 21.4)), 'ق');
  const fa = ss(seg(t, 21.2, 22.0));
  frameBox(g, 680, 470, 860, 300, GREEN, fa);
  text(g, '﴿وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا﴾', 680, 440, 74, GREEN, { a: fa, wipe: eio(seg(t, 21.6, 23.2)), id: 'v2' });
  text(g, '[المزمل: ٤]', 680, 535, 34, INKC, { w: 400, a: ss(seg(t, 23.0, 23.6)), id: 'v2r' });
  text(g, 'كلُّ حرفٍ نتعلّمه… خطوةٌ نحو فهم كلام الله', 680, 720, 46, MAROON, { a: ss(seg(t, 25.0, 25.8)), id: 'step' });
  g.restore();
}
function sceneRoots(g, t) {
  const a = ss(seg(t, 29.6, 30.3)) * (1 - ss(seg(t, 41.2, 41.9))); if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  text(g, 'الجذر', 960, 120, 38, PURP, { w: 400, a: ss(seg(t, 30.0, 30.6)), id: 'jk' });
  cells(g, ['ك', 'ت', 'ب'], 960, 230, 120, seg(t, 30.2, 31.4));
  [['كِتَاب', 1460, 32.6], ['كَاتِب', 1130, 33.2], ['مَكْتُوب', 790, 33.8], ['مَكْتَبَة', 460, 34.4]].forEach(([w, x, ti]) => {
    branch(g, 960, 295, x, 410, ss(seg(t, ti - .5, ti + .1)));
    text(g, w, x, 460, 72, INKC, { a: ss(seg(t, ti, ti + .5)), id: 'w' + w });
  });
  const va = ss(seg(t, 34.8, 35.6));
  if (va > 0) {
    frameBox(g, 960, 720, 1100, 210, GREEN, va);
    text(g, '﴿أَصْلُهَا ثَابِتٌ وَفَرْعُهَا فِي السَّمَاءِ﴾', 960, 700, 66, GREEN, { a: va, wipe: eio(seg(t, 35.2, 36.4)), id: 'v3' });
    text(g, '[إبراهيم: ٢٤]', 960, 783, 32, INKC, { w: 400, a: ss(seg(t, 36.2, 36.8)), id: 'v3r' });
  }
  g.restore();
}
function sceneReading(g, t) {
  const a = ss(seg(t, 41.6, 42.3)) * (1 - ss(seg(t, 49.4, 50.1))); if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  rosette(g, 520, 470, 250, t, ss(seg(t, 41.8, 42.8)), 'ب');
  ornament(g, 1230, 300, 700, ss(seg(t, 42.4, 43.0)));
  text(g, 'القراءةُ بابُ المعرفة', 1230, 420, 104, GREEN, { wipe: eio(seg(t, 42.8, 44.6)), id: 'r1' });
  text(g, 'وكلُّ طفلٍ يستحقُّ أن يقرأَ بثقةٍ وطلاقة', 1230, 570, 52, MAROON, { a: ss(seg(t, 45.6, 46.4)), id: 'r2' });
  ornament(g, 1230, 670, 700, ss(seg(t, 46.0, 46.6)));
  g.restore();
}
function sceneMethod(g, t) {
  const a = ss(seg(t, 49.9, 50.6)) * (1 - ss(seg(t, 58.1, 58.6))); if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  rosette(g, 1540, 470, 230, t, ss(seg(t, 50.1, 51.0)), 'ض');
  text(g, 'طريقة القاعدة البغدادية', 760, 120, 50, PURP, { a: ss(seg(t, 50.4, 51.0)), id: 'mT' });
  cells(g, ['ثَـ', 'ـبَـ', 'ـتَ'], 760, 300, 140, seg(t, 51.0, 52.6));
  const ar = ss(seg(t, 53.0, 53.6));
  if (ar > 0) { g.save(); g.globalAlpha *= ar; g.strokeStyle = GOLD; g.lineWidth = 4; g.beginPath(); g.moveTo(760, 395); g.lineTo(760, 455); g.stroke();
    g.fillStyle = GOLD; g.beginPath(); g.moveTo(744, 450); g.lineTo(776, 450); g.lineTo(760, 472); g.fill(); g.restore(); }
  text(g, 'ثَبَتَ', 760, 590, 130, RED, { a: ss(seg(t, 53.6, 54.3)), id: 'thabata' });
  const steps = [['حرف', 54.3], ['مقطع', 55.0], ['كلمة', 55.7]];
  steps.forEach(([w, ti], j) => {
    const x = 1060 - j * 300, q = ss(seg(t, ti, ti + .4)); if (q <= 0) return;
    g.save(); g.globalAlpha *= q; g.fillStyle = j === 2 ? '#f4e2aa' : 'rgba(255,251,240,.9)'; g.beginPath(); g.roundRect(x - 110, 720, 220, 90, 16); g.fill(); g.strokeStyle = MAROON; g.lineWidth = 3; g.stroke(); g.restore();
    text(g, w, x, 765, 56, MAROON, { a: q, id: 'st' + j });
    if (j) { g.save(); g.globalAlpha *= q; g.fillStyle = GOLD; g.beginPath(); g.moveTo(x + 150, 750); g.lineTo(x + 150, 780); g.lineTo(x + 128, 765); g.fill(); g.restore(); }
  });
  g.restore();
}
function wordTargets(g) {
  if (WORDX) return WORDX;
  g.save(); g.font = AR(700, 190); g.direction = 'rtl'; const w = g.measureText(WORD).width; g.restore();
  // share the word's width by the letters' rough visual widths, right to left
  const wt = [.7, .9, 1.2, .9, .9, 1.1, 1.0], tot = wt.reduce((x, y) => x + y, 0), out = []; let acc = 0;
  for (const v of wt) { out.push(960 + w / 2 - w * (acc + v / 2) / tot); acc += v; }
  return (WORDX = out);
}
function sceneLetters(g, t) {
  if (t < 58.3 || t > T.endIn + 1) return;
  const dimP = ss(seg(t, T.lift - .4, T.lift + .8)), toStrip = eio(seg(t, T.strip, T.strip + 1.6)), outA = 1 - ss(seg(t, T.endIn - .2, T.endIn + .6));
  const WX = wordTargets(g), anchors = [];
  for (let i = 0; i < 7; i++) {
    const te = ENTER(i), p = eo(seg(t, te, te + .9)); if (p <= 0) { anchors.push(null); continue; }
    const S = SLOT[i], sx = 960 + (3 - i) * 160, sy = 780;
    const cx = lerp(S.x, sx, toStrip), cy = lerp(S.y + (1 - p) * 50, sy, toStrip), sc = lerp(1, .56, toStrip);
    anchors.push(niche(g, i, cx, cy, FW * sc, FH * sc, t, p * lerp(1, .35, dimP) * (1 - toStrip) * outA));
  }
  const joinA = ss(seg(t, T.join, T.joined));
  for (let i = 0; i < 7; i++) {
    const te = ENTER(i) + .5, p = popS(seg(t, te, te + 1.0)); if (p <= 0 || !anchors[i]) continue;
    const [hx, hy0] = anchors[i], hy = hy0 + (1 - Math.min(1, p)) * 50;
    const pulse = ss(seg(t, 63.8 + i * .2, 64.0 + i * .2)) * (1 - ss(seg(t, 64.2 + i * .2, 64.8 + i * .2)));
    const fl = eio(seg(t, T.lift + i * .06, T.arrive + i * .06)), cl = eio(seg(t, T.arrive + .3, T.joined));
    const sx = 960 + 3 * 165 - i * 165;
    const x = lerp(lerp(hx, sx, fl), WX[i], cl), y = lerp(hy, 440, fl) - Math.sin(fl * Math.PI) * 110;
    const s = .82 * lerp(1, 1.3, fl) * lerp(1, .6, cl) * Math.min(1, p) * (1 + .12 * pulse);
    g.save(); g.globalAlpha = (1 - joinA) * outA; drawCard(g, i, x, y, s, pulse, (1 - fl) * .05 * Math.sin(t * 1.3 + i * 1.7)); g.restore();
  }
  if (joinA > 0) {
    const a = joinA * outA;
    text(g, WORD, 960, 440, 190, RED, { a, id: 'word' });
    g.save(); g.globalAlpha = a; g.strokeStyle = GOLD; g.lineWidth = 3; const uw = 760 * ss(seg(t, T.joined, T.joined + 1)); g.beginPath(); g.moveTo(960 - uw / 2, 585); g.lineTo(960 + uw / 2, 585); g.stroke(); g.restore();
    text(g, 'لغتي… هويتي', 960, 178, 56, MAROON, { a: a * ss(seg(t, 71.2, 72.0)), id: 'sub2' });
  }
}
function header(g, t) {
  const a = ss(seg(t, 58.2, 59.0)) * (1 - ss(seg(t, 65.2, 65.8))); if (a <= 0) return;
  text(g, 'اليوم العالمي للغة العربية · ١٨ ديسمبر', 960, 120, 40, MAROON, { a, id: 'head' });
}
function sceneEnd(g, t) {
  const a = ss(seg(t, T.slogan, T.slogan + .8)) * (1 - ss(seg(t, T.fadeOut, DUR - .05))); if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  const sl = ss(seg(t, T.endIn, T.endIn + 1.2));   // the slogan rises to make room for the dedication
  const SL = 'العربيةُ لغتي… فخري وهويتي', sy = lerp(470, 140, sl), sp = lerp(96, 56, sl);
  text(g, SL, 990, sy, sp, GREEN, { wipe: eio(seg(t, T.slogan, T.slogan + 1.6)), id: 'slogan' });
  g.save(); g.font = AR(700, sp); const sw = g.measureText(SL).width; g.restore();
  heart(g, 990 - sw / 2 - 50, sy + 2, lerp(1.9, 1.2, sl), ss(seg(t, T.slogan + 1.4, T.slogan + 2.0)));
  const e = T.endIn, A = (x, y) => ss(seg(t, e + x, e + y));
  ornament(g, 960, 212, 820, A(.6, 1.2));
  text(g, 'تنفيذ الطالبة', 960, 280, 50, PURP, { a: A(.8, 1.5), id: 'cr0' });
  text(g, 'ماسة أحمد بدرالدين', 960, 375, 104, MAROON, { wipe: eio(seg(t, e + 1.1, e + 2.6)), id: 'credit' });
  text(g, 'تحت إشراف المعلمتين', 960, 478, 46, PURP, { a: A(2.4, 3.0), id: 'sup0' });
  text(g, 'أ/ خلود الشايب   ·   أ/ عامرة الحربي', 960, 548, 62, MAROON, { a: A(2.7, 3.4), id: 'sup1' });
  text(g, 'وإشراف مديرة المدرسة', 960, 640, 46, PURP, { a: A(3.4, 4.0), id: 'sup2' });
  text(g, 'رفعة الزهراني', 960, 708, 64, MAROON, { a: A(3.7, 4.4), id: 'sup3' });
  ornament(g, 960, 778, 820, A(4.2, 4.8));
  text(g, 'الطفولة المبكرة بابتدائية 155', 960, 845, 54, GREEN, { a: A(4.4, 5.1), id: 'school' });
  text(g, 'اليوم العالمي للغة العربية · ١٨ ديسمبر', 960, 920, 36, INKC, { a: A(4.9, 5.6), id: 'day' });
  g.restore();
}

// ---------------------------------------------------------------- render
function render(t) {
  t = clamp(t, 0, DUR - 1e-4); TX = [];
  const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.drawImage(PAPER, 0, 0);
  sceneTitle(g, t); sceneTilawa(g, t); sceneRoots(g, t); sceneReading(g, t); sceneMethod(g, t); header(g, t); sceneLetters(g, t); sceneEnd(g, t);
  drawSub(g, t);
  const f = Math.max(1 - ss(seg(t, 0, .6)), ss(seg(t, DUR - .5, DUR)));
  if (f > 0) { g.fillStyle = `rgba(20,8,14,${f})`; g.fillRect(0, 0, W, H); }
}
function buildEvents() {
  const ev = [], E = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, ...o });
  E(1.0, 'write'); E(11.4, 'bell'); E(11.4, 'write'); E(20.3, 'pop'); E(21.6, 'write');
  E(30.2, 'pop'); [32.6, 33.2, 33.8, 34.4].forEach(t => E(t, 'pop')); E(34.8, 'bell'); E(35.2, 'write');
  E(41.7, 'pop'); E(42.8, 'write'); E(50.0, 'pop'); E(51.0, 'pop'); E(51.5, 'pop'); E(52.0, 'pop'); E(53.6, 'write');
  [54.3, 55.0, 55.7].forEach((t, i) => E(t, 'tick', { i }));
  for (let i = 0; i < 7; i++) { E(ENTER(i), 'photo', { i }); E(ENTER(i) + .5, 'card', { i }); }
  E(T.lift, 'whoosh'); E(T.join, 'bell'); E(T.strip, 'pop'); E(T.slogan, 'write'); E(T.endIn + 1.2, 'write'); E(T.endIn + 3.0, 'bell');
  VO.forEach(([t0], i) => E(t0, 'vo', { i }));
  return ev.sort((a, b) => a.t - b.t);
}
(async () => {
  await Promise.all(['700 100px AmiriB', '400 40px AmiriR'].map(f => document.fonts.load(f, 'اليوم العالمي')));
  PAPER = makePaper();
  window.DUR = DUR; window.render = render; window.EV = buildEvents(); window.SUBS = SUBS;
  window.TEXTS = t => { render(t); return TX.map(o => ({ ...o })); };
  render(Q.get('t') ? +Q.get('t') : 62); window.READY = true;
})();
