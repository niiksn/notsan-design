/*! NotSan Design 1.1.0 – Verhalten – https://github.com/niiksn/notsan-design */
/* ==================================================================
   NotSan Design — Verhalten (Tooltips, Lightbox, Reveal, Menü, LippOS)
   Einbinden:  <script src=".../notsan.js" defer></script>
   Keine Abhängigkeiten. Inhalte werden nur per textContent gesetzt.
   Für nachträglich eingefügte Inhalte: window.NotSan.refresh()
   ================================================================== */
(function () {
  'use strict';
  if (window.NotSan) return; // nicht doppelt laden

  var doc = document;
  var root = doc.documentElement;
  root.classList.add('ns-js');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, attrs, text) {
    var n = doc.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text != null) n.textContent = text;
    return n;
  }
  var svgNS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs) {
    var n = doc.createElementNS(svgNS, tag);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }

  /* ---------------- Tooltips für .term[data-tooltip] ----------------
     data-tooltip="Titel: Erklärung" – Hover/Fokus zeigt, Klick/Enter heftet an,
     Escape oder Klick daneben schließt. */
  var tip, tipTitle, tipBody, pinned = null;
  function ensureTip() {
    if (tip) return;
    tip = doc.getElementById('ds-tooltip');
    if (!tip) {
      tip = el('div', { id: 'ds-tooltip', role: 'tooltip' });
      doc.body.appendChild(tip);
    }
    tip.classList.add('ns-tooltip');
    tip.setAttribute('role', 'tooltip');
    tip.replaceChildren();
    tipTitle = el('span', { class: 'tt-title' });
    tipBody = el('span', { class: 'tt-body' });
    tip.append(tipTitle, tipBody);
  }
  function placeTip(x, y) {
    var vw = window.innerWidth, vh = window.innerHeight;
    var tw = tip.offsetWidth, th = tip.offsetHeight;
    var left = x + 16, top = y - 16;
    if (left + tw > vw - 12) left = Math.max(12, x - tw - 16);
    if (top + th > vh - 12) top = y - th - 8;
    if (top < 8) top = 8;
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }
  function showTip(term, x, y) {
    ensureTip();
    var raw = term.getAttribute('data-tooltip') || '';
    var i = raw.indexOf(': ');
    var title = i === -1 ? '' : raw.slice(0, i);
    tipTitle.textContent = title;
    tipTitle.hidden = !title;
    tipBody.textContent = i === -1 ? raw : raw.slice(i + 2);
    tip.classList.add('visible');
    term.setAttribute('aria-describedby', tip.id);
    if (x == null) { var r = term.getBoundingClientRect(); x = r.left; y = r.bottom + 24; }
    placeTip(x, y);
  }
  function hideTip() {
    if (!tip) return;
    tip.classList.remove('visible');
    doc.querySelectorAll('.term[aria-describedby="' + tip.id + '"]').forEach(function (t) { t.removeAttribute('aria-describedby'); });
  }
  function unpin() {
    doc.querySelectorAll('.term.active').forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-expanded', 'false'); });
    pinned = null;
    hideTip();
  }
  function wireTerms(scope) {
    (scope || doc).querySelectorAll('.term[data-tooltip]').forEach(function (t) {
      if (t.dataset.nsWired) return;
      t.dataset.nsWired = '1';
      if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '0');
      if (!t.hasAttribute('role')) t.setAttribute('role', 'button');
      t.setAttribute('aria-expanded', 'false');
      t.addEventListener('mouseenter', function (e) { if (!pinned) showTip(t, e.clientX, e.clientY); });
      t.addEventListener('mousemove', function (e) { if (!pinned) placeTip(e.clientX, e.clientY); });
      t.addEventListener('mouseleave', function () { if (!pinned) hideTip(); });
      t.addEventListener('focus', function () { if (!pinned) showTip(t); });
      t.addEventListener('blur', function () { if (!pinned) hideTip(); });
      function toggle(e) {
        e.stopPropagation();
        var was = pinned === t;
        unpin();
        if (!was) {
          pinned = t;
          t.classList.add('active');
          t.setAttribute('aria-expanded', 'true');
          showTip(t, e.clientX || null, e.clientY || null);
        }
      }
      t.addEventListener('click', toggle);
      t.addEventListener('keydown', function (e) {
        if (e.isComposing) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(e); }
      });
    });
  }
  doc.addEventListener('click', function (e) { if (pinned && !e.target.closest('.term')) unpin(); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tip && tip.classList.contains('visible')) unpin(); });
  window.addEventListener('scroll', function () { if (pinned) unpin(); }, { passive: true });

  /* ---------------- Lightbox für .diagram-wrap ---------------- */
  var box, slot, cap;
  function ensureBox() {
    if (box) return;
    box = el('dialog', { class: 'ns-lightbox', closedby: 'any', 'aria-label': 'Grafik vergrößert' });
    var close = el('button', { type: 'button', class: 'ns-lightbox-close', 'aria-label': 'Schließen' }, '✕');
    close.addEventListener('click', function () { box.close(); });
    slot = el('div', { class: 'ns-lightbox-slot' });
    cap = el('p', { class: 'ns-lightbox-caption' });
    box.append(close, slot, cap);
    box.addEventListener('close', function () { slot.replaceChildren(); });
    // Rückfall für Browser ohne closedby (Safari): Klick auf den Hintergrund schließt
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      box.addEventListener('click', function (e) {
        if (e.target !== box) return;
        var r = box.getBoundingClientRect();
        var inside = r.top <= e.clientY && e.clientY <= r.bottom && r.left <= e.clientX && e.clientX <= r.right;
        if (!inside) box.close();
      });
    }
    doc.body.appendChild(box);
  }
  function openBox(wrap) {
    var media = wrap.querySelector('svg:not(.ns-hint-ico), img');
    if (!media) return;
    ensureBox();
    var clone = media.cloneNode(true);
    clone.removeAttribute('width');
    clone.removeAttribute('height');
    clone.removeAttribute('id');
    slot.replaceChildren(clone);
    var c = wrap.querySelector('.diagram-caption');
    cap.textContent = c ? c.textContent.replace(/\s*·\s*Klick zum Vergrößern\s*$/i, '') : '';
    cap.hidden = !cap.textContent;
    box.showModal();
  }
  function hintIcon() {
    var s = svg('svg', { class: 'ns-hint-ico', width: '10', height: '10', viewBox: '0 0 10 10', fill: 'none', 'aria-hidden': 'true' });
    s.append(
      svg('circle', { cx: '4', cy: '4', r: '3', stroke: 'currentColor', 'stroke-width': '1.2' }),
      svg('line', { x1: '6.5', y1: '6.5', x2: '9.5', y2: '9.5', stroke: 'currentColor', 'stroke-width': '1.2' }),
      svg('line', { x1: '4', y1: '2', x2: '4', y2: '6', stroke: 'currentColor', 'stroke-width': '1.2' }),
      svg('line', { x1: '2', y1: '4', x2: '6', y2: '4', stroke: 'currentColor', 'stroke-width': '1.2' })
    );
    return s;
  }
  function wireDiagrams(scope) {
    (scope || doc).querySelectorAll('.diagram-wrap').forEach(function (w) {
      if (w.dataset.nsWired) return;
      w.dataset.nsWired = '1';
      if (!w.querySelector('.diagram-zoom-hint')) {
        var hint = el('span', { class: 'diagram-zoom-hint', 'aria-hidden': 'true' });
        hint.append(hintIcon(), doc.createTextNode(' Vergrößern'));
        w.appendChild(hint);
      }
      if (!w.hasAttribute('tabindex')) w.setAttribute('tabindex', '0');
      if (!w.hasAttribute('role')) w.setAttribute('role', 'button');
      if (!w.hasAttribute('aria-label')) {
        var c = w.querySelector('.diagram-caption');
        w.setAttribute('aria-label', 'Grafik vergrößern' + (c ? ': ' + c.textContent.trim() : ''));
      }
      w.addEventListener('click', function () { openBox(w); });
      w.addEventListener('keydown', function (e) {
        if (e.isComposing) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBox(w); }
      });
    });
  }

  /* ---------------- Scroll-Reveal (.reveal) ---------------- */
  var io = null;
  function wireReveal(scope) {
    var items = (scope || doc).querySelectorAll('.reveal:not(.visible)');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (n) { n.classList.add('visible'); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
        });
      }, { threshold: 0.06 });
    }
    items.forEach(function (n) { io.observe(n); });
  }

  /* ---------------- Mobile Navigation ----------------
     <button class="nav-menu-btn" aria-controls="ns-drawer" aria-expanded="false">…</button>
     <dialog class="ns-drawer" id="ns-drawer" aria-label="Navigation">…</dialog> */
  function wireDrawers(scope) {
    (scope || doc).querySelectorAll('.nav-menu-btn[aria-controls]').forEach(function (btn) {
      if (btn.dataset.nsWired) return;
      var d = doc.getElementById(btn.getAttribute('aria-controls'));
      if (!d || d.tagName !== 'DIALOG') return;
      btn.dataset.nsWired = '1';
      btn.addEventListener('click', function () { d.showModal(); btn.setAttribute('aria-expanded', 'true'); });
      d.addEventListener('close', function () { btn.setAttribute('aria-expanded', 'false'); });
      d.addEventListener('click', function (e) {
        if (e.target === d) {
          var r = d.getBoundingClientRect();
          if (e.clientX < r.left) d.close();
        } else if (e.target.closest('a[href], .ns-drawer-close')) {
          d.close();
        }
      });
    });
  }


  /* ---------------- Reiter (.ns-tabs) ----------------
     <div class="ns-tabs" role="tablist" aria-label="…">
       <button class="ns-tab" role="tab" id="t-a" aria-selected="true" type="button">A</button> …
     </div>
     <div class="ns-tabpanel" role="tabpanel" aria-labelledby="t-a" tabindex="0">…</div>
     <div class="ns-tabpanel" role="tabpanel" aria-labelledby="t-b" hidden>…</div>
     Auswahl folgt dem Fokus (Pfeiltasten, Pos1/Ende); verborgene Panels sind mit Strg+F auffindbar. */
  function wireTabs(scope) {
    (scope || doc).querySelectorAll('.ns-tabs[role="tablist"]').forEach(function (liste) {
      if (liste.dataset.nsWired) return;
      liste.dataset.nsWired = '1';
      var tabs = Array.prototype.slice.call(liste.querySelectorAll('[role="tab"]'));
      function panelVon(tab) { return tab.id ? doc.querySelector('[role="tabpanel"][aria-labelledby="' + tab.id + '"]') : null; }
      function waehle(tab, fokus) {
        tabs.forEach(function (t) {
          var an = t === tab;
          t.setAttribute('aria-selected', String(an));
          t.tabIndex = an ? 0 : -1;
          var p = panelVon(t);
          if (!p) return;
          if (an) { p.hidden = false; p.removeAttribute('hidden'); if (!p.querySelector('a, button, input, select, textarea, [tabindex]')) p.tabIndex = 0; }
          else { p.hidden = 'until-found'; p.removeAttribute('tabindex'); }
        });
        if (fokus) tab.focus();
      }
      var start = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
      if (start) waehle(start, false);
      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { waehle(t, false); });
        t.addEventListener('keydown', function (e) {
          var ziel = null;
          if (e.key === 'ArrowRight') ziel = tabs[(i + 1) % tabs.length];
          else if (e.key === 'ArrowLeft') ziel = tabs[(i - 1 + tabs.length) % tabs.length];
          else if (e.key === 'Home') ziel = tabs[0];
          else if (e.key === 'End') ziel = tabs[tabs.length - 1];
          if (ziel) { e.preventDefault(); waehle(ziel, true); }
        });
        var p = panelVon(t);
        // Suche im Browser (Strg+F) findet Text in einem verborgenen Panel: passenden Reiter auswählen
        if (p) p.addEventListener('beforematch', function () { waehle(t, false); });
      });
    });
  }

  /* ---------------- Wissens-Check (.ns-quiz) ----------------
     <div class="ns-quiz">
       <p class="ns-quiz-frage">Frage?</p>
       <div class="ns-quiz-optionen">
         <button class="ns-quiz-option" type="button" data-richtig>Richtige Antwort</button>
         <button class="ns-quiz-option" type="button">Falsche Antwort</button>
       </div>
       <p class="ns-quiz-erklaerung" hidden>Erklärung, warum.</p>
     </div> */
  function wireQuiz(scope) {
    (scope || doc).querySelectorAll('.ns-quiz').forEach(function (q) {
      if (q.dataset.nsWired) return;
      q.dataset.nsWired = '1';
      var optionen = Array.prototype.slice.call(q.querySelectorAll('.ns-quiz-option'));
      var erkl = q.querySelector('.ns-quiz-erklaerung');
      var ergebnis = q.querySelector('.ns-quiz-ergebnis');
      if (!ergebnis) {
        ergebnis = el('p', { class: 'ns-quiz-ergebnis', role: 'status' });
        (erkl || q.querySelector('.ns-quiz-optionen')).insertAdjacentElement(erkl ? 'beforebegin' : 'afterend', ergebnis);
      }
      var neu = el('button', { type: 'button', class: 'btn btn-ghost btn-sm ns-quiz-neu', hidden: '' }, 'Nochmal versuchen');
      q.appendChild(neu);
      function zurueck() {
        optionen.forEach(function (o) { o.disabled = false; o.classList.remove('ns-richtig', 'ns-falsch'); o.removeAttribute('aria-describedby'); });
        ergebnis.textContent = ''; ergebnis.className = 'ns-quiz-ergebnis';
        if (erkl) erkl.hidden = true;
        neu.hidden = true;
        if (optionen[0]) optionen[0].focus();
      }
      optionen.forEach(function (o) {
        o.addEventListener('click', function () {
          var ok = o.hasAttribute('data-richtig');
          optionen.forEach(function (x) {
            x.disabled = true;
            if (x.hasAttribute('data-richtig')) x.classList.add('ns-richtig');
          });
          if (!ok) o.classList.add('ns-falsch');
          ergebnis.textContent = ok ? '✓ Richtig!' : '✕ Leider falsch – die richtige Antwort ist markiert.';
          ergebnis.className = 'ns-quiz-ergebnis ' + (ok ? 'richtig' : 'falsch');
          if (erkl) erkl.hidden = false;
          neu.hidden = false;
          neu.focus();
        });
      });
      neu.addEventListener('click', zurueck);
    });
  }

  /* ---------------- LippOS-Brücke ----------------
     Läuft die Seite im LippOS-Fenster (iframe), meldet sie Titel und Pfad,
     damit LippOS Fenstertitel und Seitenliste aktualisieren kann.
     Es werden keine personenbezogenen Daten übertragen. */
  function meldeLippOS() {
    if (window.parent === window) return;
    root.classList.add('ns-embedded');
    try {
      window.parent.postMessage({
        type: 'notsan:seite',
        version: 1,
        titel: String(doc.title || '').slice(0, 200),
        pfad: String(location.pathname || '').slice(0, 300),
        abschnitt: String(location.hash || '').slice(0, 100)
      }, '*');
    } catch (e) { /* ohne Elternfenster nichts zu tun */ }
  }

  function refresh(scope) {
    wireTerms(scope);
    wireDiagrams(scope);
    wireReveal(scope);
    wireDrawers(scope);
    wireTabs(scope);
    wireQuiz(scope);
  }

  window.NotSan = { version: '1.1.0', refresh: refresh, showTooltip: showTip, hideTooltip: unpin };

  function start() {
    refresh(doc);
    meldeLippOS();
    window.addEventListener('hashchange', meldeLippOS);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
  else start();
})();
