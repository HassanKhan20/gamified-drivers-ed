// Numbers used in docs/application-packet: chapters, minute floors, questions and
// measured content time per module. Method (Specification 02 §7): words of all
// instructional text (chapter title included) / 180 wpm + 1.5 min per knowledge-check question + required
// video length. Checkpoints count the module key-point review they display.
//   node scripts/packet_numbers.js [path/to/curriculum.js]
const path = require('path');
global.window = {};
require(path.resolve((require.main === module && process.argv[2]) || path.join(__dirname, '../frontend/scripts/curriculum.js')));
const C = global.window.APEX_CURRICULUM;

const words = s => String(s || '').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
const deep = v => v == null ? 0
  : typeof v === 'string' ? words(v)
  : Array.isArray(v) ? v.reduce((n, x) => n + deep(x), 0)
  : typeof v === 'object' ? Object.values(v).reduce((n, x) => n + deep(x), 0) : 0;

function measure(m, ch) {
  if (ch.type === 'checkpoint') {
    return { w: words(ch.title) + m.chapters.reduce((n, c) => n + deep(c.keyPoints), 0), q: 0, v: 0 };
  }
  const w = words(ch.title) + deep(ch.body) + deep(ch.keyPoints) + deep(ch.worked) + deep(ch.miniScenario)
    + deep(ch.scene && ch.scene.description) + deep((ch.options || []).map(o => o.text))
    + Object.values(ch.consequences || {}).reduce((n, c) => n + words(c.title) + words(c.body), 0)
    + (ch.rule ? deep(ch.rule.body) + deep(ch.rule.stat && ch.rule.stat.body) : 0);
  const v = [].concat(ch.media || []).reduce((n, x) => n + (x.durationSec || 0), 0) / 60;
  return { w, q: (ch.quiz || []).length, v };
}

if (require.main === module) {
  const tot = { ch: 0, f: 0, q: 0, t: 0 };
  for (const m of C.modules) {
    const r = m.chapters.map(ch => measure(m, ch));
    const f = m.chapters.reduce((n, c) => n + c.minutes, 0);
    const q = r.reduce((n, x) => n + x.q, 0);
    const t = r.reduce((n, x) => n + x.w / 180 + x.q * 1.5 + x.v, 0);
    console.log([m.num, m.chapters.length, f, q, t.toFixed(1)].join('\t'));
    tot.ch += m.chapters.length; tot.f += f; tot.q += q; tot.t += t;
  }
  console.log(['total', tot.ch, tot.f, tot.q, tot.t.toFixed(1)].join('\t'));
}
module.exports = { C, measure };
