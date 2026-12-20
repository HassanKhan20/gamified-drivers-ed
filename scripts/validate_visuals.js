// Checks the teen course visuals (frontend/scripts/teen/visuals_1..4.js):
// every non-checkpoint chapter has bilingual section headings, at least two
// figures and at least five practice pairs; indexes are in range; figures
// exist, draw in both languages and use only known icons and CSS classes.
//
// Run: node scripts/validate_visuals.js        (all chapters)
//      node scripts/validate_visuals.js 2      (only the chapters of visuals_2.js)
const fs = require('fs');
const path = require('path');
const FRONT = path.join(__dirname, '..', 'frontend');
const S = p => path.join(FRONT, 'scripts', p);

global.window = global;
['curriculum.js', 'curriculum_es.js', 'adult/figures.js', 'teen/visuals.js'].forEach(p => require(S(p)));
const PARTS = [
  '1.1 1.2 1.3 1.4 1.6 1.7 1.8 1.9 1.10 1.11 1.12 1.13 1.14 1.15',
  '2.1 2.2 2.3 2.5 3.1 3.2 3.3 4.1 4.2 4.3 4.4 5.1 5.2 5.3 5.4 5.6',
  '6.1 6.2 6.3 6.4 6.6 7.1 7.2 7.3 8.1 8.2 8.3 8.4 9.1 9.2 9.3 9.4',
  '10.1 10.2 10.3 11.1 11.2 11.3 11.4 11.6 11.7 12.1 12.2 12.4 12.5 12.6',
].map(s => s.split(' '));
const only = process.argv[2] ? +process.argv[2] : 0;
const files = [1, 2, 3, 4].filter(n => !only || n === only);

const errors = [];
const err = (id, msg) => errors.push(`${id}: ${msg}`);
const stock = new Set(GLFigures.kinds());
const C = APEX_CURRICULUM, ES = APEX_CURRICULUM_ES;
const css = fs.readFileSync(path.join(FRONT, 'styles', 'figures.css'), 'utf8') + fs.readFileSync(path.join(FRONT, 'styles', 'app.css'), 'utf8');
const classes = new Set([...css.matchAll(/\.([a-zA-Z][\w-]*)/g)].map(m => m[1]));
const icons = new Set(fs.readdirSync(path.join(FRONT, 'img', 'icons')).map(f => f.replace(/\.svg$/, '')));
const words = s => s.split(/\s+/).filter(Boolean).length;
const plain = h => h.replace(/<[^>]+>/g, ' ');

const owner = {};
for (const n of files) {
  const file = S(`teen/visuals_${n}.js`);
  if (!fs.existsSync(file)) { errors.push(`visuals_${n}.js is missing`); continue; }
  const src = fs.readFileSync(file, 'utf8');
  if (/#[0-9a-f]{3}(?:[0-9a-f]{3})?\b(?![^'"]*<\/)/i.test(src.replace(/&#\d+;/g, '')) || /rgba?\(|hsl\(|style=/.test(src)) errors.push(`visuals_${n}.js: hard-coded colour or inline style`);
  const before = new Set(GLVisuals.ids());
  require(file);
  for (const id of GLVisuals.ids()) if (!before.has(id)) {
    owner[id] = n;
    if (!PARTS[n - 1].includes(id)) err(id, `does not belong in visuals_${n}.js`);
  }
}

const pair = (id, what, v) => {
  if (!Array.isArray(v) || v.length !== 2 || !v.every(x => typeof x === 'string' && x.trim())) { err(id, `${what}: needs [English, Spanish]`); return false; }
  return true;
};
const expected = C.allChapters.filter(c => c.type !== 'checkpoint').map(c => c.id);
for (const id of PARTS.flat()) if (!expected.includes(id)) err(id, 'in PARTS but not a chapter');
for (const id of expected) if (!PARTS.flat().includes(id)) err(id, 'missing from PARTS');

const used = new Set();
for (const n of files) for (const id of PARTS[n - 1]) {
  const c = C.byId(id), e = GLVisuals.get(id);
  if (!owner[id]) { err(id, 'no visuals'); continue; }
  const body = c.body || [], bodyEs = (ES[id] || {}).body || [];
  if (body.length !== bodyEs.length) err(id, `body length differs: EN ${body.length}, ES ${bodyEs.length}`);
  const long = body.join(' ').length > 2500;
  const s = e.s || [], f = e.f || [], m = e.m || [];
  if (s.length < Math.min(2, body.length)) err(id, `${s.length} headings, need at least 2`);
  s.forEach((x, i) => {
    if (!(x.at >= 0 && x.at < body.length)) err(id, `heading at ${x.at} out of range 0-${body.length - 1}`);
    if (i && x.at <= s[i - 1].at) err(id, `headings out of order at ${x.at}`);
    if (pair(id, `heading at ${x.at}`, x.t)) x.t.forEach(t => { if (words(t) > 9) err(id, `heading longer than 9 words: ${t}`); });
  });
  if (f.length < 2) err(id, `${f.length} figures, need at least 2`);
  if (long && f.length < 3) err(id, `${f.length} figures, a long chapter needs at least 3`);
  f.forEach(x => {
    if (!(x.after >= 0 && x.after < body.length)) err(id, `figure after ${x.after} out of range 0-${body.length - 1}`);
    if (!GLFigures.has(x.kind)) err(id, `unknown figure ${x.kind}`);
    else used.add(x.kind);
  });
  if (new Set(f.map(x => x.kind)).size !== f.length) err(id, 'the same figure twice');
  if (m.length < 5) err(id, `${m.length} practice pairs, need at least 5`);
  m.forEach((p, i) => {
    if (!Array.isArray(p) || p.length !== 2) return err(id, `pair ${i} is not [term, meaning]`);
    if (pair(id, `pair ${i} term`, p[0])) p[0].forEach(t => { if (words(t) > 8) err(id, `pair ${i} term over 8 words: ${t}`); });
    if (pair(id, `pair ${i} meaning`, p[1])) p[1].forEach(t => { if (words(t) > 18) err(id, `pair ${i} meaning over 18 words: ${t}`); });
  });
  [0, 1].forEach(l => [0, 1].forEach(side => {
    const v = m.filter(p => Array.isArray(p) && Array.isArray(p[side])).map(p => String(p[side][l]).toLowerCase().trim());
    if (new Set(v).size !== v.length) err(id, 'two practice pairs share the same text');
  }));
}

for (const kind of GLFigures.kinds().filter(k => !stock.has(k))) {
  if (!used.has(kind)) err(kind, 'figure defined but not used');
  let out;
  try { out = ['en', 'es'].map(l => GLFigures.render(kind, l)); } catch (x) { err(kind, 'does not draw: ' + x.message); continue; }
  out.forEach((h, i) => {
    if (/undefined|NaN|\[object/.test(h)) err(kind, `${i ? 'ES' : 'EN'} output contains undefined/NaN`);
    for (const x of h.matchAll(/data-icon="([^"]*)"/g)) if (!icons.has(x[1])) err(kind, `unknown icon ${x[1]}`);
    for (const x of h.matchAll(/class="([^"]*)"/g)) x[1].split(/\s+/).forEach(k => { if (k && k !== 'fg-svg' && !classes.has(k)) err(kind, `unknown CSS class ${k}`); });
    if (!/<figcaption>[^<]{10,}/.test(h)) err(kind, 'no caption');
  });
  if (plain(out[0]) === plain(out[1])) err(kind, 'English and Spanish are identical');
}
for (const kind of used) if (['course-map', 'license-path'].includes(kind)) err(kind, 'this figure describes the adult course');

if (errors.length) { console.log([...new Set(errors)].map(x => '✗ ' + x).join('\n')); console.log(`\nFAIL: ${new Set(errors).size} problems`); process.exit(1); }
console.log(`PASS: ${Object.keys(owner).length} chapters, ${used.size} different figures`);
