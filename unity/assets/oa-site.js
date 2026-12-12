/* Органик Авто — внутренние страницы 2026: шапка, мобильное меню, появление секций, год в подвале. */
(function () {
  'use strict';
  var doc = document;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  /* ---------- Шапка: прозрачная над первым экраном, плотная после ---------- */
  var header = $('[data-header]'), hero = $('.page-hero');
  if (header) {
    var onScroll = function () {
      var limit = hero ? Math.max(hero.offsetHeight - 120, 80) : 80;
      header.classList.toggle('is-compact', window.scrollY > limit);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Мобильное меню ---------- */
  var menuBtn = $('.menu-toggle'), menu = $('#mobile-menu');
  function setMenu(open, restoreFocus) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    doc.body.classList.toggle('menu-open', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add('is-open'); });
    } else {
      menu.classList.remove('is-open');
      setTimeout(function () { if (menuBtn.getAttribute('aria-expanded') === 'false') menu.hidden = true; }, reduce.matches ? 0 : 400);
      if (restoreFocus) menuBtn.focus();
    }
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true', false); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false, false); }); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') setMenu(false, true);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1100 && menuBtn.getAttribute('aria-expanded') === 'true') setMenu(false, false);
    });
  }

  /* ---------- Появление: только то, что ниже первого экрана, чтобы не было мигания ---------- */
  if ('IntersectionObserver' in window && !reduce.matches) {
    var sel = '.section-heading, .oa-text, .oa-route-note, .service-card, .oa-model-cards, .oa-brand-grid, .steps li, .accordion, .cta-band .container, .prose';
    var vh = window.innerHeight, groups = new Map();
    var items = $$(sel, $('main')).filter(function (el) { return el.getBoundingClientRect().top > vh; });
    items.forEach(function (el) {
      var p = el.parentNode, n = groups.get(p) || 0;
      el.style.setProperty('--d', Math.min(n, 4) * 70 + 'ms'); groups.set(p, n + 1);
      el.setAttribute('data-reveal', '');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Год в подвале ---------- */
  var y = $('#year');
  if (y) y.textContent = String(new Date().getFullYear());
})();
