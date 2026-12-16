'use strict';
// حياة الحرف — International Arabic Language Day. One painted world (4800 × 2700 units), one timeline in seconds.
// A drop of ink becomes the letter ض on vellum; the letter lives in the present (a youth at a tablet, students talking);
// its ink turns into gold threads that weave an eight-fold star around it; a spark from the candle lights the gold.
// Uses lib.js (pigments, leaf, leafCord, ink, white-lead dots, tubePath, star8, camMatrix, reg).

const DUR = 65.8;
// the picture is written on a story clock; the film clock gives each spoken line its reading time (voice starts are the anchors)
const WK = [[0, 0], [4.3, 4.3], [8.43, 7.4], [12.63, 10.6], [17.57, 14.5], [22.17, 17.6], [27.17, 22.1], [31.83, 25.8], [36.5, 29.7], [42.94, 35.9], [47.81, 40.6], [53.81, 46.4], [65.8, 58.0]];
const WARP = monotone(WK);
function INV(to) { let a = 0, b = DUR; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (WARP(m) < to) a = m; else b = m; } return (a + b) / 2; }
const WW = 4800, WH = 2700, BRD = 120, FLOOR = 1960;
const C = { x: 2400, y: 1060 };                 // the medallion
const RV = 430, RG = 720, RO = 765;              // vellum disc, girih star, outer circle
const CANDLE = { x: 3235, base: 1955, top: 1600, flame: 1566 };
const ARCH_Y = { x0: 360, x1: 1560 }, ARCH_S = { x0: 3380, x1: 4440 };

// ---------------------------------------------------------------- the words (voice start, text end) — film clock
const SUBS = [   // film clock
  [4.3, 8.08, 'ليست مجرد حروف نكتبها..'],
  [8.43, 12.28, 'بل ذاكرة تحفظ جمالياتنا،'],
  [12.63, 17.22, 'ولسان يعبّر عن أحلامنا اليوم وغداً.'],
  [17.57, 21.82, 'في اليوم العالمي للغة العربية،'],
  [22.17, 26.82, 'نحتفي بلغة تتجدد كلما نطقنا بها بحب،'],
  [27.17, 31.48, 'وتزهر كلما كتبنا بها ما يشبهنا؛'],
  [31.83, 36.15, 'لأنها ليست ماضياً نعتز به فحسب،'],
  [36.5, 42.59, 'بل مساحة واسعة نبتكر فيها مستقبلنا دون أن نفقد جذورنا.'],
  [42.94, 47.46, 'فكل كلمة عربية نمنحها الحياة اليوم'],
  [47.81, 53.46, 'هي خطوة جديدة نحو غدٍ يرى في لغتنا إبداعاً لا ينضب،'],
  [53.81, 57.99, 'وهوية تبقى حاضرة في كل تفصيل.']];

// key times
const T = {
  drop1: 1.6, drop2: 2.5, drop3: 3.4, flow0: 3.6, flow1: 8.4,
  bole: 10.0, gild: 10.5, dotLit: 11.6, pullOut: 12.6,
  write0: 18.2, write1: 20.6,
  sc1: 25.4, sc2: 26.6, sc3: 27.8,
  thr0: 30.6, rake: 37.0, hush: 39.3, spark0: 39.6, touch: 40.6,
  border0: 46.4, border1: 48.4, plaque: 50.4, gildT: 51.3, flash: 52.0, sweep0: 52.6, sweep1: 57.0 };

// ---------------------------------------------------------------- textures and helpers of this film
let PAINTC, VELC, LT, LTg;
function makePaint() {   // ground ultramarine as paint: granular, deep, matte
  const s = 512, c = cnv(s, s), g = c.getContext('2d'); g.drawImage(GRAINC, 0, 0);
  const im = g.getImageData(0, 0, s, s), d = im.data, A = [20, 30, 98], B = [58, 82, 176];
  for (let i = 0; i < d.length; i += 4) { const v = d[i] / 255, u = clamp(v * 1.15 - .1); d[i] = lerp(A[0], B[0], u); d[i + 1] = lerp(A[1], B[1], u); d[i + 2] = lerp(A[2], B[2], u); }
  g.putImageData(im, 0, 0); return c;
}
function makeVellum() {  // 1000 units square at 2 texels per unit: warm skin, stains, fibres
  const s = 2000, c = cnv(s, s), g = c.getContext('2d'), im = g.createImageData(s, s), d = im.data, R = mulberry(17);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const n = fbm(x / 260, y / 260, 5), m = fbm(x / 40 + 9, y / 40, 3), f = vn(x / 3 + 4, y / 70);
    const v = .92 + .1 * (n - .5) + .035 * (m - .5) + .02 * (f - .5) - (R() < .002 ? .12 : 0);
    const st = clamp((fbm(x / 520 + 3, y / 520 + 7, 4) - .62) * 4);   // old stains
    const i = (y * s + x) * 4; d[i] = clamp(239 * v - 30 * st, 0, 255); d[i + 1] = clamp(226 * v - 42 * st, 0, 255); d[i + 2] = clamp(196 * v - 60 * st, 0, 255); d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
}
function paint(g, path, fill, rim, rimW, lw = 2.4) { g.fillStyle = fill; g.fill(path); if (rim) rimShade(g, path, rim, rimW || 10); ink(g, path, lw); maskErase(g, path); }
function groundPat(g) { if (!g.__paint) { g.__paint = g.createPattern(PAINTC, 'repeat'); g.__paint.setTransform(new DOMMatrix().scale(1.4)); } return g.__paint; }
function ik(S, Tg, L1, L2, bend = 1) {   // two-bone arm: shoulder, target → elbow, hand
  let dx = Tg[0] - S[0], dy = Tg[1] - S[1], d = Math.hypot(dx, dy); const dm = Math.min(d, L1 + L2 - .5); const ux = dx / d, uy = dy / d;
  const a = (L1 * L1 + dm * dm - L2 * L2) / (2 * L1 * dm), h = Math.sqrt(Math.max(0, L1 * L1 - (a * L1) ** 2)) ;
  const ax = S[0] + ux * a * L1, ay = S[1] + uy * a * L1;
  return { e: [ax - uy * h * bend, ay + ux * h * bend], h: [S[0] + ux * dm, S[1] + uy * dm] };
}

// ---------------------------------------------------------------- layout built once
let WD = null, GLY = null;
function buildWorld() {
  const R = mulberry(41), stars = [];
  for (let i = 0; i < 900 && stars.length < 46; i++) {
    const x = BRD + 60 + R() * (WW - 2 * BRD - 120), y = BRD + 50 + R() * 470, r = 12 + R() * 20;
    if (Math.hypot(x - C.x, y - C.y) < RO + 70) continue;
    if (stars.some(s => Math.hypot(s.x - x, s.y - y) < 150)) continue;
    stars.push({ x, y, r, rot: R() * .4 });
  }
  // the girih: two {8/2} stars (the second turned 22.5°), each line from vertex i to i+2
  const lines = [];
  for (const off of [0, Math.PI / 8]) for (let i = 0; i < 8; i++) {
    const a0 = off + i * TAU / 8 - Math.PI / 2, a1 = off + (i + 2) * TAU / 8 - Math.PI / 2;
    lines.push({ A: [C.x + Math.cos(a0) * RG, C.y + Math.sin(a0) * RG], B: [C.x + Math.cos(a1) * RG, C.y + Math.sin(a1) * RG] });
  }
  const verts = []; for (const off of [0, Math.PI / 8]) for (let i = 0; i < 8; i++) { const a = off + i * TAU / 8 - Math.PI / 2; verts.push([C.x + Math.cos(a) * RG, C.y + Math.sin(a) * RG]); }
  WD = { stars, lines, verts };
}
// the letter: Amiri Bold ص (ض is ص with its dot; the dot is laid in gold separately)
function buildGlyph() {
  const g = ctx, FS = 400; g.font = `700 ${FS}px AmiriB`; g.direction = 'ltr'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const m = g.measureText('ص'), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const k = 560 / w, fs = FS * k;
  // textAlign left: the ink spans anchor-left .. anchor+right
  const bw = w * k, bh = h * k, x0 = C.x - bw / 2, y0 = C.y - bh / 2 + 40;
  const ax = x0 + m.actualBoundingBoxLeft * k, ay = y0 + m.actualBoundingBoxAscent * k;
  GLY = { fs, ax, ay, box: [x0, y0, bw, bh] };
  // where the ink lands: on the bowl, near its right top; the gold dot above the bowl
  GLY.imp = [x0 + bw * .79, y0 + bh * .24];
  GLY.dot = [x0 + bw * .78, y0 - 66];
  GLY.rMax = Math.max(...[[x0, y0], [x0 + bw, y0], [x0, y0 + bh], [x0 + bw, y0 + bh]].map(p => Math.hypot(p[0] - GLY.imp[0], p[1] - GLY.imp[1]))) + 40;
}

// ---------------------------------------------------------------- the painted world
function drawGround(g) {
  const all = P2(q => q.rect(0, 0, WW, WH));
  g.fillStyle = groundPat(g); g.fill(all);
}
function drawStars(g, dim) {
  for (const s of WD.stars) { const p = P2(q => star8(q, s.x, s.y, s.r, .45, s.rot)); leaf(g, p, [s.x - s.r, s.y - s.r, s.r * 2, s.r * 2], { lw: 1.6, rimW: 2, dim }); gpush(s.x, s.y, s.r * 2.2, .7); }
}
function drawFloor(g) {
  const fl = P2(q => q.rect(0, FLOOR, WW, WH - FLOOR));
  g.fillStyle = VERDI; g.fill(fl); rimShade(g, fl, VERDI_D, 26); maskErase(g, fl);
  g.save(); g.clip(fl); g.strokeStyle = 'rgba(25,70,58,.55)'; g.lineWidth = 3;
  for (let k = -30; k < 40; k++) { g.beginPath(); g.moveTo(k * 160, FLOOR); g.lineTo(k * 160 + 740, WH); g.stroke(); g.beginPath(); g.moveTo(k * 160, FLOOR); g.lineTo(k * 160 - 740, WH); g.stroke(); }
  g.restore();
  for (let j = 0; j < 7; j++) for (let k = 0; k < 32; k++) { const y = FLOOR + 40 + j * 92, x = 80 + k * 160 + (j % 2) * 80; triad(g, x, y, 3.2, .8); }
  ink(g, polyPath([[0, FLOOR], [WW, FLOOR]]), 2.6);
}
function archPath(x0, x1, top, spring, base) {
  const cx = (x0 + x1) / 2;
  return P2(q => { q.moveTo(x0, base); q.lineTo(x0, spring); q.bezierCurveTo(x0, spring - (spring - top) * .55, cx - (x1 - x0) * .18, top + 40, cx, top);
    q.bezierCurveTo(cx + (x1 - x0) * .18, top + 40, x1, spring - (spring - top) * .55, x1, spring); q.lineTo(x1, base); q.closePath(); });
}
function drawArch(g, A, inner, innerD, dim) {
  const top = 560, spring = 1000, b = FLOOR;
  const outer = archPath(A.x0 - 70, A.x1 + 70, top - 90, spring, b), win = archPath(A.x0, A.x1, top, spring, b);
  const ring = new Path2D(); ring.addPath(outer); ring.addPath(win);
  g.save(); g.fillStyle = VERM; g.fill(ring, 'evenodd'); g.restore(); rimShade(g, outer, VERM_D, 14); maskErase(g, outer);
  g.fillStyle = inner; g.fill(win); rimShade(g, win, innerD, 34); maskErase(g, win);
  // a lattice window high in the back wall
  const cx = (A.x0 + A.x1) / 2, wy = 820;
  const lw = P2(q => { q.moveTo(cx - 120, wy + 170); q.lineTo(cx - 120, wy); q.quadraticCurveTo(cx - 120, wy - 120, cx, wy - 150); q.quadraticCurveTo(cx + 120, wy - 120, cx + 120, wy); q.lineTo(cx + 120, wy + 170); q.closePath(); });
  paint(g, lw, ULTRA, ULTRA_D, 12, 2.2);
  g.save(); g.clip(lw); g.strokeStyle = 'rgba(255,252,238,.55)'; g.lineWidth = 2.4;
  for (let k = -6; k <= 6; k++) { g.beginPath(); g.moveTo(cx + k * 40, wy - 160); g.lineTo(cx + k * 40 + 330, wy + 180); g.stroke(); g.beginPath(); g.moveTo(cx + k * 40, wy - 160); g.lineTo(cx + k * 40 - 330, wy + 180); g.stroke(); }
  g.restore(); ink(g, lw, 2.4);
  ink(g, outer, 2.6); ink(g, win, 2.6);
  hiLine(g, [[A.x0 - 52, b - 20], [A.x0 - 52, spring]], 2.2, .7); hiLine(g, [[A.x1 + 52, b - 20], [A.x1 + 52, spring]], 2.2, .7);
  // white-lead pearls along the arch, a gilded rosette at the apex
  const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([lerp(A.x0 - 35, A.x1 + 35, u), 0]); }
  const ax = cx, ay = top - 50, r = 34; const ros = P2(q => star8(q, ax, ay, r, .5, Math.PI / 8));
  leaf(g, ros, [ax - r, ay - r, r * 2, r * 2], { lw: 2, rimW: 3, dim }); gpush(ax, ay, 70, .9); pearls(g, ax, ay, r + 14, 16, 3, .9);
}
function drawMedallion(g, st) {
  // ultramarine field ring, outer gold circle drawn by the threads later
  const disc = P2(q => q.arc(C.x, C.y, RV, 0, TAU));
  g.save(); g.clip(disc); g.setTransform(g.getTransform().translate(C.x - 500, C.y - 500).scale(.5)); g.drawImage(VELC, 0, 0); g.restore();
  maskErase(g, disc);
  // faint ruling of the old sheet (the scribe's guide lines), no text
  g.save(); g.clip(disc); g.strokeStyle = 'rgba(150,110,70,.16)'; g.lineWidth = 1.6;
  for (let y = C.y - RV + 40; y < C.y + RV; y += 58) { g.beginPath(); g.moveTo(C.x - RV, y); g.lineTo(C.x + RV, y); g.stroke(); }
  g.restore();
  st.drawLetter(g);
  // frame: gold fillet, vermilion band with pearls, gold fillet
  const f1 = P2(q => { q.arc(C.x, C.y, RV + 12, 0, TAU); q.arc(C.x, C.y, RV, 0, TAU, true); });
  const band = P2(q => { q.arc(C.x, C.y, RV + 50, 0, TAU); q.arc(C.x, C.y, RV + 12, 0, TAU, true); });
  const f2 = P2(q => { q.arc(C.x, C.y, RV + 62, 0, TAU); q.arc(C.x, C.y, RV + 50, 0, TAU, true); });
  g.fillStyle = VERM; g.fill(band); rimShade(g, band, VERM_D, 8); maskErase(g, band); ink(g, band, 2.2);
  pearls(g, C.x, C.y, RV + 31, 96, 4.2, .92);
  leaf(g, f1, [C.x - RV - 12, C.y - RV - 12, RV * 2 + 24, RV * 2 + 24], { lw: 2, rimW: 3, dim: st.frameDim, rule: 'evenodd' });
  leaf(g, f2, [C.x - RV - 62, C.y - RV - 62, RV * 2 + 124, RV * 2 + 124], { lw: 2, rimW: 3, dim: st.frameDim, rule: 'evenodd' });
  gpush(C.x - RV * .7, C.y - RV * .72, 90, .8); gpush(C.x + RV * .74, C.y + RV * .7, 90, .8);
}
function drawGoldDot(g, st) {
  const k = st.dotLayers; if (k <= 0) return;
  const [x, y] = GLY.dot, s = 46;
  const rh = P2(q => { q.moveTo(x, y - s); q.lineTo(x + s * .92, y); q.lineTo(x, y + s); q.lineTo(x - s * .92, y); q.closePath(); });
  const kb = clamp(k * 2), kg = clamp(k * 2 - 1);
  if (kb > 0 && kg < 1) { g.save(); g.globalAlpha = kb * (1 - kg * .9); g.translate(x, y); g.scale(.6 + .4 * popS(kb, .8), .6 + .4 * popS(kb, .8)); g.translate(-x, -y); g.fillStyle = BOLE; g.fill(rh); ink(g, rh, 2.2); g.restore(); }
  if (kg > 0) { const sc = .5 + .5 * popS(kg, .7); g.save(); g.translate(x, y); g.scale(sc, sc); g.translate(-x, -y);
    leaf(g, rh, [x - s, y - s, s * 2, s * 2], { lw: 2.6, rimW: 4, dim: st.dotDim }); g.restore(); gpush(x, y, 110, 1.3); }
}
function drawGirih(g, st) {
  const gp = st.girih; if (!gp) return;
  for (let i = 0; i < WD.lines.length; i++) { const L = WD.lines[i], u = gp.lines[i]; if (u <= 0) continue;
    const B = [lerp(L.A[0], L.B[0], u), lerp(L.A[1], L.B[1], u)];
    DIM = gp.dimAt(Math.hypot((L.A[0] + B[0]) / 2 - C.x, (L.A[1] + B[1]) / 2 - C.y) * .9 + 60);
    leafCord(g, polyPath([L.A, B]), 13, { ink: 2.6 });
  }
  if (gp.circle > 0) { DIM = gp.dimAt(RO); const p = P2(q => q.arc(C.x, C.y, RO, -Math.PI / 2, -Math.PI / 2 + TAU * gp.circle)); leafCord(g, p, 15, { ink: 2.8 });
    if (gp.circle >= 1) { const p2 = P2(q => q.arc(C.x, C.y, RO + 34, 0, TAU)); g.strokeStyle = INK; g.lineWidth = 2.4 * LWK; g.stroke(p2); pearls(g, C.x, C.y, RO + 17, 180, 3.4, .9 * gp.pearls); } }
  WD.verts.forEach((v, i) => { const k = gp.ros[i]; if (k <= 0) return; const r = 30 * popS(k, .8); if (r < 1) return;
    const p = P2(q => star8(q, v[0], v[1], r, .48, Math.PI / 8)); leaf(g, p, [v[0] - r, v[1] - r, r * 2, r * 2], { lw: 2, rimW: 3, dim: gp.dimAt(RG) }); gpush(v[0], v[1], 70, 1); });
  DIM = 1;
}
function drawCandle(g, t, flameOn = 1) {
  const { x, base, top, flame } = CANDLE;
  // candlestick: gold, a foot, a knop, a drip pan
  const foot = P2(q => { q.moveTo(x - 90, base); q.quadraticCurveTo(x - 80, base - 40, x - 24, base - 56); q.lineTo(x + 24, base - 56); q.quadraticCurveTo(x + 80, base - 40, x + 90, base); q.closePath(); });
  const shaft = P2(q => { q.rect(x - 14, top + 40, 28, base - 56 - top - 40); });
  const knop = P2(q => q.ellipse(x, (base + top) / 2 + 20, 30, 22, 0, 0, TAU));
  const pan = P2(q => q.ellipse(x, top + 40, 62, 14, 0, 0, TAU));
  for (const [p, b] of [[shaft, [x - 14, top + 40, 28, base - top - 96]], [foot, [x - 90, base - 56, 180, 56]], [knop, [x - 30, (base + top) / 2 - 2, 60, 44]], [pan, [x - 62, top + 26, 124, 28]]]) leaf(g, p, b, { lw: 2.2, rimW: 3 });
  gpush(x, (base + top) / 2 + 20, 60, .8); gpush(x - 40, top + 40, 60, .8);
  // the candle: white lead body, a little drip
  const cdl = P2(q => { q.moveTo(x - 20, top + 38); q.lineTo(x - 20, top); q.quadraticCurveTo(x, top - 8, x + 20, top); q.lineTo(x + 20, top + 38); q.closePath(); });
  paint(g, cdl, '#f3ead8', '#cdbd9c', 6, 2);
  const drip = P2(q => { q.moveTo(x + 6, top); q.quadraticCurveTo(x + 10, top + 14, x + 8, top + 22); q.quadraticCurveTo(x + 4, top + 24, x + 4, top + 14); q.closePath(); }); g.fillStyle = '#fbf6ea'; g.fill(drip);
  g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x, top - 2); g.lineTo(x + 1, top - 12); g.stroke();
  if (flameOn > 0) {
    const f = Math.floor(t * 12) % 4, wob = [0, 1.6, -1.2, .8][f], hg = [0, 3, -2, 1][f];
    const fl = (w, h, c) => { const p = P2(q => { q.moveTo(x, top - 6); q.bezierCurveTo(x - w, top - 8, x - w * .7, flame - h * .4, x + wob, flame - h - hg); q.bezierCurveTo(x + w * .7, flame - h * .4, x + w, top - 8, x, top - 6); }); g.fillStyle = c; g.fill(p); return p; };
    const p1 = fl(14, 34, VERM); g.strokeStyle = 'rgba(42,26,16,.7)'; g.lineWidth = 1.4; g.stroke(p1); fl(9, 22, OCHRE_L); fl(4, 11, WHITE);
  }
}
// ---------------------------------------------------------------- figures (seated, cross-legged; local feet at y 0, facing +x)
function drawPerson(g, P, o) {
  const s = P.s, dir = P.dir; g.save(); g.translate(P.x, P.y); g.scale(dir * s, s);
  const breath = Math.sin(o.t * 1.6 + P.x) * 1.5;
  const legs = P2(q => { q.moveTo(-92, 0); q.bezierCurveTo(-96, -44, -60, -64, -20, -66); q.lineTo(30, -66); q.bezierCurveTo(78, -62, 100, -40, 96, 0); q.closePath(); });
  const torso = P2(q => { q.moveTo(-50, -56); q.bezierCurveTo(-54, -120, -46, -190, -30, -226 + breath); q.lineTo(28, -228 + breath); q.bezierCurveTo(44, -190, 50, -120, 52, -56); q.closePath(); });
  const hx = 8, hy = -266 + breath + (o.nod || 0);
  const face = P2(q => q.ellipse(hx, hy, 31, 35, -.05, 0, TAU));
  paint(g, legs, P.legs[0], P.legs[1], 12, 2.4);
  paint(g, torso, P.robe[0], P.robe[1], 12, 2.4);
  // back arm (rests on the knee unless posed)
  const SB = [-16, -212 + breath], SF = [20, -212 + breath], L1 = 82, L2 = 78;
  const back = o.back ? ik(SB, o.back, L1, L2, 1) : ik(SB, [44, -70], L1, L2, 1);
  const front = o.front ? ik(SF, o.front, L1, L2, o.bendF ?? 1) : ik(SF, [64, -76], L1, L2, 1);
  const armB = tubePath([SB, back.e, back.h], [26, 22, 18]); paint(g, armB, mixHex(P.robe[0], '#000000', .12), P.robe[1], 6, 2.2);
  const hb = P2(q => q.arc(back.h[0], back.h[1], 11, 0, TAU)); paint(g, hb, P.skin[0], P.skin[1], 3, 1.8);
  const neck = P2(q => q.rect(hx - 12, hy + 26, 22, 20)); g.fillStyle = P.skin[1]; g.fill(neck); maskErase(g, neck);
  paint(g, face, P.skin[0], P.skin[1], 5, 2.4);
  // hair
  const hair = P.hairShape === 'long'
    ? P2(q => { q.moveTo(hx + 26, hy - 18); q.bezierCurveTo(hx + 10, hy - 46, hx - 34, hy - 46, hx - 36, hy - 6); q.bezierCurveTo(hx - 40, hy + 30, hx - 44, hy + 62, hx - 52, hy + 86); q.bezierCurveTo(hx - 30, hy + 88, hx - 16, hy + 60, hx - 14, hy + 30); q.bezierCurveTo(hx - 12, hy + 6, hx - 6, hy - 10, hx + 6, hy - 18); q.closePath(); })
    : P2(q => { q.moveTo(hx + 28, hy - 16); q.bezierCurveTo(hx + 16, hy - 46, hx - 30, hy - 48, hx - 34, hy - 8); q.bezierCurveTo(hx - 34, hy + 8, hx - 28, hy + 18, hx - 22, hy + 22); q.bezierCurveTo(hx - 18, hy + 4, hx - 6, hy - 12, hx + 10, hy - 16); q.closePath(); });
  paint(g, hair, P.hair[0], P.hair[1], 6, 2.2);
  // features (profile three-quarter, looking +x)
  g.strokeStyle = '#4a2c18'; g.lineWidth = 2.2; g.lineCap = 'round';
  g.beginPath(); g.moveTo(hx + 8, hy - 12); g.quadraticCurveTo(hx + 15, hy - 16, hx + 22, hy - 12); g.stroke();
  g.fillStyle = '#2a1a10'; g.beginPath(); g.ellipse(hx + 16, hy - 4, 2.6, 3.4, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(hx + 27, hy - 4); g.quadraticCurveTo(hx + 33, hy + 6, hx + 27, hy + 9); g.stroke();
  const sm = o.talk ? (Math.sin(o.t * 22) > 0 ? 4 : 1) * o.talk : 0;
  g.strokeStyle = '#a8463a'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(hx + 12, hy + 18); g.quadraticCurveTo(hx + 18, hy + 21 + sm, hx + 24, hy + 18); g.stroke();
  g.fillStyle = 'rgba(217,122,138,.38)'; g.beginPath(); g.arc(hx + 6, hy + 8, 6, 0, TAU); g.fill();
  hiLine(g, [[hx - 6, hy - 38], [hx - 22, hy - 30], [hx - 28, hy - 14]], 2, .7);
  // white lead on the robe, a gold collar
  hiLine(g, [[-36, -200], [-42, -140], [-44, -70]], 2.2, .7); hiLine(g, [[-80, -8], [-70, -44], [-40, -60]], 2, .6);
  pearlLine(g, [[-88, -8], [-20, -6], [40, -6], [90, -8]], 12, 2.3, .9);
  triad(g, 4, -150, 2.2, .85);
  leafCord(g, P2(q => { q.moveTo(-26, -224 + breath); q.quadraticCurveTo(0, -212 + breath, 26, -226 + breath); }), 6, { ink: 2 });
  // front arm on top
  const armF = tubePath([SF, front.e, front.h], [26, 22, 18]); paint(g, armF, P.robe[0], P.robe[1], 6, 2.2);
  hiLine(g, [[SF[0] + 4, SF[1] - 6], [front.e[0], front.e[1] - 8]], 1.8, .6);
  const hf = P2(q => q.arc(front.h[0], front.h[1], 11, 0, TAU)); paint(g, hf, P.skin[0], P.skin[1], 3, 1.8);
  if (o.stylus) { const a = o.stylus; g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(front.h[0] - Math.cos(a) * 18, front.h[1] - Math.sin(a) * 18); g.lineTo(front.h[0] + Math.cos(a) * 36, front.h[1] + Math.sin(a) * 36); g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 4; g.stroke(); }
  const M = g.getTransform(); g.restore();
  const hand = new DOMPoint(front.h[0], front.h[1]).matrixTransform(new DOMMatrix().translate(P.x, P.y).scale(dir * s, s));
  return { head: [P.x + dir * hx * s, P.y + hy * s], hand: [hand.x, hand.y], M };
}
const YOUTH = { x: 840, y: FLOOR - 10, s: 1.62, dir: 1, robe: [AZUR, AZUR_D], legs: [ULTRA, ULTRA_D], skin: ['#e9c3a0', '#c99a74'], hair: ['#3a2416', '#1c0f08'], hairShape: 'short' };
const STUD = [
  { x: 3640, y: FLOOR + 20, s: 1.38, dir: 1, robe: [VERM, VERM_D], legs: [LILAC_D, '#4c3f70'], skin: ['#d9ab84', '#b27f58'], hair: ['#2e1c10', '#160c06'], hairShape: 'long' },
  { x: 3930, y: FLOOR + 40, s: 1.42, dir: 1, robe: [VERDI, VERDI_D], legs: [ULTRA, ULTRA_D], skin: ['#c99470', '#9e6a46'], hair: ['#1e1410', '#0c0806'], hairShape: 'short' },
  { x: 4290, y: FLOOR + 20, s: 1.38, dir: -1, robe: [LILAC, LILAC_D], legs: [VERM_D, '#5e140c'], skin: ['#ecc8a6', '#c99c78'], hair: ['#6a3a1c', '#40200c'], hairShape: 'long' }];
const WORDS = ['نبتكر', 'نحلم', 'نكتب'];
const TABLET = { x: 1180, y: 1560, w: 330, h: 230 };
function drawDesk(g) {
  const top = P2(q => q.rect(930, 1745, 520, 34)); paint(g, top, WOOD, WOOD_D, 8, 2.4);
  for (const lx of [960, 1400]) { const leg = P2(q => { q.moveTo(lx, 1779); q.lineTo(lx + 20, 1779); q.lineTo(lx + 26, FLOOR); q.lineTo(lx - 6, FLOOR); q.closePath(); }); paint(g, leg, WOOD, WOOD_D, 6, 2.2); }
  const apron = P2(q => { q.moveTo(960, 1779); q.lineTo(1420, 1779); q.lineTo(1400, 1830); q.quadraticCurveTo(1190, 1800, 980, 1830); q.closePath(); }); paint(g, apron, WOOD_D, '#2e1a0c', 5, 2);
  pearlLine(g, [[945, 1762], [1440, 1762]], 16, 2.6, .85);
  // the tablet on a small stand
  const st = P2(q => { q.moveTo(TABLET.x - 30, 1745); q.lineTo(TABLET.x + 50, 1745); q.lineTo(TABLET.x + 20, TABLET.y + TABLET.h / 2 - 10); q.closePath(); }); paint(g, st, '#3a3550', '#24202f', 5, 2.2);
}
function drawTablet(g, st) {
  const { x, y, w, h } = TABLET;
  const body = P2(q => q.roundRect(x - w / 2 - 18, y - h / 2 - 18, w + 36, h + 36, 22));
  paint(g, body, '#2c2a3a', '#17151f', 8, 2.6);
  const scr = P2(q => q.rect(x - w / 2, y - h / 2, w, h));
  leaf(g, scr, [x - w / 2, y - h / 2, w, h], { lw: 2, rimW: 4, dim: st.screenDim });
  gpush(x - w * .3, y - h * .25, 90, 1.1); gpush(x + w * .3, y + h * .2, 90, 1.1);
  // the words written with the stylus, wiped on right to left
  const u = st.write; if (u > 0) {
    g.save(); g.clip(scr); g.beginPath(); g.rect(x + w / 2 - w * u, y - h / 2, w * u, h); g.clip();
    g.font = '700 64px AmiriB'; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = GALL;
    g.fillText('لغتي هويتي', x, y + 4); g.direction = 'ltr'; g.restore();
    if (u >= 1) reg('tablet', 'لغتي هويتي', g, x - w / 2, y - h / 2, x + w / 2, y + h / 2);
  }
  hiLine(g, [[x - w / 2 - 8, y - h / 2 - 8], [x + w / 2 + 8, y - h / 2 - 8]], 2, .55);
}
function drawScroll(g, x, y, word, k, id, tilt = 0) {   // a speech scroll that unrolls from its centre
  if (k <= 0) return; const hw = 150 * eo(k), h = 78;
  g.save(); g.translate(x, y); g.rotate(tilt);
  for (const sd of [-1, 1]) { const ex = sd * hw; const tail = P2(q => { q.moveTo(ex - sd * 4, -h / 2 + 14); q.lineTo(ex + sd * 40, -h / 2 + 22); q.lineTo(ex + sd * 24, 2); q.lineTo(ex + sd * 44, h / 2 + 14); q.lineTo(ex - sd * 4, h / 2 - 4); q.closePath(); });
    g.fillStyle = '#d8c69c'; g.fill(tail); rimShade(g, tail, '#a8926a', 6); ink(g, tail, 2.2); maskErase(g, tail); }
  const band = P2(q => { q.moveTo(-hw, -h / 2); q.bezierCurveTo(-hw * .4, -h / 2 - 8, hw * .4, -h / 2 + 7, hw, -h / 2); q.lineTo(hw, h / 2); q.bezierCurveTo(hw * .4, h / 2 + 7, -hw * .4, h / 2 - 8, -hw, h / 2); q.closePath(); });
  g.fillStyle = VELL; g.fill(band); rimShade(g, band, '#c9b386', 7); ink(g, band, 2.4); maskErase(g, band);
  const wk = seg(k, .45, 1); if (wk > 0) { g.save(); g.clip(band); g.beginPath(); g.rect(hw - hw * 2 * eo(wk), -h, hw * 2, h * 2); g.clip();
    g.font = '700 60px AmiriB'; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = GALL; g.fillText(word, 0, 6); g.direction = 'ltr'; g.restore(); }
  if (wk >= 1) reg(id, word, g, -hw, -h / 2, hw, h / 2);
  g.restore();
}
// ---------------------------------------------------------------- the ink letter (drawn to an offscreen at screen resolution)
function letterLayer(g, st) {
  // g is the world context with the camera transform; returns a function that draws the letter into the vellum
  return (gg) => {
    const flow = st.flow; if (flow <= 0 && !st.drops) return;
    const M = gg.getTransform();
    LTg.setTransform(1, 0, 0, 1, 0, 0); LTg.clearRect(0, 0, W, H); LTg.setTransform(M);
    if (flow > 0) {
      LTg.font = `700 ${GLY.fs}px AmiriB`; LTg.direction = 'ltr'; LTg.textAlign = 'left'; LTg.textBaseline = 'alphabetic';
      LTg.fillStyle = '#20140c'; LTg.fillText('ص', GLY.ax, GLY.ay); LTg.direction = 'ltr';
      if (flow < 1) {   // the ink runs out from where it fell: a wobbling front, right to left through the strokes
        const r = GLY.rMax * eio(flow), [ix, iy] = GLY.imp, n = 90;
        const front = P2(q => { for (let i = 0; i <= n; i++) { const a = i / n * TAU, w = 1 + .16 * (fbm(Math.cos(a) * 2 + 5, Math.sin(a) * 2 + flow * 3, 3) - .5) * 2, rr = r * w; i ? q.lineTo(ix + Math.cos(a) * rr, iy + Math.sin(a) * rr) : q.moveTo(ix + Math.cos(a) * rr, iy + Math.sin(a) * rr); } q.closePath(); });
        LTg.globalCompositeOperation = 'destination-in'; LTg.fillStyle = '#000'; LTg.fill(front);
        // wet edge: a glossier band just behind the front
        LTg.globalCompositeOperation = 'source-atop'; LTg.strokeStyle = 'rgba(96,64,40,.55)'; LTg.lineWidth = 26; LTg.stroke(front);
        LTg.globalCompositeOperation = 'source-over';
      }
      // still wet for a while after: a sheen along the top of the strokes
      const wet = 1 - ss(seg(st.t, T.flow1, T.flow1 + 2.5));
      if (wet > 0) { LTg.globalCompositeOperation = 'source-atop'; LTg.fillStyle = `rgba(120,86,60,${.22 * wet})`; LTg.fillRect(GLY.box[0], GLY.box[1], GLY.box[2], GLY.box[3] * .25); LTg.globalCompositeOperation = 'source-over'; }
    }
    // drops: falling (top-down, shrinking toward the sheet), splash, pools
    const keep = 1 - ss(seg(st.t, T.flow0 + 2.4, T.flow1 - .4));   // the pools are drawn into the letter as the ink runs
    LTg.globalAlpha = Math.max(keep, 0);
    for (const d of (keep > 0 ? st.drops : null) || []) {
      const u = d.u, [x, y] = d.p;
      if (u < 1) { const sz = d.r * (1 + 1.6 * (1 - u)), a = .55 + .45 * u;
        LTg.fillStyle = `rgba(60,40,24,${.3 * u})`; LTg.beginPath(); LTg.ellipse(x + 26 * (1 - u), y + 34 * (1 - u), d.r * 1.1, d.r, 0, 0, TAU); LTg.fill();
        LTg.fillStyle = `rgba(26,16,10,${a})`; LTg.beginPath(); LTg.arc(x, y, sz, 0, TAU); LTg.fill();
        LTg.fillStyle = `rgba(255,250,236,${.7 * a})`; LTg.beginPath(); LTg.arc(x - sz * .35, y - sz * .38, sz * .18, 0, TAU); LTg.fill(); }
      else { const k = u - 1, pr = d.r * (1.2 + d.pool * eo(k * 2.2));
        const R = mulberry(d.seed), n = 26, pool = P2(q => { for (let i = 0; i <= n; i++) { const a = i / n * TAU, w = .85 + .3 * vn(i * .7 + d.seed, 1); i ? q.lineTo(x + Math.cos(a) * pr * w, y + Math.sin(a) * pr * w) : q.moveTo(x + Math.cos(a) * pr * w, y + Math.sin(a) * pr * w); } q.closePath(); });
        LTg.fillStyle = '#20140c'; LTg.fill(pool);
        for (let i = 0; i < 9; i++) { const a = R() * TAU, dist = d.r * (2 + R() * 3.5) * eo(k * 4), rr = d.r * (.12 + R() * .22); LTg.beginPath(); LTg.arc(x + Math.cos(a) * dist, y + Math.sin(a) * dist, rr, 0, TAU); LTg.fill(); }
        if (k < .5) { LTg.strokeStyle = `rgba(32,20,12,${.6 * (1 - k * 2)})`; LTg.lineWidth = 3; LTg.beginPath(); LTg.arc(x, y, pr * (1 + k * 3), 0, TAU); LTg.stroke(); } }
    }
    LTg.globalAlpha = 1;
    gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.drawImage(LT, 0, 0); gg.restore();
  };
}
// ---------------------------------------------------------------- threads: ink lifting off the figures as gold, running to the star
let THREADS = null;
function buildThreads() {
  const srcs = [[1180, 1500], [1060, 1620], [820, 1700], [720, 1500], [1300, 1640], [900, 1900], [1100, 1880], [620, 1880],
    [3640, 1700], [3930, 1650], [4250, 1700], [3600, 1900], [3960, 1890], [4300, 1900], [3780, 1180], [4100, 1180]];
  THREADS = WD.lines.map((L, i) => { const s = srcs[i], t0 = T.thr0 + i * .24, mid = [(s[0] + L.A[0]) / 2 + (i % 2 ? 180 : -180), Math.min(s[1], L.A[1]) - 380];
    return { s, mid, A: L.A, t0, t1: t0 + 1.1, t2: t0 + 1.7 }; });
}
function bez(a, m, b, u) { const v = 1 - u; return [v * v * a[0] + 2 * v * u * m[0] + u * u * b[0], v * v * a[1] + 2 * v * u * m[1] + u * u * b[1]]; }
function drawThreads(g, t) {
  if (!THREADS) return []; const heads = [];
  for (const th of THREADS) { if (t < th.t0 || t > th.t1 + .4) continue;
    const u = seg(t, th.t0, th.t1), head = eio(u), tail = eio(seg(t, th.t0 + .35, th.t1 + .35));
    const pts = []; for (let k = 0; k <= 24; k++) pts.push(bez(th.s, th.mid, th.A, lerp(tail, head, k / 24)));
    DIM = .35; leafCord(g, polyPath(pts), 7, { ink: 1.8 }); DIM = 1;
    if (u < 1) heads.push(bez(th.s, th.mid, th.A, head));
  }
  return heads;
}
// ---------------------------------------------------------------- border and plaque (end)
function drawBorder(g, k = 1) {
  if (k <= 0) return;
  const b = BRD, segL = 300;
  g.save();
  const outer = P2(q => { q.rect(-10, -10, WW + 20, WH + 20); q.rect(b, b, WW - 2 * b, WH - 2 * b); });
  const clipG = P2(q => { const L = k * WW * .52, Lh = k * WH * .52; q.rect(-10, -10, L + 10, b + 10); q.rect(WW - L, -10, L + 10, b + 10); q.rect(-10, WH - b, L + 10, b + 10); q.rect(WW - L, WH - b, L + 10, b + 10);
    q.rect(-10, -10, b + 10, Lh + 10); q.rect(-10, WH - Lh, b + 10, Lh + 10); q.rect(WW - b, -10, b + 10, Lh + 10); q.rect(WW - b, WH - Lh, b + 10, Lh + 10); });
  g.clip(clipG); g.clip(outer, 'evenodd');
  const segs = [];
  for (let x = b; x < WW - b; x += segL) segs.push([x, 0, Math.min(segL, WW - b - x), b, 'h']), segs.push([x, WH - b, Math.min(segL, WW - b - x), b, 'h']);
  for (let y = b; y < WH - b; y += segL) segs.push([0, y, b, Math.min(segL, WH - b - y), 'v']), segs.push([WW - b, y, b, Math.min(segL, WH - b - y), 'v']);
  segs.forEach(([sx, sy, sw, sh, o]) => {
    const idx = o === 'h' ? Math.round((sx - b) / segL) : Math.round((sy - b) / segL), col = idx % 2 ? [VERM, VERM_D] : [ULTRA, ULTRA_D];
    const p = P2(q => q.rect(sx, sy, sw, sh)); g.fillStyle = col[0]; g.fill(p); rimShade(g, p, col[1], 12); maskErase(g, p);
    // interlace: two crossing white-lead bands (a simple guilloche of the geometric borders)
    g.strokeStyle = 'rgba(255,252,238,.85)'; g.lineWidth = 3.2; g.lineCap = 'round';
    for (const ph of [0, Math.PI]) { g.beginPath();
      if (o === 'h') { const cy = sy + sh / 2; for (let x = sx + 16; x <= sx + sw - 16; x += 4) { const yy = cy + Math.sin((x - sx) / 75 * TAU + ph) * 22; x === sx + 16 ? g.moveTo(x, yy) : g.lineTo(x, yy); } }
      else { const cx = sx + sw / 2; for (let y = sy + 16; y <= sy + sh - 16; y += 4) { const xx = cx + Math.sin((y - sy) / 75 * TAU + ph) * 22; y === sy + 16 ? g.moveTo(xx, y) : g.lineTo(xx, y); } }
      g.stroke(); }
    ink(g, p, 2.4);
  });
  for (let x = b; x <= WW - b; x += segL) for (const yy of [b / 2, WH - b / 2]) { const c = P2(q => star8(q, x, yy, 34, .5, Math.PI / 8)); leaf(g, c, [x - 34, yy - 34, 68, 68], { lw: 2.2 }); gpush(x, yy, 80, .8); }
  for (let y = b; y <= WH - b; y += segL) for (const xx of [b / 2, WW - b / 2]) { const c = P2(q => star8(q, xx, y, 34, .5, Math.PI / 8)); leaf(g, c, [xx - 34, y - 34, 68, 68], { lw: 2.2 }); gpush(xx, y, 80, .8); }
  for (const [cx, cy] of [[b / 2, b / 2], [WW - b / 2, b / 2], [b / 2, WH - b / 2], [WW - b / 2, WH - b / 2]]) {
    const sq = P2(q => q.rect(cx - b / 2, cy - b / 2, b, b)); leaf(g, sq, [cx - b / 2, cy - b / 2, b, b], { lw: 2.6, rimW: 8 });
    const st = P2(q => star8(q, cx, cy, 44, .5, 0)); g.fillStyle = ULTRA; g.fill(st); ink(g, st, 2.2); maskErase(g, st);
    const dot = P2(q => q.arc(cx, cy, 14, 0, TAU)); leaf(g, dot, [cx - 14, cy - 14, 28, 28], { lw: 1.8 }); gpush(cx, cy, 90, 1);
    pearls(g, cx, cy, 52, 16, 3, .9);
  }
  g.restore();
  const fil = (inset, w) => { const L = k * WW * .52, Lh = k * WH * .52; const p = new Path2D();
    const e = inset; p.moveTo(e, e + Lh); p.lineTo(e, e); p.lineTo(e + L, e); p.moveTo(WW - e - L, e); p.lineTo(WW - e, e); p.lineTo(WW - e, e + Lh);
    p.moveTo(WW - e, WH - e - Lh); p.lineTo(WW - e, WH - e); p.lineTo(WW - e - L, WH - e); p.moveTo(e + L, WH - e); p.lineTo(e, WH - e); p.lineTo(e, WH - e - Lh); leafCord(g, p, w, { ink: 3 }); };
  fil(8, 13); fil(b - 2, 11);
}
const PLQ = { x0: 1500, x1: 3300, y0: 2030, y1: 2540 };
function drawPlaque(g, t) {
  const k = ss(seg(t, T.plaque, T.plaque + .6)); if (k <= 0) return;
  const { x0, x1, y0, y1 } = PLQ, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 * (.3 + .7 * eo(k)), hh = (y1 - y0) / 2;
  const cart = (e) => P2(q => { const r = hh + e; q.moveTo(cx - hw + r * .6 - e, cy - r); q.lineTo(cx + hw - r * .6 + e, cy - r); q.bezierCurveTo(cx + hw + e, cy - r, cx + hw + e + r * .5, cy, cx + hw + e + r * .5, cy);
    q.bezierCurveTo(cx + hw + e + r * .5, cy, cx + hw + e, cy + r, cx + hw - r * .6 + e, cy + r); q.lineTo(cx - hw + r * .6 - e, cy + r); q.bezierCurveTo(cx - hw - e, cy + r, cx - hw - e - r * .5, cy, cx - hw - e - r * .5, cy);
    q.bezierCurveTo(cx - hw - e - r * .5, cy, cx - hw - e, cy - r, cx - hw + r * .6 - e, cy - r); q.closePath(); });
  const o2 = cart(30), o1 = cart(14), inn = cart(0);
  g.save(); g.translate(8, 10); g.fillStyle = 'rgba(20,10,4,.35)'; g.fill(o2); g.restore();
  g.fillStyle = VERM; g.fill(o2); rimShade(g, o2, VERM_D, 10); maskErase(g, o2); ink(g, o2, 2.6);
  leaf(g, o1, [cx - hw - hh, cy - hh - 20, (hw + hh) * 2, hh * 2 + 40], { lw: 2.2, rimW: 4, dim: .2, rule: 'nonzero' });
  g.fillStyle = ULTRA; g.fill(inn); g.save(); g.clip(inn); g.fillStyle = groundPat(g); g.fill(inn); g.restore(); rimShade(g, inn, ULTRA_D, 14); maskErase(g, inn); ink(g, inn, 2.6);
  // title: bole first (a pen wipe right to left), then gilded, then two smaller lines
  const wb = seg(t, T.plaque + .5, T.plaque + 1.4), gd = seg(t, T.gildT, T.gildT + .7);
  if (wb > 0) {
    g.save(); g.beginPath(); g.rect(cx + 900 - 1800 * eo(wb), cy - 260, 1800 * eo(wb), 200); g.clip();
    g.font = '700 132px AmiriB'; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const title = 'اليوم العالمي للغة العربية';
    g.lineWidth = 10; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(title, cx, cy - 150);
    g.fillStyle = BOLE; g.fillText(title, cx, cy - 150);
    if (gd > 0) { goldPat(g); g.save(); g.beginPath(); g.rect(cx + 900 - 1800 * eo(gd), cy - 260, 1800 * eo(gd), 200); g.clip();
      g.fillStyle = g.__gp; g.fillText(title, cx, cy - 150); g.fillStyle = `rgba(255,240,190,.18)`; g.fillText(title, cx, cy - 150);
      MK.g.save(); MK.g.setTransform(MK.pre.multiply(g.getTransform())); MK.g.font = g.font; MK.g.direction = 'rtl'; MK.g.textAlign = 'center'; MK.g.textBaseline = 'middle'; MK.g.fillStyle = '#fff'; MK.g.fillText(title, cx, cy - 150); MK.g.restore();
      g.restore(); gpush(cx - 300, cy - 160, 140, 1.2); gpush(cx + 320, cy - 140, 140, 1.2); }
    g.direction = 'ltr'; g.restore();
    if (wb >= 1) reg('title', 'اليوم العالمي للغة العربية', g, cx - 620, cy - 225, cx + 620, cy - 80);
  }
  // the student's name, then the date, in white lead
  const line = (k, txt, y, id, size) => { if (k <= 0) return; g.save(); g.beginPath(); g.rect(cx + 800 - 1600 * eo(k), y - 80, 1600 * eo(k), 160); g.clip();
    g.font = `700 ${size}px AmiriB`; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fbf6ea'; g.fillText(txt, cx, y); g.direction = 'ltr';
    const w = g.measureText(txt).width; g.restore(); if (k >= 1) reg(id, txt, g, cx - w / 2, y - size / 2, cx + w / 2, y + size / 2); };
  line(seg(t, T.gildT + .6, T.gildT + 1.4), 'إعداد الطالبة: ميريهان أحمد بدرالدين', cy - 5, 'name', 104);
  line(seg(t, T.gildT + 1.5, T.gildT + 2.1), '١٨ ديسمبر', cy + 130, 'date', 96);
}

// ---------------------------------------------------------------- world: everything in painting order
function drawWorld(g, st) {
  DIM = st.dim ?? 1;
  drawGround(g);
  drawStars(g, st.starDim ?? 1);
  drawArch(g, ARCH_Y, PALE_LIL[0], PALE_LIL[1], st.dim);
  drawArch(g, ARCH_S, PALE_RO[0], PALE_RO[1], st.dim);
  drawFloor(g);
  // carpet under the students
  const cp = P2(q => q.rect(3440, FLOOR - 26, 960, 110)); paint(g, cp, VERM, VERM_D, 10, 2.4); pearlLine(g, [[3460, FLOOR + 30], [4380, FLOOR + 30]], 20, 3, .85);
  leafCord(g, polyPath([[3446, FLOOR - 18], [4394, FLOOR - 18]]), 6, { ink: 2 }); leafCord(g, polyPath([[3446, FLOOR + 76], [4394, FLOOR + 76]]), 6, { ink: 2 });
  drawMedallion(g, st);
  drawGirih(g, st);
  drawGoldDot(g, st);
  drawCandle(g, st.t, 1);
  drawDesk(g);
  drawTablet(g, st);
  const y = drawPerson(g, YOUTH, st.youth);
  STUD.forEach((P, i) => drawPerson(g, P, st.studs[i]));
  [[3640, 1420, -.04], [3930, 1360, .02], [4270, 1420, .05]].forEach(([x, yy, tl], i) => drawScroll(g, x, yy, WORDS[i], st.scrolls[i], 'w' + i, tl));
  const heads = drawThreads(g, st.t);
  drawBorder(g, st.border || 0);
  drawPlaque(g, st.t);
  return { heads, youth: y };
}
const PALE_LIL = ['#cbc1de', '#9a8fb7'], PALE_RO = ['#e6c6bd', '#b78c81'];

// ---------------------------------------------------------------- state over time
const camTrack = track([
  [0.0, [GLY_IMP_X(), GLY_IMP_Y(), Math.log(3.0)]],
  [3.4, [GLY_IMP_X() - 20, GLY_IMP_Y() + 10, Math.log(2.85)]],
  [8.6, [C.x + 10, C.y + 110, Math.log(1.55)]],
  [12.6, [C.x + 10, C.y + 110, Math.log(1.5)]],
  [15.0, [C.x + 260, C.y + 300, Math.log(.92)]],
  [17.2, [1040, 1590, Math.log(1.15)]],
  [22.6, [960, 1560, Math.log(1.24)]],
  [23.7, [2400, 1300, Math.log(.62)]],
  [24.8, [3930, 1640, Math.log(1.2)]],
  [30.0, [3950, 1600, Math.log(1.26)]],
  [32.2, [2400, 1330, Math.log(.56)]],
  [35.6, [2400, 1300, Math.log(.58)]],
  [37.0, [C.x, C.y + 120, Math.log(.95)]],
  [40.6, [C.x + 20, C.y + 110, Math.log(1.02)]],
  [45.5, [C.x, C.y + 130, Math.log(1.16)]],
  [48.6, [WW / 2, WH / 2, Math.log(.4)]],
  [58.0, [WW / 2, WH / 2, Math.log(.4)]]]);
function GLY_IMP_X() { return 2400 + 140; } function GLY_IMP_Y() { return 1060 - 10; }   // close to GLY.imp (set before build)
function poseYouth(t) {
  // at rest: hands on knees; 17.6 he lifts the stylus; 18.2–20.6 writes right→left; 21.2 sits back, looks at it
  const L = TABLET, wr = seg(t, T.write0, T.write1);
  const tx = lerp(L.x + L.w / 2 - 30, L.x - L.w / 2 + 40, wr) + Math.sin(wr * 40) * 6, ty = L.y + 10 + Math.sin(wr * 55) * 10;
  const toLocal = p => [(p[0] - YOUTH.x) / YOUTH.s, (p[1] - YOUTH.y) / YOUTH.s];
  const reach = ss(seg(t, 17.4, 18.2)) * (1 - ss(seg(t, 20.9, 21.7)));
  const rest = [64, -76], tgt = toLocal([tx, ty]);
  const front = [lerp(rest[0], tgt[0], reach), lerp(rest[1], tgt[1], reach)];
  return { t, front, bendF: -1, stylus: reach > .05 ? -.6 : 0, nod: 3 * ss(seg(t, 18.0, 18.6)) - 3 * ss(seg(t, 21.0, 21.8)) };
}
function poseStud(i, t) {
  const t0 = [T.sc1, T.sc2, T.sc3][i], up = ss(seg(t, t0 - .35, t0 + .15)) * (1 - ss(seg(t, t0 + 1.6, t0 + 2.4)));
  const ges = [[92, -315], [88, -305], [92, -315]][i], rest = [64, -76];
  const wav = Math.sin((t - t0) * 5) * 8 * up;
  return { t, front: [lerp(rest[0], ges[0], up), lerp(rest[1], ges[1], up) + wav], bendF: -1, talk: up, nod: -2 * up };
}
function stateAt(t) {
  const [x, y, lz] = camTrack(t), c = { x, y, z: Math.exp(lz), r: t < 3.4 ? lerp(-.05, 0, eo(seg(t, 0, 3.4))) : 0 };
  const drops = [[T.drop1, [-34, 10], 9, .9, 3], [T.drop2, [30, -14], 8, .8, 7], [T.drop3, [0, 0], 14, 1.5, 11]]
    .map(([tl, o, r, pool, seed]) => ({ u: t < tl - .5 ? -1 : (t < tl ? seg(t, tl - .5, tl) : 1 + (t - tl)), p: [GLY.imp[0] + o[0], GLY.imp[1] + o[1]], r, pool, seed }))
    .filter(d => d.u >= 0);
  const flow = seg(t, T.flow0, T.flow1);
  const ringR = t < T.touch ? -1 : eo(seg(t, T.touch, T.touch + 2.0)) * (RO + 150), ring2 = t < T.touch + .25 ? -1 : eo(seg(t, T.touch + .25, T.touch + 2.4)) * (RO + 150);
  const lit = d => ringR < 0 ? 1 : lerp(1, .18, ss((ringR - d) / 160));
  const girih = t < T.thr0 + .9 ? null : {
    lines: THREADS.map(th => eio(seg(t, th.t1 - .15, th.t2))), circle: eio(seg(t, 34.4, 35.8)), pearls: ss(seg(t, 35.6, 36.4)),
    ros: WD.verts.map((v, i) => seg(t, 35.0 + (i % 16) * .06, 35.5 + (i % 16) * .06)), dimAt: d => lit(d) };
  const dotDim = t < T.touch ? 1 : .15;
  const youth = poseYouth(t), studs = STUD.map((_, i) => poseStud(i, t));
  const scrolls = [T.sc1, T.sc2, T.sc3].map(t0 => seg(t, t0, t0 + .9));
  return { c, st: { t, flow, drops, dotLayers: seg(t, T.bole, T.gild + .6), dotDim, frameDim: lit(RV), dim: lerp(1, .25, ss(seg(t, T.touch + 1.2, T.touch + 3))),
    starDim: lerp(1, .3, ss(seg(t, T.touch + 1.2, T.touch + 3.2))), screenDim: lerp(1, .35, ss(seg(t, T.write0, T.write0 + 1))),
    write: seg(t, T.write0, T.write1), youth, studs, scrolls, girih, border: ss(seg(t, T.border0, T.border1)) }, ringR, ring2 };
}
function lightsAt(t, S, heads) {
  const L = [], fl = 1 + .06 * Math.sin(t * 13) + .04 * Math.sin(t * 7.3);
  L.push({ type: 'r', x: CANDLE.x, y: CANDLE.flame, r: 1300, a: .55 * fl });
  // the candle's light crosses the gold dot once it is laid
  const db = seg(t, T.dotLit - .5, T.dotLit + 1.1); if (db > 0 && db < 1) { const [dx, dy] = GLY.dot; L.push({ type: 'b', x: dx + lerp(160, -160, db) * .8, y: dy + lerp(160, -160, db) * .6, nx: .8, ny: .6, w: 50, a: 1.5 * Math.sin(Math.PI * db) }); }
  // the tablet's screen lights while he writes
  const sw = ss(seg(t, T.write0 - .2, T.write0 + .8)) * (1 - .6 * ss(seg(t, 22.6, 24))); if (sw > 0) L.push({ type: 'r', x: TABLET.x, y: TABLET.y, r: 420, a: 1.05 * sw });
  // a soft raking band over the finished star (dark leaf stirs)
  const rk = seg(t, T.rake, T.rake + 2.4); if (rk > 0 && rk < 1) L.push({ type: 'b', x: lerp(C.x + 900, C.x - 900, rk), y: C.y, nx: 1, ny: .3, w: 140, a: .45 * Math.sin(Math.PI * rk) });
  for (const h of heads) L.push({ type: 'r', x: h[0], y: h[1], r: 140, a: 1.2 });
  // the spark travelling from the flame to the dot
  const sp = sparkAt(t); if (sp) L.push({ type: 'r', x: sp[0], y: sp[1], r: 160, a: 1.3 });
  if (S.ringR >= 0) { const [dx, dy] = GLY.dot; L.push({ type: 'o', x: dx, y: dy, rad: S.ringR, w: 60, a: 1.4 * (1 - ss(seg(t, T.touch + 2.2, T.touch + 3.4))) });
    if (S.ring2 >= 0) L.push({ type: 'o', x: dx, y: dy, rad: S.ring2, w: 36, a: .7 * (1 - ss(seg(t, T.touch + 2.4, T.touch + 3.4))) });
    L.push({ type: 'r', x: dx, y: dy, r: 260, a: .8 * (1 - .5 * ss(seg(t, T.touch, T.touch + 3))) }); }
  // the end: the title lights, then one last band crosses every piece of gold
  if (t > T.flash - .4) L.push({ type: 'r', x: (PLQ.x0 + PLQ.x1) / 2, y: PLQ.y0 + 120, r: 1000, a: 1.1 * Math.sin(Math.PI * seg(t, T.flash - .4, T.flash + 1.2)) });
  const sw2 = seg(t, T.sweep0, T.sweep1); if (sw2 > 0 && sw2 < 1) L.push({ type: 'b', x: lerp(5200, -400, sw2), y: 1350, nx: -1, ny: -.25, w: 380, a: .65 * Math.sin(Math.PI * sw2) });
  return L;
}
function sparkAt(t) { const u = seg(t, T.spark0, T.touch); if (u <= 0 || u >= 1) return null; const a = [CANDLE.x, CANDLE.flame - 30], b = GLY.dot, m = [(a[0] + b[0]) / 2 + 120, Math.min(a[1], b[1]) - 260]; return bez(a, m, b, eio(u)); }
function drawSpark(g, t) {
  const p = sparkAt(t); if (!p) return; const [x, y] = p;
  g.save(); g.globalCompositeOperation = 'lighter';
  const rg = g.createRadialGradient(x, y, 0, x, y, 40); rg.addColorStop(0, 'rgba(255,236,180,.85)'); rg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = rg; g.beginPath(); g.arc(x, y, 40, 0, TAU); g.fill();
  g.restore();
  const s = P2(q => star8(q, x, y, 16, .3, t * 3)); leaf(g, s, [x - 16, y - 16, 32, 32], { lw: 1.4, rimW: 2, dim: 0 });
}

// ---------------------------------------------------------------- passes (light on gold only), as in the style's engine
let FR, FRg, MC, MCg;
function resetCtx(g) { if (g.reset) g.reset(); g.__gp = g.__sp = g.__paint = g.__gf = g.__gff = null; }
function lightAt(lights, x, y) {
  let v = 0; for (const L of lights) {
    if (L.type === 'r') { const d = Math.hypot(x - L.x, y - L.y) / L.r; if (d < 1) v += L.a * Math.pow(1 - d, 1.4); }
    else if (L.type === 'b') { const d = ((x - L.x) * L.nx + (y - L.y) * L.ny) / L.w; v += L.a * Math.exp(-d * d); }
    else if (L.type === 'o') { const d = (Math.hypot(x - L.x, y - L.y) - L.rad) / L.w; v += L.a * Math.exp(-d * d); }
  } return v;
}
let GW, GWg, GWD, GWI;
function glintPass(M, lights, amb) {
  const md = MCg.getImageData(0, 0, W, H).data, img = ctx.getImageData(0, 0, W, H), fd = img.data;
  if (!GW) { GW = cnv(W / 4, H / 4); GWg = GW.getContext('2d'); GWD = new Float32Array(W / 4 * H / 4); GWI = GWg.createImageData(W / 4, H / 4); }
  GWD.fill(0); const QW = W / 4;
  const inv = M.inverse(), ia = inv.a, ib = inv.b, ic = inv.c, id = inv.d, ie = inv.e, iff = inv.f;
  const Ls = lights.map(L => ({ ...L, r2: L.r ? L.r * L.r : 0 }));
  let ci = 1e9, cj = 1e9, nx = 1, ny = 0, th = 0, fam = 0, tone = 0, ox = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y * W + x) * 4, A = md[p + 3]; if (A < 6) continue;
    const wx = ia * x + ic * y + ie, wy = ib * x + id * y + iff;
    const j = Math.floor(wy / LS), ro = rowOff(j), i = Math.floor((wx + ro) / LS);
    if (i !== ci || j !== cj) { ci = i; cj = j; ox = ro; th = leafTilt(i, j); nx = Math.cos(th); ny = Math.sin(th); const fa = .5 + .5 * Math.cos(th - .9); fam = fa * fa * fa * fa; tone = leafTone(i, j); }
    const lu = (wx + ox) / LS - i - .5, lv = wy / LS - j - .5, cup = 1 + .55 * (lu * nx + lv * ny);
    let R = amb * (.55 + .55 * fam);
    for (let k = 0; k < Ls.length; k++) { const L = Ls[k];
      if (L.type === 'r') { const dx = wx - L.x, dy = wy - L.y, d2 = dx * dx + dy * dy; if (d2 >= L.r2) continue; const d = Math.sqrt(d2), v = L.a * Math.pow(1 - d / L.r, 1.4);
        let f = .5 + .5 * (dx * nx + dy * ny) / (d + 1e-3); f *= f; R += v * (.5 + .75 * f); }
      else if (L.type === 'b') { const dd = ((wx - L.x) * L.nx + (wy - L.y) * L.ny) / L.w; if (dd > 3 || dd < -3) continue; const v = L.a * Math.exp(-dd * dd);
        let f = .5 + .5 * Math.cos(dd * 1.9 + th); f *= f; R += v * (.45 + .8 * f); }
      else { const dx = wx - L.x, dy = wy - L.y, dd = (Math.sqrt(dx * dx + dy * dy) - L.rad) / L.w; if (dd > 3 || dd < -3) continue; const v = L.a * Math.exp(-dd * dd);
        let f = .5 + .5 * Math.cos(dd * 2.2 + th); f *= f; R += v * (.5 + .8 * f); }
    }
    if (R < .004) continue;
    const k = A / 255 * Math.min(R * cup, 2.2) * (.9 + .2 * tone);
    if (k > .6) GWD[(y >> 2) * QW + (x >> 2)] += (k - .6);
    const f = .82 * (1 - Math.exp(-1.15 * k)), r0 = fd[p], g0 = fd[p + 1], b0 = fd[p + 2];
    fd[p] = Math.min(255, r0 * (1 + .5 * k) + (250 - r0) * f); fd[p + 1] = Math.min(232, g0 * (1 + .45 * k) + (204 - g0) * f); fd[p + 2] = Math.min(150, b0 * (1 + .2 * k) + (96 - b0) * f);
  }
  ctx.putImageData(img, 0, 0);
}
function glowPass(gain) {
  if (!GWD) return; const n = GWD.length, d = GWI.data;
  for (let i = 0; i < n; i++) { const v = Math.min(1, GWD[i] / 16 * gain); d[i * 4] = 255; d[i * 4 + 1] = 196; d[i * 4 + 2] = 110; d[i * 4 + 3] = 255 * v * v; }
  GWg.putImageData(GWI, 0, 0);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter';
  ctx.filter = 'blur(10px)'; ctx.globalAlpha = .5; ctx.drawImage(GW, 0, 0, W, H);
  ctx.filter = 'blur(34px)'; ctx.globalAlpha = .45; ctx.drawImage(GW, 0, 0, W, H);
  ctx.restore();
}
function flashes(M, lights) {
  ctx.setTransform(M); ctx.globalCompositeOperation = 'lighter'; const z = Math.hypot(M.a, M.b);
  for (const p of GP) {
    const v = lightAt(lights, p.x, p.y) * p.k; if (v < .6) continue; const a = clamp((v - .6) * 1.3), r = Math.min(p.r * (.4 + .45 * a), 150 / z);
    const rg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * .5); rg.addColorStop(0, `rgba(255,246,215,${.4 * a})`); rg.addColorStop(1, 'rgba(255,232,160,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(p.x, p.y, r * .5, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(255,250,232,${.8 * a})`;
    for (const an of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) { const rr = an % (Math.PI / 2) ? r * .45 : r; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(an + .2); ctx.beginPath(); ctx.moveTo(-rr, 0); ctx.quadraticCurveTo(0, -rr * .06, rr, 0); ctx.quadraticCurveTo(0, rr * .06, -rr, 0); ctx.fill(); ctx.restore(); }
  }
  ctx.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- subtitles: a vellum speech scroll, fixed at the foot of the frame
function subAt(t) {
  let cur = null, idx = -1; SUBS.forEach((s, i) => { if (t >= s[0] - .25 && t < s[1] + .35) { cur = s; idx = i; } });
  if (!cur) return null;
  const prev = SUBS[idx - 1], next = SUBS[idx + 1];
  const joinedIn = prev && cur[0] - prev[1] < .9, joinedOut = next && next[0] - cur[1] < .9;
  const open = (joinedIn ? 1 : eo(seg(t, cur[0] - .25, cur[0] + .1))) * (joinedOut ? 1 : 1 - ss(seg(t, cur[1] + .05, cur[1] + .35)));
  return { s: cur, open, prev: joinedIn ? prev : null };
}
let BANDW = 0;
function bandWidth(g) { if (!BANDW) { g.font = '700 44px AmiriB'; SUBS.forEach(s => { BANDW = Math.max(BANDW, g.measureText(s[2]).width); }); } return BANDW; }
function drawBanderole(g, t) {
  const A = subAt(t); if (!A || A.open <= 0) return;
  const s = A.s, open = A.open;
  g.setTransform(1, 0, 0, 1, 0, 0);
  const cx = W / 2, cy = 984, hw = (bandWidth(g) / 2 + 60) * open, h = 84;
  for (const sd of [-1, 1]) { const ex = cx + sd * hw; const tail = P2(q => { q.moveTo(ex - sd * 6, cy - h / 2 + 18); q.lineTo(ex + sd * 56, cy - h / 2 + 28); q.lineTo(ex + sd * 34, cy + 4); q.lineTo(ex + sd * 62, cy + h / 2 + 18); q.lineTo(ex - sd * 6, cy + h / 2 - 6); q.closePath(); });
    g.fillStyle = '#d8c69c'; g.fill(tail); rimShade(g, tail, '#a8926a', 8); g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(tail);
    const fold = P2(q => { q.moveTo(ex - sd * 3, cy + h / 2 - 6); q.lineTo(ex - sd * 3, cy + h / 2 + 12); q.lineTo(ex + sd * 22, cy + h / 2 + 2); q.closePath(); }); g.fillStyle = '#8a7552'; g.fill(fold); g.lineWidth = 2; g.stroke(fold); }
  const band = P2(q => { q.moveTo(cx - hw, cy - h / 2); q.bezierCurveTo(cx - hw * .4, cy - h / 2 - 9, cx + hw * .4, cy - h / 2 + 8, cx + hw, cy - h / 2); q.lineTo(cx + hw, cy + h / 2);
    q.bezierCurveTo(cx + hw * .4, cy + h / 2 + 8, cx - hw * .4, cy + h / 2 - 9, cx - hw, cy + h / 2); q.closePath(); });
  g.fillStyle = VELL; g.fill(band); g.save(); g.clip(band); g.globalAlpha = .5; g.fillStyle = g.__sp || (g.__sp = g.createPattern(SPKC, 'repeat')); g.fillRect(cx - hw, cy - h, hw * 2, h * 2); g.restore();
  rimShade(g, band, '#c9b386', 9); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(band);
  g.strokeStyle = 'rgba(255,252,238,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - hw + 12, cy - h / 2 + 7); g.lineTo(cx + hw - 12, cy - h / 2 + 6); g.stroke();
  const write = (S, wipe, alpha) => { g.save(); g.globalAlpha = alpha * clamp((open - .2) / .3); g.clip(band); g.beginPath(); g.rect(cx + hw - hw * 2 * wipe, 0, hw * 2 * wipe, H); g.clip();
    g.font = '700 44px AmiriB'; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#4a2c16'; g.fillText(S[2], cx, cy + 2); g.direction = 'ltr'; g.restore(); };
  if (A.prev && t < s[0]) write(A.prev, 1, 1 - ss(seg(t, s[0] - .25, s[0] - .02)));
  if (t >= s[0]) { const wp = eo(seg(t, s[0], s[0] + .6)); write(s, wp, 1); if (wp >= 1) TX.push({ id: 'sub' + SUBS.indexOf(s), text: s[2], x0: cx - hw, y0: cy - h / 2, x1: cx + hw, y1: cy + h / 2 }); }
}

// ---------------------------------------------------------------- render
function render(tf) {
  tf = clamp(tf, 0, DUR - 1e-4); TX = []; GP = []; const t = WARP(tf);
  const S = stateAt(t);
  resetCtx(FRg); MCg.setTransform(1, 0, 0, 1, 0, 0); MCg.clearRect(0, 0, W, H);
  MK = { g: MCg, pre: new DOMMatrix(), col: '#fff' };
  const M = camMatrix(S.c); setZoom(S.c.z); FRg.setTransform(M);
  S.st.drawLetter = letterLayer(FRg, S.st);
  const out = drawWorld(FRg, S.st);
  drawSpark(FRg, t);
  FRg.setTransform(1, 0, 0, 1, 0, 0); FRg.save(); FRg.globalCompositeOperation = 'multiply'; FRg.globalAlpha = .14; FRg.fillStyle = FRg.createPattern(GRAINC, 'repeat'); FRg.fillRect(0, 0, W, H); FRg.restore();
  MK = null;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(FR, 0, 0);
  // night: the pigments sink toward blue before the touch; they come back after it (the sky stays deep)
  const night = lerp(.42, .12, ss(seg(t, T.touch + .6, T.touch + 3.2)));
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = night; ctx.fillStyle = 'rgb(150,158,206)'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  // the candle warms what is near it
  ctx.setTransform(M); ctx.globalCompositeOperation = 'screen';
  const fl = 1 + .05 * Math.sin(t * 13) + .04 * Math.sin(t * 7.3);
  { const rr = 1500, rg = ctx.createRadialGradient(CANDLE.x, CANDLE.flame, 0, CANDLE.x, CANDLE.flame, rr); rg.addColorStop(0, `rgba(255,186,100,${.34 * fl})`); rg.addColorStop(.35, `rgba(220,140,70,${.13 * fl})`); rg.addColorStop(1, 'rgba(200,130,70,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(CANDLE.x, CANDLE.flame, rr, 0, TAU); ctx.fill(); }
  ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(1, 0, 0, 1, 0, 0);
  const lights = lightsAt(t, S, out.heads);
  glintPass(M, lights, .2);
  glowPass(.55);
  flashes(M, lights);
  ctx.setTransform(M); ctx.globalCompositeOperation = 'lighter';
  { const rr = 70; const rg = ctx.createRadialGradient(CANDLE.x, CANDLE.flame - 10, 0, CANDLE.x, CANDLE.flame - 10, rr); rg.addColorStop(0, 'rgba(255,220,150,.5)'); rg.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(CANDLE.x, CANDLE.flame - 10, rr, 0, TAU); ctx.fill(); }
  ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(1, 0, 0, 1, 0, 0);
  const v = ctx.createRadialGradient(W * .5, H * .45, H * .42, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(14,14,44,.42)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  drawBanderole(ctx, tf);
}

// ---------------------------------------------------------------- sound cues
function buildEvents() {
  const ev = [], E = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, ...o });
  E(T.drop1, 'drip', { v: .5 }); E(T.drop2, 'drip', { v: .6 }); E(T.drop3, 'drip', { v: 1 });
  E(T.flow0, 'flow'); E(T.bole, 'brush'); E(T.gild, 'gild'); E(T.dotLit, 'gold_bell'); E(T.pullOut, 'pull');
  E(15.0, 'track'); E(17.4, 'lift'); E(T.write0, 'write'); E(22.6, 'whoosh'); E(23.7, 'whoosh2');
  E(T.sc1, 'scroll', { i: 0 }); E(T.sc2, 'scroll', { i: 1 }); E(T.sc3, 'scroll', { i: 2 });
  THREADS.forEach((th, i) => { E(th.t0, 'thread', { i }); E(th.t2, 'thread_lay', { i }); });
  E(34.4, 'circle'); E(T.rake, 'rake'); E(T.hush, 'hush'); E(T.spark0, 'spark'); E(T.touch, 'touch');
  E(T.border0, 'border'); E(T.plaque, 'plaque'); E(T.plaque + .5, 'bole'); E(T.gildT, 'gild_title'); E(T.flash, 'title_flash'); E(T.sweep0, 'sweep');
  ev.forEach(e => { e.t = +INV(e.t).toFixed(3); });
  SUBS.forEach((s, i) => E(s[0], 'vo', { i }));
  return ev.sort((a, b) => a.t - b.t);
}

(async () => {
  await Promise.all(['700 132px AmiriB', '400 40px AmiriR'].map(f => document.fonts.load(f, 'اليوم العالمي ص')));
  GOLDC = makeGold(); GOLDF = makeGoldFine(512, 3, 1); GOLDFF = makeGoldFine(1024, 9, 1.6); SPKC = makeSpk(); GRAINC = makeGrain(); PAINTC = makePaint(); VELC = makeVellum();
  buildGlyph(); buildWorld(); buildThreads();
  FR = cnv(W, H); FRg = FR.getContext('2d'); MC = cnv(W, H); MCg = MC.getContext('2d', { willReadFrequently: true }); LT = cnv(W, H); LTg = LT.getContext('2d');
  window.DUR = DUR; window.render = render; window.EV = buildEvents(); window.SUBS = SUBS;
  window.TEXTS = t => { render(t); return TX.map(o => ({ ...o })); };
  render(Q.get('t') ? +Q.get('t') : 9.0); window.READY = true;
})();
