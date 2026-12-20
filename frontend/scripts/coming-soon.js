// Spanish text for coming-soon.html. The "Driving School Coming Soon" heading
// stays in English in both languages: it is the notice 16 TAC §84.80(d)(1) quotes.
(function () {
  var es = false;
  try { es = localStorage.getItem('apex_lang') === 'es'; } catch (e) {}
  if (!es) return;
  document.documentElement.lang = 'es';
  document.querySelectorAll('[data-es]').forEach(function (el) { el.textContent = el.getAttribute('data-es'); });
  document.getElementById('soonEs').hidden = false;
})();
