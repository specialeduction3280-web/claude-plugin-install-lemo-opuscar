'use strict';
// لغتي هويتي: International Arabic Language Day, 112 s. A Baghdadi Qaida page comes alive: verses, the alphabet in Qaida cells,
// roots, then nine students each holding one letter card; the cards fly together and join into «لُغَتِي هُوِيَّتِي».
// render(t) depends only on t. Uses lib.js (MIT) for math helpers.

const DUR = 112;
// voice lines: start times (s); lengths come from out/vo (measured), kept here so the page is self-contained
const VO = [[3.0, 5.81], [10.0, 8.73], [20.5, 10.23], [32.5, 10.59], [46.0, 7.2], [54.2, 11.19], [67.0, 7.09], [76.0, 5.1], [84.5, 8.33], [95.0, 3.71]];
const VOTXT = [
  'في الثامن عشر من ديسمبر، نحتفي بلغةٍ اختارها الله وعاءً لكلامه.',
  'نزل بها القرآن الكريم بلسانٍ عربيٍّ مبين، فحفظها كما حفظه، فبقيت حيّةً أربعة عشر قرنًا.',
  'هي لغة الضاد: ثمانيةٌ وعشرون حرفًا تتّسع لكل معنى، تُطرب الأذن بإيقاعها، وتزيّن الصفحة بجمال خطّها.',
  'من «كَتَبَ» وُلد الكتاب والكاتب والمكتبة، ومن «قَرَأَ» جاء القرآن، وأوّل ما نزل منه: «اقرأ».',
  'ومن هنا نؤمن أنّ القراءةَ بابُ المعرفة، وأنّ كلَّ طفلٍ يستحقُّ أن يقرأَ بثقةٍ وطلاقة.',
  'ولأنّ اللغة العربية مفتاح قراءة القرآن الكريم، جعلنا لها يومًا عالميًّا نفتخر به، ونتمسّك بهويتنا العربية أمام كل اللغات.',
  'في فصلنا يحمل كلُّ طالبٍ حرفًا… حرفًا، فمقطعًا، فكلمة.',
  'وحين تجتمع الحروف، تولد الكلمة: لغتي هويتي.',
  'فاللغةُ العربيةُ ليست حروفًا نقرؤُها فحسب، بل هويّةٌ نحياها، وأمانةٌ نورّثُها لأبنائِنا.',
  'لغتُنا هويتُنا… فلنقرأْ بها بطلاقة.'];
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

// ---------------------------------------------------------------- the nine students and their letters
const LET = ['لُـ', 'ـغَـ', 'ـتِـ', 'ـي', 'هُـ', 'ـوِ', 'يَّـ', 'ـتِـ', 'ـي'];
const IMG = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
const CW = 230, CH = 307;
const SLOT = LET.map((_, i) => { const r = i < 4 ? 0 : 1, j = r ? i - 4 : i, n = r ? 5 : 4; return { x: 960 + ((n - 1) / 2 - j) * 270, y: r ? 520 + CH / 2 : 140 + CH / 2 }; });
const ENTER = i => 46.0 + i * 1.9;
const T = { lift: 76.2, arrive: 78.0, join: 79.0, joined: 80.0, strip: 81.2, slogan: 94.6, endIn: 99.4, fadeOut: 110.6 };
let PHOTOS = [], PAPER, WORDX = null;

// ---------------------------------------------------------------- page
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

// ---------------------------------------------------------------- scenes
function sceneTitle(g, t) {
  const a = ss(seg(t, .3, 1.2)) * (1 - ss(seg(t, 18.9, 19.7))); if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  const up = lerp(0, -70, eio(seg(t, 9.0, 10.2)));
  ornament(g, 960, 205 + up, 760, ss(seg(t, .8, 2)));
  text(g, 'اليوم العالمي للغة العربية', 960, 320 + up, 112, RED, { wipe: eio(seg(t, 1.0, 3.0)), id: 'title' });
  text(g, '١٨ ديسمبر', 960, 450 + up, 64, MAROON, { a: ss(seg(t, 2.6, 3.4)), id: 'date' });
  const va = ss(seg(t, 10.2, 11.2));
  if (va > 0) {
    frameBox(g, 960, 725, 1400, 350, GREEN, va);
    text(g, '﴿إِنَّا أَنزَلْنَاهُ قُرْآنًا عَرَبِيًّا لَّعَلَّكُمْ تَعْقِلُونَ﴾', 960, 625, 62, GREEN, { a: va, wipe: eio(seg(t, 10.6, 12.2)), id: 'v1' });
    text(g, '[يوسف: ٢]', 960, 706, 32, INKC, { w: 400, a: ss(seg(t, 12.0, 12.6)), id: 'v1r' });
    text(g, '﴿بِلِسَانٍ عَرَبِيٍّ مُّبِينٍ﴾', 960, 790, 56, GREEN, { a: va, wipe: eio(seg(t, 12.6, 13.8)), id: 'v2' });
    text(g, '[الشعراء: ١٩٥]', 960, 862, 30, INKC, { w: 400, a: ss(seg(t, 13.6, 14.2)), id: 'v2r' });
  }
  g.restore();
}
const ABC = ['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'هـ', 'و', 'ي'];
function sceneAlphabet(g, t) {
  const a = ss(seg(t, 19.6, 20.2)) * (1 - ss(seg(t, 31.2, 32.0))); if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  text(g, 'الحروف الهجائية', 960, 118, 54, MAROON, { a: ss(seg(t, 19.8, 20.6)), id: 'abcT' });
  const cs = 150, gap = 16, x0 = 960 + 3 * (cs + gap), y0 = 245;
  ABC.forEach((ch, i) => {
    const r = Math.floor(i / 7), c = i % 7, cx = x0 - c * (cs + gap), cy = y0 + r * (cs + gap);
    const ti = 20.2 + i * .13, p = popS(seg(t, ti, ti + .9)); if (p <= 0) return;
    const dad = i === 14 ? ss(seg(t, 22.2, 22.8)) * (1 - ss(seg(t, 27.5, 28.5))) : 0;
    g.save(); g.translate(cx, cy); g.scale(p, p);
    g.fillStyle = dad ? `rgba(244,226,170,${.6 + .4 * dad})` : 'rgba(255,251,240,.9)'; g.fillRect(-cs / 2, -cs / 2, cs, cs);
    g.strokeStyle = MAROON; g.lineWidth = 4; g.strokeRect(-cs / 2, -cs / 2, cs, cs); g.strokeStyle = LAV; g.lineWidth = 3; g.strokeRect(-cs / 2 + 7, -cs / 2 + 7, cs - 14, cs - 14);
    if (dad) { g.strokeStyle = GOLD; g.lineWidth = 6 * dad; g.strokeRect(-cs / 2 - 6, -cs / 2 - 6, cs + 12, cs + 12); }
    g.font = AR(700, 92); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = RED; g.fillText(ch, 0, 4);
    g.restore();
  });
  text(g, 'لغة الضاد', 960, 925, 50, GOLD, { a: ss(seg(t, 22.4, 23.0)) * (1 - ss(seg(t, 30.6, 31.2))), id: 'dad' });
  g.restore();
}
function cells(g, letters, cx, cy, cs, p) {
  const n = letters.length; letters.forEach((ch, j) => { const x = cx + ((n - 1) / 2 - j) * (cs + 10), q = popS(seg(p, j * .15, j * .15 + .6)); if (q <= 0) return;
    g.save(); g.translate(x, cy); g.scale(q, q); g.fillStyle = 'rgba(255,251,240,.92)'; g.fillRect(-cs / 2, -cs / 2, cs, cs); g.strokeStyle = MAROON; g.lineWidth = 4; g.strokeRect(-cs / 2, -cs / 2, cs, cs);
    g.strokeStyle = LAV; g.lineWidth = 3; g.strokeRect(-cs / 2 + 6, -cs / 2 + 6, cs - 12, cs - 12); g.font = AR(700, cs * .6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = RED; g.fillText(ch, 0, 4); g.restore(); });
}
function branch(g, x0, y0, x1, y1, p) { if (p <= 0) return; g.save(); g.strokeStyle = GOLD; g.lineWidth = 3; g.setLineDash([2, 8]); g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0);
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - 20; g.quadraticCurveTo(mx, my, lerp(x0, x1, p), lerp(y0, y1, p)); g.stroke(); g.restore(); }
function sceneRoots(g, t) {
  const a = ss(seg(t, 32.0, 32.6)) * (1 - ss(seg(t, 44.6, 45.4))); if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  const KX = 1330, QX = 560;
  cells(g, ['ك', 'ت', 'ب'], KX, 250, 120, seg(t, 32.4, 33.6) * 1.0);
  text(g, 'الجذر', KX, 145, 38, PURP, { w: 400, a: ss(seg(t, 32.4, 33)), id: 'jk' });
  [['كِتَاب', 1600, 34.0], ['كَاتِب', 1330, 34.7], ['مَكْتَبَة', 1060, 35.4]].forEach(([w, x, ti]) => {
    branch(g, KX, 315, x, 450, ss(seg(t, ti - .5, ti + .1)));
    text(g, w, x, 500, 76, INKC, { a: ss(seg(t, ti, ti + .5)), id: 'w' + w });
  });
  cells(g, ['ق', 'ر', 'أ'], QX, 250, 120, seg(t, 37.0, 38.2));
  text(g, 'الجذر', QX, 145, 38, PURP, { w: 400, a: ss(seg(t, 37.0, 37.6)), id: 'jq' });
  branch(g, QX, 315, QX, 450, ss(seg(t, 38.0, 38.6)));
  text(g, 'قُرْآن', QX, 500, 84, GREEN, { a: ss(seg(t, 38.5, 39.1)), id: 'wq' });
  const ia = ss(seg(t, 40.0, 40.8));
  if (ia > 0) {
    frameBox(g, 960, 770, 640, 220, GREEN, ia);
    text(g, '﴿اقْرَأْ﴾', 960, 748, 120, GREEN, { a: ia, id: 'iqra' });
    text(g, '[العلق: ١]', 960, 840, 32, INKC, { w: 400, a: ss(seg(t, 40.6, 41.2)), id: 'iqraR' });
  }
  g.restore();
}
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
function photo(g, i, cx, cy, w, h, zoom, a) {
  if (a <= 0) return; const im = PHOTOS[i];
  g.save(); g.globalAlpha *= a;
  g.fillStyle = '#fffaf0'; g.fillRect(cx - w / 2 - 10, cy - h / 2 - 10, w + 20, h + 20);
  g.beginPath(); g.rect(cx - w / 2, cy - h / 2, w, h); g.save(); g.clip();
  const iw = w * zoom, ih = h * zoom; g.drawImage(im, cx - iw / 2, cy - ih / 2 - (zoom - 1) * h * .25, iw, ih); g.restore();
  g.strokeStyle = MAROON; g.lineWidth = 4; g.strokeRect(cx - w / 2 - 10, cy - h / 2 - 10, w + 20, h + 20); g.strokeStyle = PURP; g.lineWidth = 2; g.strokeRect(cx - w / 2, cy - h / 2, w, h);
  g.restore();
}
function wordTargets(g) {
  if (WORDX) return WORDX;
  // the joined line «لُغَتِي هُوِيَّتِي» at 170px, centre (960, 430): card i aims at its share of its word, right to left
  g.save(); g.font = AR(700, 170); g.direction = 'rtl';
  const w1 = g.measureText('لُغَتِي').width, w2 = g.measureText('هُوِيَّتِي').width, sp = g.measureText(' ').width; g.restore();
  const tot = w1 + sp + w2, right = 960 + tot / 2, out = [];
  for (let k = 0; k < 4; k++) out.push(right - w1 * (k + .5) / 4);
  for (let k = 0; k < 5; k++) out.push(right - w1 - sp - w2 * (k + .5) / 5);
  return (WORDX = out);
}
function sceneStudents(g, t) {
  if (t < 45.4 || t > T.endIn + 1) return;
  const dimP = ss(seg(t, T.lift - .4, T.lift + .8));                   // photos step back while the cards lift
  const toStrip = eio(seg(t, T.strip, T.strip + 1.6));                 // then they settle into a strip below the word
  const outA = 1 - ss(seg(t, T.endIn - .2, T.endIn + .6));
  const WX = wordTargets(g);
  for (let i = 0; i < 9; i++) {
    const te = ENTER(i), p = eo(seg(t, te, te + .9)); if (p <= 0) continue;
    const S = SLOT[i];
    // strip: nine small frames in one row, right to left, the same order as the letters
    const sx = 960 + (4 - i) * 190, sy = 760, sw = 138, sh = 184;
    const cx = lerp(S.x, sx, toStrip), cy = lerp(S.y + (1 - p) * 40, sy, toStrip), w = lerp(CW, sw, toStrip), h = lerp(CH, sh, toStrip);
    const pa = p * lerp(1, .3, dimP * (1 - toStrip)) * outA;
    photo(g, i, cx, cy, w, h, 1.08 - .06 * seg(t, te, te + 12), pa);
  }
  // letter cards: rise into each student's hands, pulse one by one («حرفًا، فمقطعًا، فكلمة»), lift off and join
  const joinA = ss(seg(t, T.join, T.joined));
  for (let i = 0; i < 9; i++) {
    const te = ENTER(i) + .7, p = popS(seg(t, te, te + 1.0)); if (p <= 0) continue;
    const S = SLOT[i], hx = S.x, hy = S.y + CH * .2 + (1 - Math.min(1, p)) * 60;
    const pulse = Math.max(ss(seg(t, 67.4 + i * .32, 67.7 + i * .32)) * (1 - ss(seg(t, 67.9 + i * .32, 68.6 + i * .32))),
      (i < 4 ? ss(seg(t, 71.8, 72.2)) * (1 - ss(seg(t, 72.6, 73.0))) : ss(seg(t, 72.6, 73.0)) * (1 - ss(seg(t, 73.4, 73.8)))));
    const fl = eio(seg(t, T.lift + i * .06, T.arrive + i * .06));
    const sx = 960 + 630 - i * 150 - (i >= 4 ? 60 : 0), ty = 430;                 // first a spread line, one card per place
    const cl = eio(seg(t, T.arrive + .35, T.joined));                           // then the cards close up onto the joined word
    const x = lerp(lerp(hx, sx, fl), WX[i], cl), y = lerp(hy, ty, fl) - Math.sin(fl * Math.PI) * 120;
    const s = lerp(1, 1.1, fl) * lerp(1, .6, cl) * Math.min(1, p) * (1 + .12 * pulse);
    const rot = (1 - fl) * .05 * Math.sin(t * 1.3 + i * 1.7);
    g.save(); g.globalAlpha = 1 - joinA; drawCard(g, i, x, y, s, pulse, rot); g.restore();
  }
  if (joinA > 0) {
    const a = joinA * outA;
    text(g, 'لُغَتِي هُوِيَّتِي', 960, 430, 170, RED, { a, id: 'word' });
    if (a > 0) { g.save(); g.globalAlpha = a; g.strokeStyle = GOLD; g.lineWidth = 3; const uw = 700 * ss(seg(t, T.joined, T.joined + 1)); g.beginPath(); g.moveTo(960 - uw / 2, 560); g.lineTo(960 + uw / 2, 560); g.stroke(); g.restore(); }
  }
}
function sceneSlogan(g, t) {
  const a = ss(seg(t, T.slogan, T.slogan + .8)) * (1 - ss(seg(t, T.fadeOut, DUR - .1))); if (a <= 0) return;
  const y = lerp(170, 180, ss(seg(t, T.endIn, T.endIn + 1)));
  text(g, 'لغتُنا هويتُنا… فلنقرأْ بها بطلاقة', 990, y, 76, GREEN, { a, wipe: eio(seg(t, T.slogan, T.slogan + 1.4)), id: 'slogan' });
  g.save(); g.font = AR(700, 76); const sw = g.measureText('لغتُنا هويتُنا… فلنقرأْ بها بطلاقة').width; g.restore();
  heart(g, 990 - sw / 2 - 50, y + 2, 1.5, a * ss(seg(t, T.slogan + 1.2, T.slogan + 1.8)));
}
const TAGS = ['#اليوم_العالمي_للغة_العربية', '#لغتي_هويتي', '#صعوبات_القراءة', '#التربية_الخاصة', '#رحلة_الطلاقة'];
function sceneEnd(g, t) {
  const a = ss(seg(t, T.endIn + .4, T.endIn + 1.4)) * (1 - ss(seg(t, T.fadeOut, DUR - .1))); if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  ornament(g, 960, 300, 820, 1);
  text(g, 'إعداد أ/ أحمد بدرالدين', 960, 420, 104, MAROON, { a: 1, wipe: eio(seg(t, T.endIn + .6, T.endIn + 2.2)), id: 'credit' });
  text(g, '(أخصائي النطق والتخاطب)', 960, 545, 66, PURP, { a: ss(seg(t, T.endIn + 2.0, T.endIn + 2.8)), id: 'role' });
  ornament(g, 960, 640, 820, ss(seg(t, T.endIn + 2.4, T.endIn + 3.0)));
  g.font = AR(700, 38); g.direction = 'rtl';
  const rows = [TAGS.slice(0, 3), TAGS.slice(3)];
  rows.forEach((row, r) => {
    const ws = row.map(s => g.measureText(s).width + 50), tot = ws.reduce((x, y) => x + y, 0) + 24 * (row.length - 1);
    let x = 960 + tot / 2;
    row.forEach((s, k) => {
      const ti = T.endIn + 3.2 + (r * 3 + k) * .3, q = popS(seg(t, ti, ti + .8)), cx = x - ws[k] / 2, cy = 740 + r * 82;
      if (q > 0) { g.save(); g.translate(cx, cy); g.scale(q, q); g.fillStyle = LAV; g.beginPath(); g.roundRect(-ws[k] / 2, -30, ws[k], 60, 30); g.fill(); g.strokeStyle = PURP; g.lineWidth = 2; g.stroke(); g.restore(); }
      if (seg(t, ti, ti + .8) >= 1) TX.push({ id: 'tag' + k + r, text: s, x0: cx - ws[k] / 2, y0: cy - 30, x1: cx + ws[k] / 2, y1: cy + 30 });
      g.save(); g.globalAlpha *= clamp(q); g.font = AR(700, 38); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = PURP; g.fillText(s, cx, cy + 2); g.restore();
      x -= ws[k] + 24;
    });
  });
  g.restore();
}
function header(g, t) {   // a small running head once the title has gone
  const a = ss(seg(t, 45.0, 46.0)) * (1 - ss(seg(t, 75.6, 76.4))); if (a <= 0) return;
  text(g, 'اليوم العالمي للغة العربية · ١٨ ديسمبر', 960, 84, 34, MAROON, { a, w: 700, id: 'head' });
}
function subAt(t) { for (const s of SUBS) if (t >= s[0] - .15 && t < s[1] + .2) return s; return null; }
function drawSub(g, t) {
  const s = subAt(t); if (!s) return;
  const a = ss(seg(t, s[0] - .15, s[0] + .1)) * (1 - ss(seg(t, s[1], s[1] + .2)));
  g.save(); g.globalAlpha = a; g.font = AR(700, 42); g.direction = 'rtl'; const tw = g.measureText(s[2]).width, cy = 990;
  g.fillStyle = 'rgba(255,250,236,.94)'; g.beginPath(); g.roundRect(960 - tw / 2 - 40, cy - 34, tw + 80, 68, 14); g.fill(); g.strokeStyle = MAROON; g.lineWidth = 2.5; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INKC; g.fillText(s[2], 960, cy + 2); g.restore();
}

// ---------------------------------------------------------------- render
function render(t) {
  t = clamp(t, 0, DUR - 1e-4); TX = [];
  const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.drawImage(PAPER, 0, 0);
  sceneTitle(g, t); sceneAlphabet(g, t); sceneRoots(g, t); header(g, t); sceneStudents(g, t); sceneSlogan(g, t); sceneEnd(g, t);
  drawSub(g, t);
  const f = Math.max(1 - ss(seg(t, 0, .6)), ss(seg(t, DUR - .5, DUR)));
  if (f > 0) { g.fillStyle = `rgba(20,8,14,${f})`; g.fillRect(0, 0, W, H); }
}
function buildEvents() {
  const ev = [], E = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, ...o });
  E(1.0, 'write'); E(10.6, 'write'); E(12.6, 'write');
  ABC.forEach((_, i) => E(20.2 + i * .13, 'tick', { i }));
  E(22.2, 'bell'); E(32.4, 'pop'); E(34.0, 'pop'); E(34.7, 'pop'); E(35.4, 'pop'); E(37.0, 'pop'); E(38.5, 'pop'); E(40.0, 'bell');
  for (let i = 0; i < 9; i++) { E(ENTER(i), 'photo', { i }); E(ENTER(i) + .7, 'card', { i }); E(67.4 + i * .32, 'tick', { i }); }
  E(T.lift, 'whoosh'); E(T.join, 'bell'); E(T.strip, 'pop'); E(T.slogan, 'write'); E(T.endIn + .6, 'write'); E(T.endIn + 3.2, 'bell');
  VO.forEach(([t0], i) => E(t0, 'vo', { i }));
  return ev.sort((a, b) => a.t - b.t);
}
(async () => {
  await Promise.all(['700 100px AmiriB', '400 40px AmiriR'].map(f => document.fonts.load(f, 'اليوم العالمي')));
  PHOTOS = await Promise.all(IMG.map(k => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = `crops/${k}.jpg`; })));
  PAPER = makePaper();
  window.DUR = DUR; window.render = render; window.EV = buildEvents(); window.SUBS = SUBS;
  window.TEXTS = t => { render(t); return TX.map(o => ({ ...o })); };
  render(Q.get('t') ? +Q.get('t') : 60); window.READY = true;
})();
