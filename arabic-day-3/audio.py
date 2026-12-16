"""Score, foley and voice for العربية لغتي (International Arabic Language Day, for the student Massa Ahmed Badreddine). Writes out/mix.wav.
Run from the library root after the page's cues are exported (node core/render/events.mjs <project>).
Music: D aeolian (close to maqam Nahawand), 76 bpm: harp, an oud-like plucked string (Karplus-Strong), a plain violin, frame drum while
the students come in, bells when the letters join; the ending turns to D major. Foley: pen and paper for writing, soft ticks for cells,
a whoosh when the cards lift. Voice: Microsoft ar-SA-HamedNeural (out/vo/*.wav), about 10 dB over the music by RMS."""
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
import numpy as np, soundfile as sf, soxr
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from core.audio import sampler as S, sfx as X, pluck as P
from core.audio.sfx import SR, add, limit, noise, bp, lp, hp, env_exp, t_, norm, whoosh, brown, compress

X._rng = np.random.default_rng(31); S.seed(31); R = np.random.default_rng(9)
EV = json.load(open(os.path.join(HERE, 'events.json')))
DUR = float(EV['dur']); N = int(round(DUR * SR)); ev = EV['ev']
at = lambda typ: [e['t'] for e in ev if e['type'] == typ]
one = lambda typ: at(typ)[0]
PAD = SR * 8
mus = np.zeros((N + PAD, 2), np.float32); fx = np.zeros((N + PAD, 2), np.float32); amb = np.zeros((N + PAD, 2), np.float32)
USED = set()
def Sn(inst, note, t, dur, v, pan=0, g=1.0, **kw): USED.add(inst); add(mus, S.note(inst, note, dur, v, **kw), t, g, pan)
def Hit(inst, var, t, v, pan=0, g=1.0): USED.add(inst); add(mus, S.hit(inst, var, v), t, g, pan)
def Oud(note, t, dur, v, pan=-.15, g=1.0): add(mus, P.pluck('nylon_guitar', note, dur, v, pos=.11, bright=.65, t60=1.8), t, g, pan)
BEAT = 60 / 76

# ---------------------------------------------------------------- foley
def pen(d=2.0, v=1.0):   # a reed pen on paper: scratchy strokes
    tm = t_(d); x = bp(noise(d), 2000, 7000) * (.35 + .65 * np.abs(np.sin(tm * 9 + np.sin(tm * 3)))) * np.minimum(1, tm / .1) * np.minimum(1, (d - tm) / .3)
    return norm(x) * v
def tick(v=1.0):   # a card set down on a desk
    d = .07; return norm(bp(noise(d), 600, 4000) * env_exp(d, .008) + np.sin(2 * np.pi * 900 * t_(d)) * env_exp(d, .01) * .5) * v
def paper(d=.5, v=1.0):
    tm = t_(d); return norm(bp(noise(d), 1200, 6000) * (.6 + .4 * np.abs(np.sin(tm * 60))) * np.sin(np.pi * tm / d) ** .7) * v
for t in at('write'): add(fx, pen(1.8), t, .05, -.1)
for t in at('tick'): add(fx, tick(.6 + .4 * R.random()), t, .05, R.uniform(-.4, .4))
for t in at('pop') + at('photo'): add(fx, paper(.5), t, .06, R.uniform(-.3, .3))
add(fx, whoosh(1.2), one('whoosh'), .06, 0)
add(amb, norm(hp(lp(brown(DUR + 8), 300), 60))[:N + PAD], 0, .03, 0)   # a quiet room

# ---------------------------------------------------------------- music
stud0 = at('photo')[0]; lift = one('whoosh')
CH = [['D3', 'A3', 'D4', 'F4'], ['Bb2', 'F3', 'Bb3', 'D4'], ['C3', 'G3', 'C4', 'E4'], ['A2', 'E3', 'A3', 'C#4']]
# harp arpeggios throughout, one chord per bar
k = 0; t = 1.0
while t < DUR - 14:
    c = CH[k % 4]
    for j, n in enumerate(c + c[2:0:-1]): Sn('harp', n, t + j * BEAT * .66, BEAT * 3, .3 + .05 * (j == 0), -.2 + j * .08, .26)
    t += BEAT * 4; k += 1
# opening: a held violin under the title and the verses
Sn('violin', 'D4', 1.0, 9.0, .26, .1, .26, attack=1.5); Sn('violin', 'A4', 10.0, 9.0, .24, .1, .24, attack=1.5)
Sn('hand_chimes', 'A5', 10.6, 3, .4, .2, .25)
# oud tune over the alphabet and the roots
TUNE = [('A4', 1), ('G4', .5), ('F4', .5), ('E4', 1), ('D4', 1), ('F4', 1), ('E4', .5), ('D4', .5), ('C4', 1), ('D4', 1),
        ('D4', .5), ('E4', .5), ('F4', 1), ('G4', .5), ('A4', .5), ('Bb4', 1), ('A4', 1), ('G4', .5), ('F4', .5), ('E4', 1), ('D4', 2)]
t = 20.2
while t < 44.0:
    for n, bt in TUNE:
        if t > 44.0: break
        Oud(n, t, bt * BEAT * 1.6, .5, -.2, .36); t += bt * BEAT
# students: a light frame drum walking beat; each card that rises rings a glockenspiel note, a step higher
for kk, t in enumerate(np.arange(stud0, lift - .2, BEAT)):
    if kk % 4 == 0: Hit('frame_drum', 'large', t, .5, -.05, .38)
    elif kk % 4 == 2: Hit('frame_drum', 'large', t, .38, -.05, .3)
    Hit('frame_drum', 'small', t + BEAT / 2, .28, .15, .2)
UP = ['D5', 'E5', 'F5', 'G5', 'A5', 'Bb5', 'C6', 'D6', 'E6']
for i, t in enumerate(at('card')): Sn('glockenspiel', UP[i], t, 1.0, .3, (i % 2) * .4 - .2, .1)
for i, t in enumerate(at('tick')[28:]): Sn('glockenspiel', UP[i % 9], t, .6, .2, 0, .06)   # «حرفًا، فمقطعًا…» pulse
Sn('violin', 'F4', stud0 + 8, 10, .22, .15, .22, attack=1.5); Sn('violin', 'A4', stud0 + 18, 11, .22, .15, .22, attack=1.5)
# the join: bells and a D-major spread
jt = at('bell')[2]   # the moment the cards become one word
Hit('frame_drum', 'large', jt, .8, 0, .6); Sn('tubular_bells', 'D4', jt, 5, .5, -.2, .3)
for kk, n in enumerate(['D6', 'A5', 'F#5', 'D5', 'A5', 'D6', 'F#6', 'A6']): Sn('hand_chimes', n, jt + .05 + kk * .15, 2.5, .42, (kk % 3 - 1) * .4, .2)
for kk, n in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5']): Sn('harp', n, jt + kk * .07, 3.5, .45, -.1 + kk * .04, .28)
Sn('violin', 'F#4', jt + .3, 14, .26, .1, .3, attack=1.0); Sn('violin', 'A4', jt + 10, 14, .22, -.1, .22, attack=1.5)
t = jt + 4.0
for n, bt in [('D5', 1), ('C#5', .5), ('B4', .5), ('A4', 1), ('G4', 1), ('F#4', 1), ('E4', 1), ('D4', 2)] * 2: Oud(n, t, bt * BEAT * 1.6, .5, -.2, .34); t += bt * BEAT
# ending: D major under the credit
e0 = DUR - 13
for kk, n in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5']): Sn('harp', n, e0 + kk * .25, 5.0, .38, -.3 + kk * .1, .26)
Sn('violin', 'D4', e0 + .5, 11, .24, .1, .26, attack=1.5)
Sn('hand_chimes', 'D6', e0 + 3.4, 3, .4, .1, .25)
Sn('harp', 'D3', DUR - 5.5, 5.0, .4, 0, .3); Sn('harp', 'A3', DUR - 5.4, 5.0, .35, 0, .25); Sn('harp', 'F#4', DUR - 5.3, 5.0, .35, 0, .25)

# ---------------------------------------------------------------- voice
L = json.load(open(os.path.join(HERE, 'lines.json')))
voice = np.zeros(N + PAD)
for l, t in zip(L, at('vo')):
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
mrms = np.sqrt((mus[act > .5] ** 2).mean()); mus *= (.12 / 10 ** (10.5 / 20)) / mrms
fx *= 1.8; amb *= 1.5
print('voice over music while speaking (dB):', round(20 * np.log10(.12 / np.sqrt((mus[act > .5] ** 2).mean())), 1))
mix = (mus + fx + amb + np.stack([voice, voice], 1))[:N]
for c_ in range(2): mix[:, c_] = hp(mix[:, c_], 40)
fade = np.clip((DUR - t_(DUR)[:N]) / 2.0, 0, 1) ** 1.3; mix *= fade[:, None]
mix[:int(.003 * SR)] *= np.linspace(0, 1, int(.003 * SR))[:, None]
mix = np.stack([compress(mix[:, 0], thr=.35, ratio=2.2), compress(mix[:, 1], thr=.35, ratio=2.2)], 1)
mix = np.stack([limit(mix[:, 0]), limit(mix[:, 1])], 1).astype(np.float32)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix, SR)
open(os.path.join(HERE, 'out', 'instruments.txt'), 'w').write('\n'.join(S.credits(sorted(USED))))
print('mix.wav', round(len(mix) / SR, 3), 's  peak', round(float(np.abs(mix).max()), 3), ' instruments:', ', '.join(sorted(USED)))
