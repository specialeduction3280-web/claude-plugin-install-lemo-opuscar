"""Exports the film's subtitle cues (SUBS in film.js, film clock) to cues.json for core/render/srt.py."""
import re, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(HERE, 'film.js'), encoding='utf-8').read()
block = s[s.index('const SUBS = ['):s.index(']];', s.index('const SUBS = [')) + 3]
cues = [{'t0': float(a), 't1': float(b), 'text': t} for a, b, t in re.findall(r"\[([\d.]+), ([\d.]+), '([^']*)'\]", block)]
json.dump(cues, open(os.path.join(HERE, 'out', 'cues.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(cues), 'cues')
