/* =============================================================================
   DejaVu Softworks — Shared site runtime (no dependencies, no build step)
   - EN / ES i18n engine with persistence across pages (localStorage)
   - Accessible <dialog> helpers (Esc, click outside, scroll lock, focus return)
   - Screenshot lightbox (← → Esc) for any `.gallery`
   - Press Kit dialog on game pages (body[data-game])
   Load order on every page (end of <body>):
     [games-data.js] -> scripts.js -> page script (DV.extend / DV.onLangChange)
   ============================================================================= */
(function () {
  'use strict';

  var STORAGE_KEY = 'dejavu-lang';
  var SUPPORTED = ['en', 'es'];
  var DATA = window.DEJAVU_DATA || { studio: null, games: [] };
  var body = document.body;
  var ROOT = (body && body.dataset.root) || '';

  /* ---------------------------------------------------------------------------
   * 1. SHARED DICTIONARY (header, footer, dialogs, lightbox, press kit)
   * ------------------------------------------------------------------------- */
  var DICT = {
    en: {
      'skip': 'Skip to content',
      'lang.label': 'Language',
      'nav.games': 'Games',
      'nav.main': 'Main navigation',
      'crumb.label': 'Breadcrumb',
      'crumb.home': 'Home',
      'crumb.games': 'Games',
      'footer.privacy': 'Privacy Policy',
      'modal.close': 'Close',
      'modal.closeAria': 'Close dialog',
      'lb.label': 'Screenshot viewer',
      'lb.close': 'Close image viewer',
      'lb.prev': 'Previous image',
      'lb.next': 'Next image',
      'shots.open': 'Open full size',
      'pk.open': 'Press Kit',
      'pk.kicker': 'Press Kit · Media',
      'pk.factSheet': 'Fact sheet',
      'pk.developer': 'Developer',
      'pk.tags': 'Tags',
      'pk.links': 'Links',
      'pk.pitch': 'Pitch',
      'pk.bio': 'Studio bio',
      'pk.copyPitch': 'Copy Pitch',
      'pk.copyBio': 'Copy Studio Bio',
      'pk.copied': 'Copied ✓',
      'pk.copyFail': 'Copy failed — select the text manually',
      'pk.download': 'Download press kit (.zip)',
      'spec.genre': 'Genre',
      'spec.visual': 'Visual Style',
      'spec.scope': 'Format / Scope',
      'spec.store': 'Platforms',
      'nav.back': 'Back to catalog',
      'nav.next': 'Next game'
    },
    es: {
      'skip': 'Saltar al contenido',
      'lang.label': 'Idioma',
      'nav.games': 'Juegos',
      'nav.main': 'Navegación principal',
      'crumb.label': 'Ruta de navegación',
      'crumb.home': 'Inicio',
      'crumb.games': 'Juegos',
      'footer.privacy': 'Política de privacidad',
      'modal.close': 'Cerrar',
      'modal.closeAria': 'Cerrar ventana',
      'lb.label': 'Visor de capturas',
      'lb.close': 'Cerrar visor de imágenes',
      'lb.prev': 'Imagen anterior',
      'lb.next': 'Imagen siguiente',
      'shots.open': 'Ver a tamaño completo',
      'pk.open': 'Press Kit',
      'pk.kicker': 'Press Kit · Prensa',
      'pk.factSheet': 'Ficha rápida',
      'pk.developer': 'Desarrollador',
      'pk.tags': 'Etiquetas',
      'pk.links': 'Enlaces',
      'pk.pitch': 'Descripción',
      'pk.bio': 'Bio del estudio',
      'pk.copyPitch': 'Copiar descripción',
      'pk.copyBio': 'Copiar bio del estudio',
      'pk.copied': '¡Copiado! ✓',
      'pk.copyFail': 'No se pudo copiar: selecciona el texto manualmente',
      'pk.download': 'Descargar press kit (.zip)',
      'spec.genre': 'Género',
      'spec.visual': 'Estilo visual',
      'spec.scope': 'Formato / Alcance',
      'spec.store': 'Plataformas',
      'nav.back': 'Volver al catálogo',
      'nav.next': 'Siguiente juego'
    }
  };

  if (DATA.studio && DATA.studio.bio) {
    DICT.en['studio.summary'] = DATA.studio.bio.en;
    DICT.es['studio.summary'] = DATA.studio.bio.es;
  }

  var listeners = [];
  var state = { lang: 'en' };

  function readStoredLang() {
    try {
      var v = window.localStorage.getItem(STORAGE_KEY);
      return SUPPORTED.indexOf(v) !== -1 ? v : null;
    } catch (e) {
      return null;
    }
  }

  function storeLang(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* storage unavailable (private mode / file://) — ignore */
    }
  }

  function t(key, vars) {
    var str = DICT[state.lang][key];
    if (str === undefined) str = DICT.en[key];
    if (str === undefined) return key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        str = str.split('{' + k + '}').join(vars[k]);
      });
    }
    return str;
  }

  function extend(dict) {
    Object.keys(dict || {}).forEach(function (lang) {
      if (!DICT[lang]) DICT[lang] = {};
      Object.assign(DICT[lang], dict[lang]);
    });
  }

  function applyStatic(root) {
    var scope = root || document;
    scope.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (DICT[state.lang][key] !== undefined || DICT.en[key] !== undefined) el.textContent = t(key);
    });
    scope.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
  }

  function setLang(lang, opts) {
    if (SUPPORTED.indexOf(lang) === -1) lang = 'en';
    state.lang = lang;
    document.documentElement.lang = lang;
    if (DICT[lang]['doc.title']) document.title = DICT[lang]['doc.title'];

    document.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang-btn') === lang));
    });

    applyStatic(document);
    if (!opts || opts.persist !== false) storeLang(lang);
    listeners.forEach(function (fn) {
      try {
        fn(lang);
      } catch (err) {
        console.error(err);
      }
    });
  }

  function onLangChange(fn) {
    listeners.push(fn);
  }

  /* ---------------------------------------------------------------------------
   * 2. HELPERS
   * ------------------------------------------------------------------------- */
  function asset(path) {
    if (!path) return '';
    if (/^(https?:)?\/\//.test(path) || path.charAt(0) === '/') return path;
    return ROOT + path;
  }

  function getGame(id) {
    return (DATA.games || []).filter(function (g) {
      return g.id === id;
    })[0] || null;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function themeStyle(game) {
    if (!game || !game.theme) return '';
    var th = game.theme;
    return '--game-primary:' + th.primary + ';--game-primary-hover:' + (th.primaryHover || th.primary) +
      ';--game-secondary:' + th.secondary + ';--game-secondary-ink:' + (th.secondaryInk || '#121212') + ';';
  }

  // Polite live region for short announcements (copy feedback, etc.)
  var liveRegion = document.createElement('div');
  liveRegion.className = 'sr-only';
  liveRegion.setAttribute('role', 'status');
  liveRegion.setAttribute('aria-live', 'polite');
  body.appendChild(liveRegion);

  function announce(msg) {
    liveRegion.textContent = '';
    window.setTimeout(function () {
      liveRegion.textContent = msg;
    }, 30);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      (document.querySelector('dialog[open]') || document.body).appendChild(ta);
      ta.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {
        ok = false;
      }
      ta.remove();
      ok ? resolve() : reject(new Error('copy failed'));
    });
  }

  /* ---------------------------------------------------------------------------
   * 3. DIALOGS — native <dialog> + scroll lock + light dismiss + focus return
   * ------------------------------------------------------------------------- */
  var openDialogs = [];

  function syncScrollLock() {
    document.documentElement.classList.toggle('is-locked', openDialogs.length > 0);
  }

  function setupDialog(dlg) {
    if (dlg.dataset.dvReady) return;
    dlg.dataset.dvReady = '1';

    // Light dismiss: only when the press started AND ended on the backdrop
    var downOnBackdrop = false;
    dlg.addEventListener('pointerdown', function (e) {
      downOnBackdrop = e.target === dlg;
    });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg && downOnBackdrop) closeDialog(dlg);
      downOnBackdrop = false;
    });

    dlg.querySelectorAll('[data-dialog-close]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeDialog(dlg);
      });
    });

    dlg.addEventListener('close', function () {
      openDialogs = openDialogs.filter(function (d) {
        return d !== dlg;
      });
      syncScrollLock();
      var trigger = dlg._dvTrigger;
      dlg._dvTrigger = null;
      if (typeof dlg._dvOnClose === 'function') dlg._dvOnClose();
      if (trigger && document.contains(trigger) && typeof trigger.focus === 'function') {
        trigger.focus({ preventScroll: true });
      } else if (dlg._dvFallbackFocus) {
        var fb = dlg._dvFallbackFocus();
        if (fb) fb.focus({ preventScroll: true });
      }
    });
  }

  function openDialog(dlg, trigger) {
    setupDialog(dlg);
    dlg._dvTrigger = trigger || document.activeElement;
    if (dlg.open) return;
    if (typeof dlg.showModal === 'function') {
      dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
    openDialogs.push(dlg);
    syncScrollLock();
    var initial = dlg.querySelector('[autofocus], [data-dialog-initial]');
    if (initial) initial.focus();
  }

  function closeDialog(dlg) {
    if (!dlg.open) return;
    if (typeof dlg.close === 'function') {
      dlg.close();
    } else {
      dlg.removeAttribute('open');
      dlg.dispatchEvent(new Event('close'));
    }
  }

  var ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_PREV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var ICON_NEXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';

  /* ---------------------------------------------------------------------------
   * 4. LIGHTBOX — any `.gallery` containing `.gallery-item` buttons with <img>
   * ------------------------------------------------------------------------- */
  function initLightbox() {
    var galleries = document.querySelectorAll('.gallery');
    if (!galleries.length) return;

    var dlg = document.createElement('dialog');
    dlg.className = 'comic-dialog comic-dialog--lightbox';
    dlg.setAttribute('data-i18n-aria', 'lb.label');
    dlg.innerHTML =
      '<div class="comic-dialog__top comic-dialog__top--slim">' +
        '<span class="lightbox__counter" aria-live="polite"></span>' +
        '<button type="button" class="icon-btn" data-dialog-close data-i18n-aria="lb.close">' + ICON_CLOSE + '</button>' +
      '</div>' +
      '<div class="lightbox__view">' +
        '<button type="button" class="icon-btn lightbox__nav lightbox__nav--prev" data-i18n-aria="lb.prev">' + ICON_PREV + '</button>' +
        '<img class="lightbox__img" alt="" />' +
        '<button type="button" class="icon-btn lightbox__nav lightbox__nav--next" data-i18n-aria="lb.next">' + ICON_NEXT + '</button>' +
      '</div>';
    body.appendChild(dlg);
    applyStatic(dlg);

    var img = dlg.querySelector('.lightbox__img');
    var counter = dlg.querySelector('.lightbox__counter');
    var prevBtn = dlg.querySelector('.lightbox__nav--prev');
    var nextBtn = dlg.querySelector('.lightbox__nav--next');
    var items = [];
    var index = 0;

    function render() {
      if (!items.length) return;
      var current = items[index];
      img.src = current.currentSrc || current.src;
      img.alt = current.alt || '';
      counter.textContent = (index + 1) + ' / ' + items.length;
      var multi = items.length > 1;
      prevBtn.hidden = !multi;
      nextBtn.hidden = !multi;
    }

    function step(delta) {
      if (items.length <= 1) return;
      index = (index + delta + items.length) % items.length;
      render();
    }

    prevBtn.addEventListener('click', function () { step(-1); });
    nextBtn.addEventListener('click', function () { step(1); });

    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        step(1);
      }
    });

    dlg._dvOnClose = function () {
      img.removeAttribute('src');
    };

    galleries.forEach(function (gallery) {
      var buttons = Array.prototype.slice.call(gallery.querySelectorAll('.gallery-item'));
      var imgs = buttons.map(function (b) { return b.querySelector('img'); });
      buttons.forEach(function (btn, i) {
        btn.addEventListener('click', function () {
          items = imgs;
          index = i;
          render();
          openDialog(dlg, btn);
          dlg.querySelector('[data-dialog-close]').focus();
        });
      });
    });

    function labelButtons() {
      galleries.forEach(function (gallery) {
        gallery.querySelectorAll('.gallery-item').forEach(function (btn) {
          var im = btn.querySelector('img');
          btn.setAttribute('aria-label', (im && im.alt ? im.alt + ' — ' : '') + t('shots.open'));
        });
      });
    }
    labelButtons();
    onLangChange(labelButtons);
  }

  /* ---------------------------------------------------------------------------
   * 5. PRESS KIT — game pages only (body[data-game] + [data-presskit-open])
   * ------------------------------------------------------------------------- */
  function initPressKit() {
    var openers = document.querySelectorAll('[data-presskit-open]');
    var game = getGame(body.dataset.game);
    if (!openers.length || !game) return;

    var studioName = (DATA.studio && DATA.studio.name) || 'DejaVu Softworks';
    var dlg = document.createElement('dialog');
    dlg.className = 'comic-dialog comic-dialog--compact';
    dlg.setAttribute('aria-labelledby', 'pk-title');
    dlg.setAttribute('style', themeStyle(game));
    body.appendChild(dlg);

    function render() {
      var lang = state.lang;
      var hasZip = Boolean(game.pressKitUrl);
      var bio = (DATA.studio && DATA.studio.bio && DATA.studio.bio[lang]) || '';

      dlg.innerHTML =
        '<div class="comic-dialog__top">' +
          '<div class="comic-dialog__heading">' +
            '<p class="meta-tags">' + escapeHtml(t('pk.kicker')) + '</p>' +
            '<h2 id="pk-title" class="comic-dialog__title">' + escapeHtml(game.title) + '</h2>' +
          '</div>' +
          '<button type="button" class="icon-btn" data-dialog-close aria-label="' + escapeHtml(t('modal.closeAria')) + '">' + ICON_CLOSE + '</button>' +
        '</div>' +
        '<div class="comic-dialog__body">' +
          '<h3 class="section-label">' + escapeHtml(t('pk.factSheet')) + '</h3>' +
          '<dl class="spec-grid">' +
            cell(t('pk.developer'), escapeHtml(studioName)) +
            cell(t('spec.genre'), escapeHtml(game.specs.genre[lang])) +
            cell(t('spec.visual'), escapeHtml(game.specs.visual[lang])) +
            cell(t('spec.scope'), escapeHtml(game.specs.scope[lang])) +
            cell(t('spec.store'), escapeHtml(game.specs.store[lang])) +
            cell(t('pk.tags'), escapeHtml(game.tags[lang].join(' · '))) +
            cell(t('pk.links'),
              '<a href="' + escapeHtml(game.playUrl) + '" target="_blank" rel="noopener noreferrer">Google Play ↗</a> · ' +
              '<a href="' + escapeHtml(game.itchUrl) + '" target="_blank" rel="noopener noreferrer">itch.io ↗</a>', true) +
          '</dl>' +
          '<section class="pk-block">' +
            '<div class="pk-block__head">' +
              '<h3 class="section-label">' + escapeHtml(t('pk.pitch')) + '</h3>' +
              '<button type="button" class="btn btn--secondary btn--small" data-copy="pitch">' + escapeHtml(t('pk.copyPitch')) + '</button>' +
            '</div>' +
            '<p class="pk-text">' + escapeHtml(game.description[lang]) + '</p>' +
          '</section>' +
          '<section class="pk-block">' +
            '<div class="pk-block__head">' +
              '<h3 class="section-label">' + escapeHtml(t('pk.bio')) + '</h3>' +
              '<button type="button" class="btn btn--secondary btn--small" data-copy="bio">' + escapeHtml(t('pk.copyBio')) + '</button>' +
            '</div>' +
            '<p class="pk-text">' + escapeHtml(bio) + '</p>' +
          '</section>' +
        '</div>' +
        '<div class="comic-dialog__actions">' +
          (hasZip
            ? '<a class="btn btn--primary" href="' + escapeHtml(asset(game.pressKitUrl)) + '" download>' + escapeHtml(t('pk.download')) + ' <span class="btn__icon" aria-hidden="true">↓</span></a>'
            : '') +
          '<button type="button" class="btn btn--ghost btn--end" data-dialog-close>' + escapeHtml(t('modal.close')) + '</button>' +
        '</div>';

      dlg.appendChild(liveRegion);
      setupDialogButtons();
    }

    function cell(label, valueHtml, full) {
      return '<div class="spec-cell' + (full ? ' spec-cell--full' : '') + '"><dt>' + escapeHtml(label) + '</dt><dd>' + valueHtml + '</dd></div>';
    }

    function setupDialogButtons() {
      dlg.querySelectorAll('[data-dialog-close]').forEach(function (btn) {
        btn.addEventListener('click', function () { closeDialog(dlg); });
      });
      dlg.querySelectorAll('[data-copy]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var lang = state.lang;
          var kind = btn.getAttribute('data-copy');
          var text = kind === 'pitch'
            ? game.description[lang]
            : (DATA.studio && DATA.studio.bio ? DATA.studio.bio[lang] : '');
          var original = t(kind === 'pitch' ? 'pk.copyPitch' : 'pk.copyBio');
          copyText(text).then(function () {
            btn.textContent = t('pk.copied');
            announce(t('pk.copied'));
          }, function () {
            btn.textContent = t('pk.copyFail');
            announce(t('pk.copyFail'));
          }).then(function () {
            window.clearTimeout(btn._resetLabel);
            btn._resetLabel = window.setTimeout(function () { btn.textContent = original; }, 1800);
          });
        });
      });
    }

    // Base listeners (light dismiss / close event) only once
    setupDialog(dlg);
    render();

    openers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        openDialog(dlg, btn);
      });
    });

    onLangChange(function () {
      var wasOpen = dlg.open;
      var focusedCopy = document.activeElement && dlg.contains(document.activeElement)
        ? document.activeElement.getAttribute('data-copy')
        : null;
      render();
      if (wasOpen) {
        var target = focusedCopy ? dlg.querySelector('[data-copy="' + focusedCopy + '"]') : dlg.querySelector('[data-dialog-close]');
        if (target) target.focus();
      }
    });
  }

  /* ---------------------------------------------------------------------------
   * 6. BOOT
   * ------------------------------------------------------------------------- */
  document.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setLang(btn.getAttribute('data-lang-btn'));
    });
  });

  window.DV = {
    t: t,
    extend: extend,
    setLang: setLang,
    onLangChange: onLangChange,
    get lang() { return state.lang; },
    asset: asset,
    getGame: getGame,
    games: DATA.games || [],
    studio: DATA.studio,
    escapeHtml: escapeHtml,
    themeStyle: themeStyle,
    openDialog: openDialog,
    closeDialog: closeDialog,
    setupDialog: setupDialog,
    announce: announce,
    icons: { close: ICON_CLOSE, prev: ICON_PREV, next: ICON_NEXT }
  };

  function boot() {
    initLightbox();
    initPressKit();
    setLang(readStoredLang() || document.documentElement.lang || 'en', { persist: false });
  }

  // Page scripts placed after this file register their dictionaries first.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    window.setTimeout(boot, 0);
  }
})();
