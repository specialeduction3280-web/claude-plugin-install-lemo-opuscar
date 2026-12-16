"""Score, foley and voice for حياة الحرف (International Arabic Language Day). Writes out/mix.wav (48 kHz stereo, the film's length).
Run from the library root after the page's cues are exported (node core/render/events.mjs <project>).
Music: D aeolian (close to maqam Nahawand), 72 bpm: a plucked oud-like string (Karplus-Strong), harp, a plain solo violin for the bowed fiddle,
frame drum, recorder; bells for gold. The touch lands on the fullest bar; the ending turns to D major (a Picardy third).
Foley: ink drips and the run of wet ink, brush and gilding, stylus taps, paper scrolls, the candle. Voice: Microsoft ar-SA-HamedNeural
(out/vo/*.wav), compressed, about 10 dB over the music by RMS; the music gives way in 300 Hz-4 kHz while he speaks."""
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
import numpy as np, soundfile as sf, soxr
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from core.audio import sampler as S, sfx as X, pluck as P
from core.audio.sfx import SR, add, limit, noise, bp, lp, hp, env_exp, t_, norm, whoosh, brown, compress

X._rng = np.random.default_rng(21); S.seed(21); R = np.random.default_rng(8)
EV = json.load(open(os.path.join(HERE, 'events.json')))
DUR = float(EV['dur']); N = int(round(DUR * SR)); ev = EV['ev']
at = lambda typ: [e['t'] for e in ev if e['type'] == typ]
one = lambda typ: at(typ)[0]
PAD = SR * 8
mus = np.zeros((N + PAD, 2), np.float32); fx = np.zeros((N + PAD, 2), np.float32); amb = np.zeros((N + PAD, 2), np.float32)
USED = set()
def Sn(inst, note, t, dur, v, pan=0, g=1.0, buf=None, **kw): USED.add(inst); add(mus if buf is None else buf, S.note(inst, note, dur, v, **kw), t, g, pan)
def Hit(inst, var, t, v, pan=0, g=1.0, buf=None): USED.add(inst); add(mus if buf is None else buf, S.hit(inst, var, v), t, g, pan)
def Oud(note, t, dur, v, pan=-.15, g=1.0, **kw): add(mus, P.pluck('nylon_guitar', note, dur, v, pos=.11, bright=.65, t60=1.8, **kw), t, g, pan)
BEAT = 60 / 72

# ---------------------------------------------------------------- foley
def drip(v=1.0):   # a drop landing on vellum: a short falling 'plip' and a soft wet tick
    d = .28; tm = t_(d); f = 1400 * np.exp(-tm * 14) + 500
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .035) * .6 + bp(noise(d), 1800, 7000) * env_exp(d, .006) * .5
    return norm(x) * v
def wetrun(d=4.5, v=1.0):   # ink running into the strokes: a quiet, slowly moving wet hiss
    tm = t_(d); x = bp(noise(d), 900, 4000) * (.5 + .5 * np.sin(2 * np.pi * .7 * tm) ** 2) * np.sin(np.pi * tm / d) ** .8
    return norm(lp(x, 3000)) * v
def brush(d=.3, v=1.0):
    tm = t_(d); return norm(bp(noise(d), 2500, 9000) * np.sin(np.pi * tm / d) ** 1.2 * (.7 + .3 * np.sin(tm * 160))) * v
def shimmer(d=1.2, v=1.0):
    tm = t_(d); return norm(bp(noise(d), 5000, 11000) * np.sin(np.pi * tm / d) ** 2) * v
def tap(v=1.0):   # a stylus on glass
    d = .05; return norm(bp(noise(d), 2500, 8000) * env_exp(d, .004) + np.sin(2 * np.pi * 3100 * t_(d)) * env_exp(d, .006) * .4) * v
def paper(d=.7, v=1.0):   # a scroll unrolling
    tm = t_(d); x = bp(noise(d), 1200, 6000) * (.6 + .4 * np.abs(np.sin(tm * 60))) * np.sin(np.pi * tm / d) ** .7
    return norm(x) * v
def flame(d, v=1.0):
    tm = t_(d); x = lp(noise(d), 700) * .5
    for c in R.uniform(0, d, int(d * 3)): i = int(c * SR); k = np.exp(-np.arange(600) / 60) * R.uniform(.3, 1); x[i:i + 600] += (hp(noise(600 / SR), 2500) * k)[:len(x) - i]
    return norm(x * np.minimum(1, tm / .5) * np.minimum(1, (d - tm) / .8)) * v
def bird(v=1.0):   # a far courtyard bird: two quick upward chirps
    d = .32; tm = t_(d); out = np.zeros(len(tm))
    for s0 in (0, .14):
        m = (tm >= s0) & (tm < s0 + .09); u = (tm[m] - s0) / .09; f = 3200 + 1600 * u
        out[m] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u)
    return norm(out) * v
def fizz(d=1.0, v=1.0):   # the spark travelling
    tm = t_(d); return norm(bp(noise(d), 4000, 12000) * (.4 + .6 * np.abs(np.sin(tm * 90))) * np.sin(np.pi * tm / d) ** .6) * v

room = hp(lp(brown(DUR + 8), 300), 60) * .25
add(amb, norm(room)[:N + PAD], 0, .04, 0)
add(amb, flame(DUR), 0, .02, .5)   # the candle is always there, at the right
d1, d2, d3 = at('drip')
for t, v in zip(at('drip'), [.55, .65, 1.0]): add(fx, drip(v), t, .32, .05)
add(fx, wetrun(4.8), one('flow'), .07, .1)
add(fx, brush(.4), one('brush'), .12, .2); add(fx, shimmer(1.0), one('gild'), .05, .2)
for typ, d in [('pull', 1.6), ('track', 1.4), ('whoosh', .9), ('whoosh2', .9)]: add(fx, whoosh(d), one(typ), .05, 0)
w0 = one('write'); w1 = w0 + 3.2
for k, t in enumerate(np.arange(w0 + .1, w1, .21)): add(fx, tap(.6 + .4 * R.random()), t + R.uniform(-.03, .03), .1, -.2)
for t in at('scroll'): add(fx, paper(.8), t, .09, .3)
# courtyard air from just before the youth (a J-cut) until the threads begin
tr = one('track'); th0 = at('thread')[0]
air = norm(bp(brown(th0 - tr + 1.5), 200, 1500)) * np.minimum(1, t_(th0 - tr + 1.5) / 1.2) * np.minimum(1, (th0 - tr + 1.5 - t_(th0 - tr + 1.5)) / 1.5)
add(amb, air, tr - 1.0, .05, 0)
for t in [tr + 2.2, tr + 6.8, tr + 11.0, tr + 14.5]: add(amb, bird(), t, .025, R.uniform(-.6, .6))
for t in at('thread'): add(fx, shimmer(1.0), t, .025, R.uniform(-.5, .5))
sp = one('spark'); tc = one('touch')
add(fx, fizz(tc - sp), sp, .06, .3)
add(fx, whoosh(1.4), tc, .07, 0)
add(fx, shimmer(2.5), one('border'), .04, 0)
add(fx, brush(.6), one('bole'), .12, 0); add(fx, shimmer(1.4), one('gild_title'), .06, 0)
add(fx, shimmer(4.0), one('sweep'), .035, 0)

# ---------------------------------------------------------------- music
pull = one('pull')
# A: one held fiddle note when the drop lands; an oud figure answering the strokes; a bell when the gold dot lights
Sn('violin', 'D4', d3, pull - d3 + 1.0, .28, -.1, .3, attack=1.2)
Sn('violin', 'A4', d3 + 4.0, pull - d3 - 3.0, .22, .15, .18, attack=1.5)
for j, (n, dt) in enumerate([('D3', 0), ('A3', .55), ('D4', 1.1), ('F4', 1.9), ('E4', 2.45), ('D4', 3.0), ('C4', 3.8), ('D4', 4.6)]): Oud(n, one('flow') + .4 + dt, 1.6, .5, -.2, .32)
Sn('hand_chimes', 'A5', one('gold_bell'), 3.0, .5, .25, .35); Sn('glockenspiel', 'D6', one('gold_bell') + .02, 1.5, .3, .25, .1)
Sn('harp', 'D3', pull, 3, .4, 0, .3); Sn('harp', 'A3', pull + .3, 3, .35, .1, .25); Sn('harp', 'F4', pull + .6, 3, .35, .2, .25)
# B: frame drum enters with the push to the present; an oud tune, the recorder doubles it on the fourth line
b0 = tr - .4; nb = int((th0 - b0) / BEAT)
for k in range(nb):
    t = b0 + k * BEAT; bar = k % 4
    if bar == 0: Hit('frame_drum', 'large', t, .62, -.05, .5)
    elif bar == 2: Hit('frame_drum', 'large', t, .45, -.05, .38)
    Hit('frame_drum', 'small', t + BEAT / 2, .35, .15, .25)
    if bar == 3: Hit('frame_drum', 'small', t + BEAT * .75, .28, .15, .2)
TUNE = [('A4', 1), ('G4', .5), ('F4', .5), ('E4', 1), ('D4', 1), ('F4', 1), ('E4', .5), ('D4', .5), ('C4', 1), ('D4', 1),
        ('D4', .5), ('E4', .5), ('F4', 1), ('G4', .5), ('A4', .5), ('Bb4', 1), ('A4', 1), ('G4', .5), ('F4', .5), ('E4', 1), ('D4', 2)]
t = b0 + BEAT * 2; rec0 = at('vo')[4]
while t < th0 - 1.0:
    for n, bt in TUNE:
        if t > th0 - 1.0: break
        Oud(n, t, bt * BEAT * 1.6, .55, -.2, .42)
        if t > rec0: Sn('recorder', n.replace('4', '5'), t, bt * BEAT * .95, .4, .25, .16)
        t += bt * BEAT
for k in range(int((th0 - b0) / (BEAT * 4))): Sn('harp', ['D3', 'Bb2', 'C3', 'A2'][k % 4], b0 + k * BEAT * 4, BEAT * 4, .35, 0, .3)
# C: the drum becomes a heartbeat; the fiddle rises; each thread laid rings a bell, a step higher; then one held note
hush = one('hush')
for t in np.arange(th0, hush - .3, BEAT * 2): Hit('frame_drum', 'large_muted', t, .5, 0, .35); Hit('frame_drum', 'large_muted', t + .28, .3, 0, .25)
for n, t0, d in [('D5', th0, 3.2), ('F5', th0 + 3.0, 2.6), ('A5', th0 + 5.4, 2.6), ('G5', th0 + 7.8, hush - th0 - 7.8)]: Sn('violin', n, t0, d, .32, .1, .3, attack=.5)
UP = ['D6', 'E6', 'F6', 'G6', 'A6', 'Bb6', 'C7', 'D7']
for i, t in enumerate(at('thread_lay')): Sn('glockenspiel', UP[i % 8], t, .8, .28 + .01 * i, (i % 2) * .4 - .2, .08)
Sn('hand_chimes', 'A4', one('circle'), 3, .4, 0, .25)
Sn('violin', 'A4', hush, tc - hush + .2, .3, 0, .3, attack=.3)   # the one held note
# D: the touch, the fullest bar
Hit('frame_drum', 'large', tc, .9, 0, .7); Sn('tubular_bells', 'D4', tc, 5, .55, -.2, .35)
for k, n in enumerate(['D6', 'A5', 'F5', 'D5', 'A5', 'D6', 'F6', 'A6']): Sn('hand_chimes', n, tc + .05 + k * .16, 2.5, .45, (k % 3 - 1) * .4, .22)
for k, n in enumerate(['D3', 'A3', 'D4', 'F4', 'A4', 'D5', 'F5', 'A5']): Sn('harp', n, tc + k * .07, 3.5, .5, -.1 + k * .03, .3)
for n in ['D3', 'A3', 'D4', 'F4']: Oud(n, tc, 3, .6, 0, .25)
Sn('violin', 'D5', tc, 4.5, .42, .1, .4, attack=.2)
for k in range(1, 6):
    t = tc + k * BEAT * 2; Hit('frame_drum', 'large', t, .55, 0, .4); Hit('frame_drum', 'small', t + BEAT, .35, .1, .25)
t = tc + BEAT * 2
for n, bt in [('D5', 1), ('C5', .5), ('Bb4', .5), ('A4', 1), ('G4', 1), ('F4', 1), ('E4', 1), ('D4', 2)]: Oud(n, t, bt * BEAT * 1.6, .55, -.2, .4); t += bt * BEAT
# E: the tail; D major under the title (Picardy third); a bell when the title is gilded
bd = one('border')
for n, v in [('D3', .4), ('A3', .35), ('F#4', .35), ('D4', .3)]: Sn('harp', n, bd, 6, v, 0, .3)
Sn('violin', 'F#4', bd + .5, 7.0, .28, .15, .3, attack=1.2); Sn('violin', 'A4', bd + 4.0, DUR - bd - 4.0, .24, -.1, .22, attack=1.5)
for k, n in enumerate(['D4', 'F#4', 'A4', 'D5', 'A4', 'F#4', 'E4', 'D4']): Oud(n, bd + 1.0 + k * BEAT * .75, 2.2, .45, -.2, .32)
gt = one('gild_title'); fl = one('title_flash')
Sn('hand_chimes', 'D6', gt + .2, 3, .5, .1, .3); Sn('tubular_bells', 'D4', fl, 6, .4, -.1, .3); Sn('hand_chimes', 'F#5', fl + .05, 3, .35, .3, .2)
for k, n in enumerate(['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6']): Sn('harp', n, one('sweep') + k * .22, 4.0, .38, -.3 + k * .1, .26)
Sn('harp', 'D3', DUR - 5.5, 5.0, .4, 0, .3); Sn('harp', 'A3', DUR - 5.4, 5.0, .35, 0, .25); Sn('harp', 'F#4', DUR - 5.3, 5.0, .35, 0, .25)

# ---------------------------------------------------------------- voice
L = json.load(open(os.path.join(HERE, 'lines.json'))); VO = at('vo')
voice = np.zeros(N + PAD)
for l, t in zip(L, VO):
    x, sr = sf.read(os.path.join(HERE, 'out', 'vo', l['id'] + '.wav'), dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    x = hp(soxr.resample(x, sr, SR), 80); s = int(t * SR); voice[s:s + len(x)] += x
voice = compress(voice, thr=.12, ratio=3.0, att=.003, rel=.12)
act = maximum_filter1d((np.abs(voice) > .01).astype(float), size=int(.25 * SR)); act = uniform_filter1d(act, size=int(.12 * SR))
vr = np.sqrt((voice[act > .5] ** 2).mean()); voice *= .12 / vr

# ---------------------------------------------------------------- mix
mus = S.room(mus, size=.55, mix=.24); fx = S.room(fx, size=.3, mix=.1)
for ch in range(2):
    mid = bp(mus[:, ch], 300, 4000, 2); mus[:, ch] = (mus[:, ch] - .35 * mid * act) * (1 - .2 * act)
    fx[:, ch] *= 1 - .2 * act
mrms = np.sqrt((mus[act > .5] ** 2).mean()); mus *= (.12 / 10 ** (10.5 / 20)) / mrms   # music ~10 dB under the voice while he speaks
fx *= 1.8; amb *= 1.5
mrms = np.sqrt((mus[act > .5] ** 2).mean())
print('voice over music while speaking (dB):', round(20 * np.log10(.12 / mrms), 1))
mix = (mus + fx + amb + np.stack([voice, voice], 1))[:N]
for c_ in range(2): mix[:, c_] = hp(mix[:, c_], 40)
fade = np.clip((DUR - t_(DUR)[:N]) / 2.0, 0, 1) ** 1.3; mix *= fade[:, None]
mix[:int(.003 * SR)] *= np.linspace(0, 1, int(.003 * SR))[:, None]
mix = np.stack([compress(mix[:, 0], thr=.35, ratio=2.2), compress(mix[:, 1], thr=.35, ratio=2.2)], 1)
mix = np.stack([limit(mix[:, 0]), limit(mix[:, 1])], 1).astype(np.float32)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix, SR)
open(os.path.join(HERE, 'out', 'instruments.txt'), 'w').write('\n'.join(S.credits(sorted(USED))))
# band energy check: 20-120 Hz against the rest
spec = np.abs(np.fft.rfft(mix[:, 0])) ** 2; fr = np.fft.rfftfreq(len(mix), 1 / SR)
lo = spec[(fr > 20) & (fr < 120)].sum(); rest = spec[(fr >= 120) & (fr < 8000)].sum()
print('low band vs rest (dB):', round(10 * np.log10(lo / rest), 1))
print('mix.wav', round(len(mix) / SR, 3), 's  peak', round(float(np.abs(mix).max()), 3), ' instruments:', ', '.join(sorted(USED)))
