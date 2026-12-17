/**
 * Application Bootstrap: initializes modules, mobile navigation drawer,
 * sticky header shadow, scroll-spy active links, and subtle reveal motion.
 */
(function (global) {
  'use strict';

  var App = (global.PortfolioApp = global.PortfolioApp || {});

  function setupMobileNav() {
    var toggle = document.getElementById('nav-toggle');
    var drawer = document.getElementById('mobile-nav');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    toggle.addEventListener('click', function () {
      setOpen(!drawer.classList.contains('is-open'));
    });

    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  function setupHeaderShadow() {
    var header = document.getElementById('site-header');
    var progress = document.getElementById('scroll-progress');
    if (!header && !progress) return;
    var update = function () {
      var y = global.scrollY || 0;
      if (header) header.classList.toggle('is-scrolled', y > 10);
      if (progress) {
        var docH = document.documentElement.scrollHeight - global.innerHeight;
        var pct = docH > 0 ? Math.min(100, Math.max(0, (y / docH) * 100)) : 0;
        progress.style.width = pct.toFixed(1) + '%';
      }
    };
    update();
    global.addEventListener('scroll', update, { passive: true });
  }

  function setupScrollSpy() {
    var sections = document.querySelectorAll('main section[id]');
    var links = document.querySelectorAll('.nav-link[href^="#"]');
    if (!sections.length || !links.length || !('IntersectionObserver' in global)) return;

    var setActive = function (id) {
      for (var i = 0; i < links.length; i++) {
        var active = links[i].getAttribute('href') === '#' + id;
        links[i].classList.toggle('is-active', active);
      }
    };

    var observer = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            setActive(entries[i].target.id);
          }
        }
      },
      { rootMargin: '-32% 0px -58% 0px', threshold: 0.01 }
    );

    for (var j = 0; j < sections.length; j++) {
      observer.observe(sections[j]);
    }
  }

  function setupRevealMotion() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;

    var reduced =
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in global)) {
      for (var i = 0; i < els.length; i++) els[i].classList.add('is-visible');
      return;
    }

    var observer = new IntersectionObserver(
      function (entries, obs) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            entries[i].target.classList.add('is-visible');
            obs.unobserve(entries[i].target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    for (var j = 0; j < els.length; j++) {
      observer.observe(els[j]);
    }

    document.addEventListener('click', function (e) {
      var link = e.target.closest('a[href^="#"]');
      if (!link) return;
      var targetId = (link.getAttribute('href') || '').slice(1);
      if (!targetId) return;
      var section = document.getElementById(targetId);
      if (!section) return;
      if (section.classList.contains('reveal')) section.classList.add('is-visible');
      var nested = section.querySelectorAll('.reveal');
      for (var k = 0; k < nested.length; k++) nested[k].classList.add('is-visible');
    });
  }

  function setupEditorTriggerHook() {
    var openIfAvailable = function () {
      if (App.editor && typeof App.editor.open === 'function') {
        App.editor.open();
      }
    };

    var adminBtn = document.getElementById('open-admin-btn');
    if (adminBtn) {
      adminBtn.addEventListener('click', openIfAvailable);
    }

    // Discreet 5-tap trigger on copyright text (backup shortcut)
    var copyEl = document.getElementById('footer-copy');
    if (copyEl) {
      var tapCount = 0;
      var tapTimer = null;
      copyEl.addEventListener('click', function () {
        if (App.state.isVlanceMode && !App.state.isEditParam) return;
        tapCount += 1;
        clearTimeout(tapTimer);
        if (tapCount >= 5) {
          tapCount = 0;
          openIfAvailable();
          return;
        }
        tapTimer = setTimeout(function () { tapCount = 0; }, 1800);
      });
    }

    document.addEventListener('keydown', function (e) {
      var isSecretKey = (e.ctrlKey && e.shiftKey && (e.key === 'E' || e.key === 'e')) ||
        (e.altKey && (e.key === 'e' || e.key === 'E'));
      if (isSecretKey) {
        if (App.state.isVlanceMode && !App.state.isEditParam) return;
        e.preventDefault();
        openIfAvailable();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    App.state.init();
    App.modals.init();
    App.gallery.init();
    App.render.init();
    App.render.renderAll(App.state.getData());
    App.state.subscribe(App.render.renderAll);

    setupMobileNav();
    setupHeaderShadow();
    setupScrollSpy();
    setupRevealMotion();
    setupEditorTriggerHook();
    if (App.editor && typeof App.editor.init === 'function') {
      App.editor.init();
    }
  });
})(window);
