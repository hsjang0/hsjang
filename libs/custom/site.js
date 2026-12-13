/* Theme preference and publication dialogs. */
(function () {
  'use strict';

  var STORAGE_KEY = 'theme';
  var root = document.documentElement;

  /* --- theme ------------------------------------------------------------ */
  function stored() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (e) { return null; }
  }

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    var color = document.querySelector('meta[name="theme-color"]');
    if (color) { color.content = theme === 'dark' ? '#191c1d' : '#ffffff'; }
    var btn = document.querySelector('.theme-toggle');
    if (btn) { btn.setAttribute('aria-pressed', String(theme === 'dark')); }
  }

  function systemTheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function initTheme() {
    apply(stored() || systemTheme());

    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onChange = function () { if (!stored()) apply(systemTheme()); };
    if (mq.addEventListener) { mq.addEventListener('change', onChange); }
    else if (mq.addListener) { mq.addListener(onChange); }

    var btn = document.querySelector('.theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      apply(next);
      try { localStorage.setItem(STORAGE_KEY, next); } catch (e) { /* private mode */ }
    });
  }

  /* --- figure popups -------------------------------------------------- */
  function initFigureViewer() {
    var dialog = document.getElementById('paper-figure');
    if (!dialog || !dialog.showModal) return;

    document.querySelectorAll('a.paper-thumb').forEach(function (link) {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        var preview = link.querySelector('img');
        var image = new Image();
        image.alt = preview.alt;
        image.src = preview.currentSrc || preview.src;
        dialog.querySelector('.expanded-art').replaceChildren(image);
        dialog.querySelector('h3').textContent = link.closest('article').querySelector('.paper-title').textContent;
        // Establish the native return target on browsers that leave touch links unfocused.
        link.focus({ preventScroll: true });
        dialog.showModal();
      });
    });
  }

  function initDialogs() {
    initFigureViewer();
    document.addEventListener('click', function (e) {
      var opener = e.target.closest('[data-open]');
      if (opener) {
        var d = document.getElementById(opener.getAttribute('data-open'));
        if (d && d.showModal) { d.showModal(); }
        return;
      }
      var dialog = e.target.closest('dialog');
      if (e.target.closest('[data-close]') && dialog) { dialog.close(); return; }
      if (e.target.tagName === 'DIALOG') {
        var bounds = dialog.getBoundingClientRect();
        if (e.clientX < bounds.left || e.clientX > bounds.right ||
            e.clientY < bounds.top || e.clientY > bounds.bottom) dialog.close();
      }
    });
  }

  function init() { initTheme(); initDialogs(); }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
