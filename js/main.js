/* Idea Camino — interazioni del sito (nessuna libreria esterna) */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };

  /* ---------- menu mobile ---------- */
  var header = $('#ic-header');
  var burger = header && $('.ic-burger', header);
  function setMenu(open) {
    header.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Chiudi menu' : 'Apri menu');
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(!header.classList.contains('is-open')); });
    $$('.ic-nav a', header).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- header: sticky, si compatta scendendo (resta sempre visibile) ---------- */
  function onScrollHeader() {
    if (!header || header.classList.contains('is-open')) return;
    header.classList.toggle('is-scrolled', window.scrollY > 80);
  }

  /* ---------- recensioni: colonne in loop (contenuto duplicato) ---------- */
  $$('.ic-rev__track').forEach(function (t) {
    var orig = [].slice.call(t.children), tilt = t.closest('.ic-rev__tilt');
    function add(list) { list.forEach(function (el) { var k = el.cloneNode(true); k.setAttribute('aria-hidden', 'true'); t.appendChild(k); }); }
    // ripete le recensioni finché metà colonna copre tutta l'altezza visibile, poi raddoppia per il loop
    var guard = 0;
    while (tilt && t.scrollHeight < tilt.offsetHeight + 40 && guard++ < 6) add(orig);
    add([].slice.call(t.children));
  });

  /* ---------- voce di menu attiva in base alla sezione ---------- */
  var navLinks = $$('.ic-nav li a[href^="#"]');
  function onScrollSpy() {
    var mid = window.innerHeight * 0.35, current = null;
    navLinks.forEach(function (a) {
      var s = $(a.getAttribute('href'));
      if (s && s.getBoundingClientRect().top < mid) current = a;
    });
    navLinks.forEach(function (a) { a.classList.toggle('is-active', a === current); });
  }

  /* ---------- parallax leggero ---------- */
  var par = reduce ? [] : $$('[data-parallax]');
  function onScrollParallax() {
    var vh = window.innerHeight;
    par.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var k = parseFloat(el.dataset.parallax) || 0;
      var off = (r.top + r.height / 2 - vh / 2) * k;
      el.style.translate = '0 ' + (-off).toFixed(1) + 'px';
    });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScrollHeader(); onScrollSpy(); onScrollParallax(); ticking = false; });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- entrata elementi + contatori ---------- */
  function countUp(el) {
    var end = parseFloat(el.dataset.count), dec = parseInt(el.dataset.decimals || '0', 10);
    var fmt = function (v) { return v.toFixed(dec).replace('.', ','); };
    if (reduce) { el.textContent = fmt(end); return; }
    var t0 = null, dur = 1800;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(end * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  // ritardo a cascata per elementi fratelli
  $$('.ic-sol__grid, .ic-stats, .ic-steps, .ic-rev__col, .ic-faq__list, .ic-feat__grid, .ic-types, .ic-cards3, .ic-timeline, .ic-masonry').forEach(function (g) {
    $$('.ic-reveal', g).forEach(function (el, i) { el.style.setProperty('--d', (i * 0.09).toFixed(2) + 's'); });
  });
  $$('.ic-car').forEach(function (c) { c.classList.add('ic-reveal'); });

  var targets = $$('.ic-reveal, [data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (e.target.dataset.count) countUp(e.target); else e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- carosello gallery: infinito, un puntino per foto ---------- */
  $$('[data-ic-carousel]').forEach(function (c) {
    var t = $('.ic-car__track', c), d = $('.ic-car__dots', c);
    var orig = [].slice.call(t.children), n = orig.length;
    var rail = document.createElement('div');
    rail.className = 'ic-car__rail';
    function clone(el) { var k = el.cloneNode(true); k.setAttribute('aria-hidden', 'true'); return k; }
    // tre copie: [cloni][originali][cloni] per il giro continuo
    orig.forEach(function (el) { rail.appendChild(clone(el)); });
    orig.forEach(function (el) { rail.appendChild(el); });
    orig.forEach(function (el) { rail.appendChild(clone(el)); });
    t.appendChild(rail);
    var s = [].slice.call(rail.children);
    var idx = n, x = 0, timer = null;

    function pos(i) { var el = s[i]; return t.clientWidth / 2 - (el.offsetLeft + el.offsetWidth / 2); }
    function setX(v, anim) {
      x = v;
      rail.classList.toggle('is-anim', !!anim && !reduce);
      rail.style.transform = 'translate3d(' + v.toFixed(1) + 'px,0,0)';
    }
    function paint() {
      var r = ((idx % n) + n) % n;
      [].forEach.call(d.children, function (b, j) { b.classList.toggle('is-active', j === r); b.setAttribute('aria-current', j === r); });
    }
    // rientra nel blocco centrale senza che si veda
    function normalize() {
      if (idx < n || idx >= 2 * n) { idx = ((idx % n) + n) % n + n; setX(pos(idx), false); }
    }
    function go(i, anim) {
      idx = i; setX(pos(idx), anim !== false); paint();
      if (anim === false || reduce) normalize();
    }
    rail.addEventListener('transitionend', function (e) { if (e.target === rail) normalize(); });

    function pause() { clearInterval(timer); timer = null; }
    orig.forEach(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Immagine ' + (i + 1));
      b.onclick = function () { go(n + i); pause(); };
      d.appendChild(b);
    });
    $('.ic-car__btn--prev', c).onclick = function () { go(idx - 1); pause(); };
    $('.ic-car__btn--next', c).onclick = function () { go(idx + 1); pause(); };

    // trascinamento con mouse e dito
    var down = false, sx = 0, sy = 0, x0 = 0, moved = false, horiz = null;
    rail.addEventListener('pointerdown', function (e) {
      normalize();
      down = true; moved = false; horiz = null; sx = e.clientX; sy = e.clientY; x0 = pos(idx); pause();
      rail.classList.add('is-drag'); rail.classList.remove('is-anim');
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (horiz === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) horiz = Math.abs(dx) > Math.abs(dy);
      if (!horiz) return;
      moved = true; setX(x0 + dx, false);
    });
    function up() {
      if (!down) return;
      down = false; rail.classList.remove('is-drag');
      if (!moved) return;
      var dx = x - x0, w = s[idx].offsetWidth + 20, step = Math.round(-dx / w);
      if (step === 0 && Math.abs(dx) > 40) step = dx < 0 ? 1 : -1;
      go(idx + step);
    }
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    rail.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    c.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { go(idx - 1); pause(); }
      if (e.key === 'ArrowRight') { go(idx + 1); pause(); }
    });

    // autoplay lento, si ferma quando l'utente interagisce
    if (!reduce) timer = setInterval(function () { if (document.visibilityState === 'visible' && !down) go(idx + 1); }, 5000);
    c.addEventListener('mouseenter', pause);
    window.addEventListener('resize', function () { go(idx, false); });
    window.addEventListener('load', function () { go(idx, false); });
    go(n + 1, false);
  });

  /* ---------- FAQ: una sola risposta aperta ---------- */
  var faq = $('.ic-faq__list');
  if (faq) $$('details', faq).forEach(function (dt) {
    dt.addEventListener('toggle', function () {
      if (dt.open) $$('details[open]', faq).forEach(function (o) { if (o !== dt) o.open = false; });
    });
  });

  /* ---------- realizzazioni: filtri ---------- */
  var shots = $$('.ic-shot');
  $$('.ic-filter').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.filter;
      $$('.ic-filter').forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', x === b); });
      shots.forEach(function (s) { s.classList.toggle('is-hidden', f !== 'all' && s.dataset.cat !== f); });
    });
  });

  /* ---------- realizzazioni: lightbox ---------- */
  if (shots.length) {
    var lb = document.createElement('div');
    lb.className = 'ic-lb ic';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Foto ingrandita');
    lb.innerHTML = '<img alt=""><p class="ic-lb__cap"></p>' +
      '<button class="ic-lb__close" type="button" aria-label="Chiudi"><svg viewBox="0 0 14 14"><path d="M2 2l10 10M12 2L2 12"/></svg></button>' +
      '<button class="ic-lb__prev" type="button" aria-label="Foto precedente"><svg viewBox="0 0 14 14"><path d="M9 2L4 7l5 5"/></svg></button>' +
      '<button class="ic-lb__next" type="button" aria-label="Foto successiva"><svg viewBox="0 0 14 14"><path d="M5 2l5 5-5 5"/></svg></button>';
    document.body.appendChild(lb);
    var lbImg = $('img', lb), lbCap = $('.ic-lb__cap', lb), cur = 0, last = null;
    function visible() { return shots.filter(function (s) { return !s.classList.contains('is-hidden'); }); }
    function show(i) {
      var v = visible(); if (!v.length) return;
      cur = (i + v.length) % v.length;
      var im = $('img', v[cur]);
      lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt;
      var c = $('figcaption', v[cur]), sm = c && $('small', c);
      lbCap.textContent = !c ? '' : sm ? sm.textContent + ' · ' + c.textContent.slice(sm.textContent.length).trim() : c.textContent.trim();
    }
    function open(s) { last = s; show(visible().indexOf(s)); lb.classList.add('is-open'); document.documentElement.style.overflow = 'hidden'; $('.ic-lb__close', lb).focus(); }
    function close() { lb.classList.remove('is-open'); document.documentElement.style.overflow = ''; if (last) last.focus(); }
    shots.forEach(function (s) {
      s.tabIndex = 0;
      s.addEventListener('click', function () { open(s); });
      s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(s); } });
    });
    $('.ic-lb__close', lb).onclick = close;
    $('.ic-lb__prev', lb).onclick = function () { show(cur - 1); };
    $('.ic-lb__next', lb).onclick = function () { show(cur + 1); };
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
  }

  /* ---------- barra di avanzamento lettura ---------- */
  var prog = document.createElement('div');
  prog.className = 'ic-progress';
  prog.setAttribute('aria-hidden', 'true');
  document.body.appendChild(prog);
  function onProgress() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.transform = 'scaleX(' + (h > 0 ? Math.min(window.scrollY / h, 1) : 0).toFixed(4) + ')';
  }
  window.addEventListener('scroll', function () { requestAnimationFrame(onProgress); }, { passive: true });
  onProgress();

  /* ---------- transizione tra pagine ---------- */
  if (!reduce) {
    var curtain = document.createElement('div');
    curtain.className = 'ic-curtain';
    curtain.setAttribute('aria-hidden', 'true');
    document.body.appendChild(curtain);
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/(\.html|\/)$/.test(url.pathname)) return;
      if (url.pathname === location.pathname) return; // stessa pagina: ancore
      e.preventDefault();
      curtain.classList.add('is-on');
      try { sessionStorage.setItem('ic-t', '1'); } catch (err) {}
      setTimeout(function () { location.href = a.href; }, 520);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) curtain.classList.remove('is-on'); });
  }

  /* ---------- card: luce che segue il mouse ---------- */
  $$('.ic-fcard, .ic-ccard').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- anno nel footer ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

/* ================= PREMIUM v10: icone disegnate, testo che si accende, fili rossi ================= */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };

  /* icone delle card: tratto che si disegna */
  $$('.ic-fcard__ic svg').forEach(function (svg) {
    $$('path,circle,rect,line,polyline', svg).forEach(function (p) { p.setAttribute('pathLength', '1'); });
    svg.classList.add('ic-draw');
  });

  if (reduce) { $$('.ic-band').forEach(function (b) { b.classList.add('is-in'); }); return; }

  /* fasce grigie: il filo rosso si traccia quando entrano in vista */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -15% 0px' });
    $$('.ic-band').forEach(function (b) { io.observe(b); });
  } else { $$('.ic-band').forEach(function (b) { b.classList.add('is-in'); }); }

  /* frasi importanti: le parole si accendono mentre scorri */
  var lit = $$('.ic-lead-big, .ic-quote');
  lit.forEach(function (el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (t) {
      var frag = document.createDocumentFragment();
      t.textContent.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
        var s = document.createElement('span'); s.className = 'ic-w'; s.textContent = w; frag.appendChild(s);
      });
      t.parentNode.replaceChild(frag, t);
    });
    el.classList.add('ic-lit');
    el._w = $$('.ic-w', el);
  });
  function paint() {
    var vh = window.innerHeight;
    lit.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var p = (vh * 0.88 - r.top) / (r.height + vh * 0.38);
      p = Math.max(0, Math.min(1, p));
      var k = Math.round(p * el._w.length);
      el._w.forEach(function (w, i) { w.classList.toggle('is-on', i < k); });
    });
  }
  var tick = false;
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(function () { paint(); tick = false; }); } }, { passive: true });
  window.addEventListener('resize', paint);
  paint();
})();

/* contatti: aperto ora / chiuso ora (ora italiana) */
(function () {
  var el = document.querySelector('[data-open]'); if (!el) return;
  try {
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var get = function (t) { return (parts.filter(function (p) { return p.type === t; })[0] || {}).value; };
    var d = get('weekday'), m = parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10);
    var day = ['Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(d) > -1;
    var open = day && ((m >= 540 && m < 720) || (m >= 900 && m < 1140));
    el.textContent = open ? 'Aperto ora' : 'Chiuso ora';
    el.classList.toggle('is-open', open); el.hidden = false;
  } catch (e) {}
})();

/* pulsante WhatsApp fisso su tutto il sito */
(function () {
  /* NUMERO WHATSAPP: prefisso internazionale senza + né spazi (es. 39333...) */
  var WA_NUMBER = '390302701085';
  var WA_TEXT = 'Buongiorno, vorrei avere ulteriori informazioni su alcune stufe e camini che ho visto sul vostro sito.';
  if (document.querySelector('.ic-wa')) return;
  var a = document.createElement('a');
  a.className = 'ic-wa';
  a.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(WA_TEXT);
  a.target = '_blank'; a.rel = 'noopener';
  a.setAttribute('aria-label', 'Scrivici su WhatsApp');
  a.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.04 3C8.86 3 3.03 8.82 3.03 15.99c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75a13 13 0 0 0 6.36 1.62h.01c7.17 0 13-5.82 13-12.99A12.98 12.98 0 0 0 16.04 3zm0 23.68h-.01c-1.94 0-3.85-.52-5.51-1.51l-.4-.23-3.96 1.04 1.06-3.86-.26-.4a10.76 10.76 0 0 1-1.65-5.73c0-5.96 4.85-10.8 10.82-10.8a10.8 10.8 0 0 1 10.8 10.81c0 5.96-4.85 10.8-10.8 10.8zm5.93-8.09c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.73.16-.22.33-.84 1.06-1.03 1.27-.19.22-.38.25-.7.08-.33-.16-1.38-.51-2.62-1.62-.97-.86-1.62-1.93-1.81-2.25-.19-.33-.02-.5.14-.67.15-.15.33-.38.49-.57.16-.19.22-.33.33-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.76-1-2.41-.26-.63-.53-.55-.73-.56h-.62c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.71s1.17 3.15 1.33 3.36c.16.22 2.3 3.5 5.56 4.91.78.34 1.38.54 1.86.69.78.25 1.49.21 2.05.13.63-.09 1.93-.79 2.2-1.55.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.62-.38z"/></svg>';
  document.body.appendChild(a);
})();
