// Goodlane — provider identity on every page (16 TAC §84.51(d)-(e), §84.80(f), §84.84).
//
// Fetches GET /api/provider once per page and:
//   * fills [data-provider="key"] with that value (textContent). Keys:
//     legal_name, licensed_name, tdlr_license_number, address, phone,
//     support_email, privacy_email, support_hours, website, or a dotted path
//     such as "tdlr_complaint_contact.phone_toll_free". support_hours uses
//     support_hours_es when the page language is Spanish. On an <a>, email
//     keys become mailto:, phone keys tel:, website an https link.
//     An element whose value is null/empty is hidden — never a placeholder.
//   * shows [data-provider-if="key"] only when the value is truthy and
//     [data-provider-if-not="key"] only when it is falsy (e.g. enrollment_open).
//   * appends one compliance line to the page's <footer>: licensed name,
//     TDLR licence number when issued (else "TDLR approval pending"), "File a
//     complaint with TDLR" link, 1-800-803-9202, support hours and email.
// Pages that swap their own innerHTML after load can call
// window.GoodlaneProvider.render() to fill again.
// Re-renders when <html lang> changes, so in-page language switches work.
(function () {
  'use strict';

  var TDLR_HELP = 'https://www.tdlr.texas.gov/help/';
  var TDLR_PHONE = '1-800-803-9202';

  function lang() {
    try {
      var v = localStorage.getItem('apex_lang');
      if (v === 'es' || v === 'en') return v;
    } catch (e) {}
    try {
      var s = window.APEX && window.APEX.load && window.APEX.load();
      if (s && s.language === 'es') return 'es';
    } catch (e) {}
    return 'en';
  }

  var promise = null;
  function get() {
    if (!promise) {
      promise = fetch('/api/provider', { credentials: 'same-origin' })
        .then(function (r) { if (!r.ok) throw new Error('provider ' + r.status); return r.json(); })
        .catch(function () { return null; });
    }
    return promise;
  }

  function pick(p, key) {
    if (key === 'support_hours' && lang() === 'es' && p.support_hours_es) return p.support_hours_es;
    var cur = p;
    key.split('.').forEach(function (k) { cur = (cur == null) ? null : cur[k]; });
    return cur;
  }

  function show(el, on) { el.style.display = on ? '' : 'none'; }

  // Text that is only true once Goodlane is licensed (e.g. "licensed by TDLR")
  // lives in <template data-provider-if="key" data-tag="span|div">: never
  // rendered or indexed until the server says the value is set.
  function unwrapTemplates(p) {
    var es = document.documentElement.lang === 'es';
    document.querySelectorAll('template[data-provider-if]').forEach(function (t) {
      if (!pick(p, t.getAttribute('data-provider-if'))) return;
      var el = document.createElement(t.getAttribute('data-tag') === 'div' ? 'div' : 'span');
      el.appendChild(t.content.cloneNode(true));
      el.querySelectorAll('[data-en]').forEach(function (n) {
        var v = n.getAttribute(es ? 'data-es' : 'data-en'); if (v != null) n.innerHTML = v;
      });
      t.replaceWith(el);
    });
  }

  function fill(p) {
    unwrapTemplates(p);
    document.querySelectorAll('[data-provider]').forEach(function (el) {
      var key = el.getAttribute('data-provider');
      var v = pick(p, key);
      if (v == null || v === '' || v === false) { show(el, false); return; }
      el.textContent = String(v);
      if (el.tagName === 'A') {
        if (/email$/.test(key)) el.href = 'mailto:' + v;
        else if (/phone/.test(key)) el.href = 'tel:' + String(v).replace(/[^\d+]/g, '');
        else if (/website|web$/.test(key)) el.href = String(v);
      }
      show(el, true);
    });
    document.querySelectorAll('[data-provider-if]').forEach(function (el) {
      show(el, !!pick(p, el.getAttribute('data-provider-if')));
    });
    document.querySelectorAll('[data-provider-if-not]').forEach(function (el) {
      show(el, !pick(p, el.getAttribute('data-provider-if-not')));
    });
  }

  function span(text) { var s = document.createElement('span'); s.textContent = text; return s; }

  function footerLine(p) {
    var footer = document.querySelector('footer');
    if (!footer) {
      // 16 TAC §84.51(e): provider name + licence number on every
      // registration / payment / enrolment page, so pages without their own
      // footer (checkout, enroll, join, contract, app pages) get a minimal one.
      footer = document.createElement('footer');
      footer.className = 'provider-autofooter';
      document.body.appendChild(footer);
    }
    var old = footer.querySelector('.provider-footline');
    if (old) old.remove();
    var es = lang() === 'es';
    var line = document.createElement('p');
    line.className = 'provider-footline';
    var lic = p && p.tdlr_license_number;
    if (p && p.licensed_name) line.appendChild(span(p.licensed_name));
    line.appendChild(span(lic
      ? (es ? 'Licencia de TDLR n.º ' : 'TDLR license no. ') + lic
      : (es ? 'Aprobación de TDLR pendiente' : 'TDLR approval pending')));
    var a = document.createElement('a');
    a.href = (p && p.tdlr_complaint_contact && p.tdlr_complaint_contact.web) || TDLR_HELP;
    a.target = '_blank'; a.rel = 'noopener';
    a.textContent = es ? 'Presentar una queja ante TDLR' : 'File a complaint with TDLR';
    line.appendChild(a);
    line.appendChild(span((p && p.tdlr_complaint_contact && p.tdlr_complaint_contact.phone_toll_free) || TDLR_PHONE));
    var hours = p && pick(p, 'support_hours');
    if (hours) line.appendChild(span((es ? 'Soporte: ' : 'Support: ') + hours));
    if (p && p.support_email) {
      var m = document.createElement('a');
      m.href = 'mailto:' + p.support_email;
      m.textContent = p.support_email;
      line.appendChild(m);
    }
    // Footers that wrap one container (landing, public pages): put the line inside it.
    var host = footer.children.length === 1 ? footer.firstElementChild : footer;
    host.appendChild(line);
  }

  function render() {
    get().then(function (p) {
      if (p) fill(p);
      footerLine(p);
    });
  }

  window.GoodlaneProvider = { get: get, render: render, lang: lang };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();

  try {
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  } catch (e) {}
})();
