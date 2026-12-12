// Мини-каталог на главной organicauto.ru: свежие машины со страницы /katalog/ (её копию держит Beget).
// Редизайн 2026: 6 карточек, собственные стили главной (home.css) вместо /_embed/catalog.css.
// Если каталог недоступен, остаётся заголовок с кнопкой «Смотреть каталог». Код — deploy/beget/ в pizko/organicauto.
// data-fallback / data-origin задаются только в превью (GitHub Pages), где /katalog/ нет.
(function () {
  var box = document.getElementById('oa-home-catalog');
  if (!box) return;
  var grid = box.querySelector('.oc-grid'), count = box.querySelector('[data-oa-count]');
  var limit = parseInt(box.getAttribute('data-limit'), 10) || 6;
  var fallback = box.getAttribute('data-fallback'), origin = box.getAttribute('data-origin') || '';
  function fail() { box.classList.add('is-failed'); grid.removeAttribute('aria-busy'); }
  if (!window.fetch || !window.DOMParser) return fail();
  function load(url) {
    return fetch(url, {credentials: 'same-origin'}).then(function (r) {
      if (!r.ok) throw new Error('catalog ' + r.status);
      return r.text();
    });
  }
  var usedFallback = false;
  load('/katalog/').catch(function (e) {
    if (!fallback) throw e;
    usedFallback = true;
    return load(fallback);
  }).then(function (html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var cards = doc.querySelectorAll('a.oc-card');
    if (!cards.length) throw new Error('no cards');
    grid.innerHTML = '';
    for (var i = 0; i < cards.length && i < limit; i++) {
      var card = document.importNode(cards[i], true);
      if (origin) {
        if (card.getAttribute('href').charAt(0) === '/') card.setAttribute('href', origin + card.getAttribute('href'));
        var img = card.querySelector('img');
        if (img && img.getAttribute('src').charAt(0) === '/') img.setAttribute('src', origin + img.getAttribute('src'));
      }
      var im = card.querySelector('img');
      if (im) { im.setAttribute('width', '800'); im.setAttribute('height', '600'); im.setAttribute('decoding', 'async'); }
      grid.appendChild(card);
    }
    var found = (doc.body.textContent.match(/Найдено:\s*(\d+)/) || [])[1];
    if (found && count) count.textContent = 'Все ' + found + ' авто →';
    grid.removeAttribute('aria-busy');
    box.classList.add('is-ready');
    if (usedFallback) {
      var note = document.createElement('p');
      note.className = 'oc-snapshot-note';
      note.textContent = 'Превью: карточки взяты из снимка каталога organicauto.ru; на сайте они загружаются вживую.';
      grid.parentNode.insertBefore(note, grid.nextSibling);
    }
    if (window.oaRevealGrid) window.oaRevealGrid(grid);
  }).catch(fail);
})();
