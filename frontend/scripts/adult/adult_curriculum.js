// Goodlane — adult (18–24) six-hour course assembler.
//
// Unit files (scripts/adult/units_1_4.js, units_5_8.js) push into
// window.APEX_ADULT_UNITS; Spanish overlays (units_*_es.js) merge into
// window.APEX_ADULT_CURRICULUM_ES keyed by chapter id. Load them first, then
// this file. It sorts the units by `num` and exposes
//   window.APEX_ADULT_CURRICULUM = {course: "adult", units, allChapters, byId, nextChapter}
// plus two helpers: unitOf(chapterId) and localize(chapter, lang).
// Loading order of the unit files does not matter. Missing files (not written
// yet) just leave the course empty.
(function () {
  'use strict';

  var raw = Array.isArray(window.APEX_ADULT_UNITS) ? window.APEX_ADULT_UNITS.slice() : [];
  var seen = {};
  var units = raw
    .filter(function (u) { return u && u.id && !seen[u.id] && (seen[u.id] = true); })
    .sort(function (a, b) { return (a.num || 0) - (b.num || 0); });

  var allChapters = [];
  var index = {};
  var unitIndex = {};
  units.forEach(function (u) {
    unitIndex[u.id] = u;
    (u.chapters || []).forEach(function (ch, i) {
      // Annotate in place: the reader needs to know where a chapter sits.
      ch.unitId = u.id;
      ch.unitNum = u.num;
      ch.poiTopic = u.poiTopic;
      ch.indexInUnit = i;
      ch.isLastInUnit = i === u.chapters.length - 1;
      allChapters.push(ch);
      index[ch.id] = ch;
    });
  });

  function byId(id) { return index[id] || null; }
  function unitOf(chapterId) {
    var ch = index[chapterId];
    return ch ? unitIndex[ch.unitId] || null : null;
  }
  function nextChapter(id) {
    for (var i = 0; i < allChapters.length; i++) {
      if (allChapters[i].id === id) return allChapters[i + 1] || null;
    }
    return null;
  }

  // Chapter fields in the student's language. The Spanish overlay is used for
  // the knowledge check only when it lines up exactly with the English one
  // (same count, same correct index, same number of options): answers are
  // graded by option index.
  function localize(ch, lang) {
    if (!ch) return null;
    var es = (lang === 'es' && window.APEX_ADULT_CURRICULUM_ES && window.APEX_ADULT_CURRICULUM_ES[ch.id]) || null;
    function f(k) { return (es && es[k] && (!Array.isArray(es[k]) || es[k].length)) ? es[k] : ch[k]; }
    var quiz = ch.quiz || [];
    if (es && Array.isArray(es.quiz) && es.quiz.length === quiz.length &&
        es.quiz.every(function (q, i) {
          return q && q.correct === quiz[i].correct && (q.options || []).length === (quiz[i].options || []).length;
        })) {
      quiz = es.quiz;
    }
    return { id: ch.id, title: f('title'), body: f('body') || [], keyPoints: f('keyPoints') || [],
             media: f('media') || ch.media || [], quiz: quiz, minutes: ch.minutes, type: ch.type };
  }

  window.APEX_ADULT_CURRICULUM = {
    course: 'adult',
    units: units,
    allChapters: allChapters,
    byId: byId,
    nextChapter: nextChapter,
    unitOf: unitOf,
    localize: localize,
  };
})();
