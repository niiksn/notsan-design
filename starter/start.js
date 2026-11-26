/* Startseite der NotSan Library – Themenübersicht aus inhalte.js.
   Baut alles per DOM (textContent), keine Inline-Handler. */
(function () {
  'use strict';
  var D = window.NSL_INHALTE;
  var $ = function (id) { return document.getElementById(id); };
  if (!D) { $('ebene').textContent = 'Inhaltsverzeichnis (inhalte.js) fehlt.'; return; }

  function h(tag, attrs, kinder) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (kinder || []).forEach(function (c) { if (c) n.append(c); });
    return n;
  }
  var svgNS = 'http://www.w3.org/2000/svg';
  function chevron() {
    var s = document.createElementNS(svgNS, 'svg'); s.setAttribute('viewBox', '0 0 16 16'); s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2'); s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(svgNS, 'path'); p.setAttribute('d', 'M4 6l4 4 4-4'); s.append(p); return s;
  }

  // ---- Daten aufbereiten ----
  var alleThemen = [];
  function sammle(themen, pfad) { themen.forEach(function (t) { alleThemen.push({ titel: t.titel, seite: t.seite, pfad: pfad }); }); }
  D.bereiche.forEach(function (b) {
    (b.gruppen || []).forEach(function (g) { sammle(g.themen, b.label + ' / ' + g.label); });
    (b.jahre || []).forEach(function (j) { sammle(j.themen, b.label + ' / ' + j.label); });
    if (b.themen) sammle(b.themen, b.label);
  });
  var mitSeite = alleThemen.filter(function (t) { return t.seite; }).length;
  $('zaehler').textContent = mitSeite + ' von ' + alleThemen.length + ' Themen ausgearbeitet';
  (D.werkzeuge || []).forEach(function (w) { $('werkzeuge').append(h('a', { href: w.seite, text: w.titel })); });

  // ---- Zustand ----
  var pfad = []; // [bereich] oder [bereich, gruppe]
  var knoepfe = $('knoepfe'), krumen = $('krumen'), ebene = $('ebene'), zurueck = $('zurueck'), hinweis = $('hinweis'), suche = $('suche');

  function themaKnopf(t) {
    if (t.seite) return h('a', { class: 'thema-btn', href: t.seite, text: t.titel });
    return h('button', { class: 'thema-btn', type: 'button', text: t.titel, 'aria-describedby': 'hinweis',
      onclick: function () { hinweis.textContent = '„' + t.titel + '“ ist noch nicht ausgearbeitet – der Inhalt folgt.'; } });
  }
  function legende() {
    return h('div', { class: 'legende', 'aria-hidden': 'true' }, [h('span', { class: 'da', text: 'Seite vorhanden' }), h('span', { class: 'folgt', text: 'folgt noch' })]);
  }
  function gruppe(kinder) { return h('div', { class: 'knopf-gruppe' }, kinder); }

  function render(fokus) {
    hinweis.textContent = '';
    var q = suche.value.trim().toLowerCase();
    var inhalt;
    krumen.replaceChildren();
    if (q) {
      var treffer = alleThemen.filter(function (t) { return t.titel.toLowerCase().indexOf(q) !== -1; })
        .sort(function (a, b) { return (b.seite ? 1 : 0) - (a.seite ? 1 : 0); });
      ebene.textContent = treffer.length ? treffer.length + (treffer.length === 1 ? ' Treffer' : ' Treffer') : 'Keine Treffer';
      zurueck.hidden = true;
      inhalt = h('div', {}, [gruppe(treffer.map(themaKnopf)), treffer.length ? legende() : null]);
    } else if (!pfad.length) {
      ebene.textContent = 'Wähle einen Bereich';
      zurueck.hidden = true;
      inhalt = gruppe(D.bereiche.map(function (b) {
        return h('button', { class: 'bereich-btn', type: 'button', onclick: function () { gehe([b]); } },
          [document.createTextNode(b.label)]);
      }));
    } else {
      var b = pfad[0], g = pfad[1];
      zurueck.hidden = false;
      krumen.append(h('button', { type: 'button', text: 'Start', onclick: function () { gehe([]); } }));
      krumen.append(h('span', { 'aria-hidden': 'true', text: '/' }));
      if (g) {
        krumen.append(h('button', { type: 'button', text: b.label, onclick: function () { gehe([b]); } }));
        krumen.append(h('span', { 'aria-hidden': 'true', text: '/' }));
        krumen.append(h('span', { 'aria-current': 'page', text: g.label }));
        ebene.textContent = g.label;
        inhalt = h('div', {}, [gruppe(g.themen.map(themaKnopf)), legende()]);
      } else if (b.gruppen) {
        krumen.append(h('span', { 'aria-current': 'page', text: b.label }));
        ebene.textContent = b.label;
        inhalt = gruppe(b.gruppen.map(function (gr) {
          var n = gr.themen.filter(function (t) { return t.seite; }).length;
          return h('button', { class: 'bereich-btn', type: 'button', onclick: function () { gehe([b, gr]); } },
            [document.createTextNode(gr.label + ' '), h('span', { class: 'anzahl', text: n + '/' + gr.themen.length })]);
        }));
      } else {
        krumen.append(h('span', { 'aria-current': 'page', text: b.label }));
        ebene.textContent = b.label;
        inhalt = h('div', {}, (b.jahre || []).map(function (j, i) {
          var id = 'jahr-' + i;
          var body = h('div', { class: 'jahr-inhalt', id: id }, j.themen.map(themaKnopf));
          var kopf = h('button', { class: 'jahr-kopf', type: 'button', 'aria-expanded': 'true', 'aria-controls': id,
            onclick: function () { var auf = kopf.getAttribute('aria-expanded') === 'true'; kopf.setAttribute('aria-expanded', String(!auf)); body.hidden = auf; } },
            [h('span', { class: 'jahr-label', text: j.label }), h('span', { class: 'jahr-linie' }), chevron()]);
          return h('div', { class: 'jahr' }, [kopf, body]);
        }).concat([legende()]));
      }
    }
    inhalt.classList.add('wechsel');
    knoepfe.replaceChildren(inhalt);
    if (fokus) { var f = knoepfe.querySelector('a, button'); if (f) f.focus({ preventScroll: true }); }
  }

  function gehe(neu, ohneVerlauf) {
    pfad = neu;
    if (suche.value) suche.value = '';
    var hash = pfad.length ? '#' + pfad.map(function (x) { return x.id || ''; }).join('/') : ' ';
    if (!ohneVerlauf) { try { history.pushState(null, '', hash === ' ' ? location.pathname + location.search : hash); } catch (e) { /* z. B. in abgeschotteten Fenstern */ } }
    render(!ohneVerlauf);
  }
  zurueck.addEventListener('click', function () { gehe(pfad.slice(0, -1)); });
  suche.addEventListener('input', function () { render(false); });
  suche.addEventListener('keydown', function (e) {
    if (e.isComposing) return;
    if (e.key === 'Escape') { suche.value = ''; render(false); }
    if (e.key === 'Enter') { var a = knoepfe.querySelector('a.thema-btn'); if (a) a.click(); }
  });

  // Tiefe Links: #inhalte, #inhalte/patho, #lernsituationen
  function ausHash() {
    var teile = decodeURIComponent(location.hash.slice(1)).split('/').filter(Boolean);
    var b = D.bereiche.find(function (x) { return x.id === teile[0]; });
    var g = b && b.gruppen && b.gruppen.find(function (x) { return x.id === teile[1]; });
    pfad = b ? (g ? [b, g] : [b]) : [];
    render(false);
  }
  window.addEventListener('popstate', ausHash);
  document.querySelectorAll('[data-gehe]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var b = D.bereiche.find(function (x) { return x.id === a.getAttribute('data-gehe'); });
      gehe(b ? [b] : []);
    });
  });
  ausHash();
})();
