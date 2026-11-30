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

  /* ---------- header: si compatta e si nasconde scendendo ---------- */
  var lastY = 0;
  function onScrollHeader() {
    var y = window.scrollY;
    if (!header || header.classList.contains('is-open')) return;
    header.classList.toggle('is-scrolled', y > 80);
    if (y > 400 && y > lastY + 4) header.classList.add('is-hidden');
    if (y < lastY - 4 || y <= 400) header.classList.remove('is-hidden');
    lastY = y;
  }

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
  $$('.ic-sol__grid, .ic-stats, .ic-steps, .ic-rev__col, .ic-faq__list').forEach(function (g) {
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

  /* ---------- carosello gallery ---------- */
  $$('[data-ic-carousel]').forEach(function (c) {
    var t = $('.ic-car__track', c), s = [].slice.call(t.children), d = $('.ic-car__dots', c);
    var timer = null;
    function pause() { clearInterval(timer); timer = null; }
    function cur() {
      var m = t.scrollLeft + t.clientWidth / 2, best = 0, bd = 1e9;
      s.forEach(function (el, i) {
        var dd = Math.abs(el.offsetLeft + el.offsetWidth / 2 - m);
        if (dd < bd) { bd = dd; best = i; }
      });
      return best;
    }
    function go(i, instant) {
      i = (i + s.length) % s.length;
      var el = s[i];
      t.scrollTo({ left: el.offsetLeft - (t.clientWidth - el.offsetWidth) / 2, behavior: instant || reduce ? 'auto' : 'smooth' });
    }
    function paint() {
      var i = cur();
      [].forEach.call(d.children, function (b, j) { b.classList.toggle('is-active', j === i); b.setAttribute('aria-current', j === i); });
    }
    s.forEach(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Immagine ' + (i + 1));
      b.onclick = function () { go(i); pause(); };
      d.appendChild(b);
    });
    $('.ic-car__btn--prev', c).onclick = function () { go(cur() - 1); pause(); };
    $('.ic-car__btn--next', c).onclick = function () { go(cur() + 1); pause(); };
    t.addEventListener('scroll', function () { clearTimeout(t._p); t._p = setTimeout(paint, 60); }, { passive: true });

    // trascinamento col mouse su desktop
    var down = false, sx = 0, sl = 0;
    t.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; sx = e.clientX; sl = t.scrollLeft;
      t.style.scrollSnapType = 'none'; t.style.cursor = 'grabbing'; pause();
      e.preventDefault();
    });
    window.addEventListener('pointermove', function (e) { if (down) t.scrollLeft = sl - (e.clientX - sx); });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false; t.style.scrollSnapType = ''; t.style.cursor = ''; go(cur());
    });

    // autoplay lento, si ferma quando l'utente interagisce
    if (!reduce) timer = setInterval(function () { if (document.visibilityState === 'visible') go(cur() + 1); }, 5000);
    c.addEventListener('mouseenter', pause);
    t.addEventListener('touchstart', pause, { passive: true });
    window.addEventListener('load', function () { go(2, true); paint(); });
    go(2, true); paint();
  });

  /* ---------- FAQ: una sola risposta aperta ---------- */
  var faq = $('.ic-faq__list');
  if (faq) $$('details', faq).forEach(function (dt) {
    dt.addEventListener('toggle', function () {
      if (dt.open) $$('details[open]', faq).forEach(function (o) { if (o !== dt) o.open = false; });
    });
  });

  /* ---------- anno nel footer ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
