(function () {
  'use strict';

  var STORAGE_KEY = 'snapstow_lang';

  function detectInitialLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = (params.get('lang') || '').toLowerCase();
      if (q === 'en' || q === 'es') {
        return q;
      }
    } catch (_) {}

    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'es') {
        return saved;
      }
    } catch (_) {}

    var nav = (navigator.language || navigator.userLanguage || 'es').toLowerCase();
    if (nav.indexOf('es') === 0 || nav.indexOf('ca') === 0 || nav.indexOf('gl') === 0 || nav.indexOf('eu') === 0) {
      return 'es';
    }
    if (nav.indexOf('en') === 0) {
      return 'en';
    }
    return 'es';
  }

  function applyLang(lang, persist) {
    var resolved = lang === 'en' ? 'en' : 'es';
    var root = document.documentElement;
    root.setAttribute('data-lang', resolved);
    root.setAttribute('lang', resolved);

    var titleAttr = root.getAttribute('data-title-' + resolved);
    if (titleAttr) {
      document.title = titleAttr;
    }

    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, resolved);
      } catch (_) {}
      try {
        var url = new URL(window.location.href);
        url.searchParams.set('lang', resolved);
        window.history.replaceState({}, '', url.toString());
      } catch (_) {}
    }

    var buttons = document.querySelectorAll('[data-set-lang]');
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var isActive = btn.getAttribute('data-set-lang') === resolved;
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }

    var internalLinks = document.querySelectorAll('a[data-keep-lang]');
    for (var j = 0; j < internalLinks.length; j++) {
      var link = internalLinks[j];
      var baseHref = link.getAttribute('data-base-href') || link.getAttribute('href');
      if (!baseHref || baseHref.indexOf('mailto:') === 0 || baseHref.indexOf('http') === 0) {
        continue;
      }
      link.setAttribute('data-base-href', baseHref);
      var hashIndex = baseHref.indexOf('#');
      var pathPart = hashIndex >= 0 ? baseHref.slice(0, hashIndex) : baseHref;
      var hashPart = hashIndex >= 0 ? baseHref.slice(hashIndex) : '';
      link.setAttribute('href', pathPart + '?lang=' + resolved + hashPart);
    }
  }

  // Apply before first paint when loaded in <head>
  var initial = detectInitialLang();
  applyLang(initial, false);

  document.addEventListener('DOMContentLoaded', function () {
    applyLang(document.documentElement.getAttribute('data-lang') || initial, false);

    var buttons = document.querySelectorAll('[data-set-lang]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function (ev) {
        var targetLang = ev.currentTarget.getAttribute('data-set-lang');
        applyLang(targetLang, true);
      });
    }

    var printButtons = document.querySelectorAll('[data-action="print"]');
    for (var k = 0; k < printButtons.length; k++) {
      printButtons[k].addEventListener('click', function () {
        window.print();
      });
    }
  });
})();
