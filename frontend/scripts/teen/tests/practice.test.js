// node --test frontend/scripts/teen/tests/*.test.js
const test = require('node:test');
const assert = require('node:assert');
global.window = {};
require('../visuals.js');
const { order, rightOf, randomStops } = require('../practice.js');
const [TOP, RIGHT, BOTTOM, LEFT] = [0, 1, 2, 3];

test('each driver’s right-hand approach', () => {
  // From the top you head down: your right hand points to the left of the page.
  assert.deepStrictEqual([TOP, RIGHT, BOTTOM, LEFT].map(rightOf), [LEFT, TOP, RIGHT, BOTTOM]);
});

test('first to stop goes first', () => {
  assert.deepStrictEqual(order({ [TOP]: 3, [RIGHT]: 1, [BOTTOM]: 2 }), [RIGHT, BOTTOM, TOP]);
});

test('same time: the driver on the left yields to the driver on the right', () => {
  assert.deepStrictEqual(order({ [BOTTOM]: 1, [RIGHT]: 1 }), [RIGHT, BOTTOM]);
  assert.deepStrictEqual(order({ [TOP]: 1, [RIGHT]: 1, [LEFT]: 1 }), [LEFT, TOP, RIGHT]);
});

test('ties with no single legal answer are never used', () => {
  assert.strictEqual(order({ [TOP]: 1, [BOTTOM]: 1 }), null);                        // facing each other
  assert.strictEqual(order({ [TOP]: 1, [RIGHT]: 1, [BOTTOM]: 1, [LEFT]: 1 }), null); // four-way tie
  for (let i = 0; i < 500; i++) {
    const s = randomStops(), o = order(s);
    assert.ok(o && o.length === Object.keys(s).length && o.length >= 3);
  }
});

test('splitting long paragraphs never changes the text', () => {
  require('../../curriculum.js');
  require('../../curriculum_es.js');
  const ES = window.APEX_CURRICULUM_ES;
  for (const c of window.APEX_CURRICULUM.allChapters) {
    for (const body of [c.body || [], (ES[c.id] || {}).body || []]) {
      for (const p of body) {
        const parts = window.GLVisuals.split(p);
        assert.strictEqual(parts.join(' ').replace(/\s+/g, ' '), p.trim().replace(/\s+/g, ' '), c.id);
        // One sentence can be a long list (the longest, in 12.4 ES, is about 115 words).
        for (const x of parts) assert.ok(x.split(/\s+/).length <= 130, `${c.id}: ${x.split(/\s+/).length} words: ${x.slice(0, 80)}`);
      }
    }
  }
});
