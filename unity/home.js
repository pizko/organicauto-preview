/* Органик Авто — главная 2026: шапка, меню, hero, появление секций, FAQ, форма. */
(function () {
  'use strict';
  window.__oaHome = true;
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  /* ---------- Вступление ---------- */
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-loaded'); }); });

  /* ---------- Шапка ---------- */
  var header = $('[data-header]'), hero = $('[data-hero]');
  function onScroll() {
    var limit = hero ? Math.max(hero.offsetHeight - 120, 80) : 80;
    header.classList.toggle('is-compact', window.scrollY > limit);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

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

  /* ---------- Hero: три сценария ---------- */
  var SCENES = [
    { text: 'Предварительно оцениваем автомобиль, объясняем порядок оформления и помогаем пройти весь процесс без непонятных шагов.', link: 'Узнать подробности', href: '/zalog-avto/', service: 'Деньги под залог автомобиля' },
    { text: 'Организуем оценку, согласуем предложение и сопровождаем сделку. Без долгих показов, бесконечных звонков и неопределённости.', link: 'Оценить автомобиль', href: '/vykup-avto/', service: 'Срочный выкуп автомобиля' },
    { text: 'Подберём и привезём автомобиль нужной марки и комплектации из подходящей страны. Проверка, логистика и оформление — под контролем.', link: 'Подобрать автомобиль', href: '#strany', service: 'Параллельный импорт' }
  ];
  var SLIDE_MS = 6500, SCENE_MS = 1200;
  if (hero) {
    var slides = $$('.hero-slide', hero), tabs = $$('.hero-tab', hero);
    var caption = $('.hero-caption', hero), capText = $('[data-caption]', hero), capLink = $('[data-caption-link]', hero);
    var pauseBtn = $('[data-pause]', hero), frame = $('[data-hero-frame]', hero);
    var current = 0, busy = false, pending = null, timer = null;
    var userPaused = reduce.matches, focusInside = false, visible = true, pageVisible = !doc.hidden;
    var linkBase = capLink.getAttribute('href').replace(/\/zalog-avto\/$/, '');
    hero.style.setProperty('--slide-ms', SLIDE_MS + 'ms');

    function playing() { return !userPaused && !focusInside && visible && pageVisible && !reduce.matches; }
    function schedule() {
      clearTimeout(timer);
      hero.classList.toggle('is-playing', !userPaused && !reduce.matches);
      hero.classList.toggle('is-paused', !playing());
      if (playing()) timer = setTimeout(function () { go(current + 1); }, SLIDE_MS);
    }
    function restartProgress() {
      var bar = tabs[current] && tabs[current].querySelector('.hero-tab-line i');
      if (!bar) return;
      bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
    }
    function setCaption(i) {
      var s = SCENES[i];
      function apply() {
        capText.textContent = s.text;
        capLink.firstChild.nodeValue = s.link + ' ';
        capLink.setAttribute('href', s.href.charAt(0) === '/' ? linkBase + s.href : s.href);
        capLink.setAttribute('data-service', s.service);
        caption.classList.remove('is-swapping');
      }
      if (reduce.matches) return apply();
      caption.classList.add('is-swapping');
      setTimeout(apply, 280);
    }
    function go(next) {
      next = (next + slides.length) % slides.length;
      if (next === current) { schedule(); return; }
      if (busy) { pending = next; return; }
      busy = true;
      var prev = slides[current], incoming = slides[next];
      slides.forEach(function (s) { s.classList.remove('is-prev'); });
      prev.classList.remove('is-active'); prev.classList.add('is-prev');
      tabs[current].classList.remove('is-active'); tabs[current].setAttribute('aria-pressed', 'false');
      current = next;
      tabs[current].classList.add('is-active'); tabs[current].setAttribute('aria-pressed', 'true');
      setCaption(current);
      restartProgress();
      var done = function () {
        incoming.classList.remove('is-entering');
        prev.classList.remove('is-prev');
        busy = false;
        if (pending !== null) { var p = pending; pending = null; go(p); }
      };
      if (reduce.matches) { incoming.classList.add('is-active'); done(); return; }
      incoming.classList.add('is-entering');
      // Масштаб стартует от 1.12 в начале раскрытия — без скачка у уходящего кадра
      requestAnimationFrame(function () { incoming.classList.add('is-active'); });
      setTimeout(done, SCENE_MS);
      schedule();
    }

    tabs.forEach(function (t, i) { t.addEventListener('click', function () { go(i); }); });
    $('[data-prev]', hero).addEventListener('click', function () { go(current - 1); });
    $('[data-next]', hero).addEventListener('click', function () { go(current + 1); });
    pauseBtn.addEventListener('click', function () {
      userPaused = !userPaused;
      pauseBtn.setAttribute('aria-pressed', String(userPaused));
      pauseBtn.setAttribute('aria-label', userPaused ? 'Включить автопереключение' : 'Остановить автопереключение');
      if (!userPaused) restartProgress();
      schedule();
    });
    if (reduce.matches) { pauseBtn.hidden = true; }
    hero.addEventListener('focusin', function () { focusInside = true; schedule(); });
    hero.addEventListener('focusout', function (e) { if (!hero.contains(e.relatedTarget)) { focusInside = false; restartProgress(); schedule(); } });
    doc.addEventListener('visibilitychange', function () { pageVisible = !doc.hidden; if (pageVisible) restartProgress(); schedule(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        var v = en[0].isIntersecting;
        if (v !== visible) { visible = v; if (v) restartProgress(); schedule(); }
      }, { threshold: 0.25 }).observe(frame);
    }
    // Горизонтальный свайп; вертикальный жест остаётся прокруткой (touch-action: pan-y)
    frame.style.touchAction = 'pan-y';
    var sx = null, sy = null;
    frame.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; sx = e.clientX; sy = e.clientY; });
    frame.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy; sx = sy = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) go(current + (dx < 0 ? 1 : -1));
    });
    frame.addEventListener('pointercancel', function () { sx = sy = null; });
    setTimeout(schedule, reduce.matches ? 0 : 1600);
  }

  /* ---------- Появление секций ---------- */
  var reveal = $$('[data-reveal]');
  function showAll() { reveal.forEach(function (el) { el.classList.add('is-in'); }); }
  if (!('IntersectionObserver' in window) || reduce.matches) showAll();
  else {
    // Каскад внутри одной группы-родителя: 70 мс, не больше 4 шагов
    var groups = new Map();
    reveal.forEach(function (el) {
      var p = el.parentNode, n = groups.get(p) || 0;
      el.style.setProperty('--d', Math.min(n, 4) * 70 + 'ms'); groups.set(p, n + 1);
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveal.forEach(function (el) { io.observe(el); });
  }
  window.oaRevealGrid = function (grid) {
    $$('.oc-card', grid).forEach(function (c, i) { c.style.setProperty('--d', (i % 3) * 80 + 'ms'); });
    if (!('IntersectionObserver' in window) || reduce.matches) { grid.classList.add('is-in'); return; }
    var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { grid.classList.add('is-in'); o.disconnect(); } }, { threshold: 0.1 });
    o.observe(grid);
  };

  /* ---------- Световое пятно в тёмной панели ---------- */
  var panel = $('[data-spotlight]');
  if (panel && finePointer.matches && !reduce.matches) {
    var raf = 0;
    panel.addEventListener('pointermove', function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var r = panel.getBoundingClientRect();
        panel.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        panel.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
    panel.addEventListener('pointerenter', function () { panel.classList.add('is-lit'); });
    panel.addEventListener('pointerleave', function () { panel.classList.remove('is-lit'); });
  }

  /* ---------- Лента марок: пауза при касании ---------- */
  var mq = $('.oa-marquee');
  if (mq) {
    mq.addEventListener('touchstart', function () { mq.classList.add('is-touching'); }, { passive: true });
    mq.addEventListener('touchend', function () { setTimeout(function () { mq.classList.remove('is-touching'); }, 2500); }, { passive: true });
  }

  /* ---------- FAQ ---------- */
  $$('.acc-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      btn.closest('.acc-item').classList.toggle('is-open', open);
    });
  });

  /* ---------- Выбранное направление → форма ---------- */
  var serviceSelect = $('#service-select');
  doc.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('[data-service]');
    if (link && serviceSelect) serviceSelect.value = link.getAttribute('data-service');
  });

  /* ---------- Телефон: маска (как на текущем сайте) ---------- */
  var phoneInput = $('input[name="phone"]');
  if (phoneInput) phoneInput.addEventListener('input', function () {
    var digits = phoneInput.value.replace(/\D/g, '').replace(/^8/, '7').slice(0, 11);
    var d = digits.charAt(0) === '7' ? digits.slice(1) : digits;
    var value = '+7';
    if (d.length) value += ' (' + d.slice(0, 3);
    if (d.length >= 3) value += ')';
    if (d.length > 3) value += ' ' + d.slice(3, 6);
    if (d.length > 6) value += '-' + d.slice(6, 8);
    if (d.length > 8) value += '-' + d.slice(8, 10);
    phoneInput.value = value;
  });

  /* ---------- Форма: проверка по полям; отправка — прежний обработчик ---------- */
  var form = $('#lead-form'), status = $('.form-status');
  var LIVE_HOST = /(^|\.)organicauto\.ru$/.test(location.hostname);
  var MSG = {
    name: 'Напишите, как к вам обращаться.',
    phone: 'Укажите телефон полностью: +7 и 10 цифр.',
    service: 'Выберите направление — так мы подготовим нужного специалиста.',
    consent: 'Нужно согласие на обработку данных, иначе мы не сможем связаться.'
  };
  function fieldOf(el) { return el.closest('.field'); }
  function setError(el, msg) {
    var f = fieldOf(el), box = f && f.querySelector('.field-error');
    if (!f) return;
    f.classList.toggle('has-error', !!msg);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (box) box.textContent = msg || '';
  }
  function check(el) {
    var ok;
    if (el.name === 'phone') ok = el.value.replace(/\D/g, '').length === 11;
    else if (el.type === 'checkbox') ok = el.checked;
    else ok = el.value.trim() !== '';
    setError(el, ok ? '' : MSG[el.name]);
    return ok;
  }
  if (form) {
    var required = $$('[required]', form);
    required.forEach(function (el) {
      el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'blur', function () { if (el.value || el.type === 'checkbox' || fieldOf(el).classList.contains('has-error')) check(el); });
      el.addEventListener('input', function () { if (fieldOf(el).classList.contains('has-error')) check(el); });
    });
    var sending = false;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (sending) return;
      var firstBad = null;
      required.forEach(function (el) { if (!check(el) && !firstBad) firstBad = el; });
      status.className = 'form-status';
      if (firstBad) {
        status.textContent = 'Проверьте отмеченные поля.';
        status.classList.add('is-err');
        firstBad.focus();
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      var payload = { data: {
        site: 'organicauto',
        name: form.name.value.trim(),
        phone: form.phone.value.trim(),
        comment: [form.service.value ? 'Услуга: ' + form.service.value : '', form.message.value.trim()].filter(Boolean).join('\n'),
        consent: true, source: 'site-form', status: 'new'
      } };
      sending = true;
      if (btn) btn.disabled = true;
      status.textContent = 'Отправляем…';
      if (!LIVE_HOST) {
        // Превью на GitHub Pages: настоящую заявку не отправляем
        setTimeout(function () {
          sending = false; if (btn) btn.disabled = false;
          status.textContent = 'Это превью: заявка не отправлена. На organicauto.ru форма отправит её как сейчас.';
          status.classList.add('is-ok');
        }, 700);
        return;
      }
      fetch('https://deltamoscow.ru/cms/api/bookings', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) {
        if (!res.ok) throw new Error('bad');
        form.reset();
        status.textContent = 'Спасибо! Заявка отправлена — перезвоним в рабочее время.';
        status.classList.add('is-ok');
      }).catch(function () {
        status.textContent = 'Не удалось отправить. Позвоните: +7 906 935-35-34';
        status.classList.add('is-err');
      }).then(function () {
        sending = false; if (btn) btn.disabled = false;
      });
    });
  }

  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
