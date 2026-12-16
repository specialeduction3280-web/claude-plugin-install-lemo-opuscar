// Exports the film's subtitle cues (SUBS in film.js) to out/cues.json for core/render/srt.py.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), s = fs.readFileSync(path.join(HERE, 'film.js'), 'utf8');
const code = s.slice(s.indexOf('const VO = '), s.indexOf('// palette'));
const SUBS = new Function(code + '; return SUBS;')();
fs.writeFileSync(path.join(HERE, 'out', 'cues.json'), JSON.stringify(SUBS.map(([t0, t1, text]) => ({ t0, t1, text })), null, 1));
console.log(SUBS.length, 'cues');
