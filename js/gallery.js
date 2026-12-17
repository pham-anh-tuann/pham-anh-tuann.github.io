/**
 * Interactive 3:4 Portrait Crossfade Photo Gallery + Fullscreen Lightbox.
 * Supports auto-advance (5.5s), hover/focus/external pause, Prev/Next,
 * thumbnails, keyboard navigation, touch swipe, and live object-position updates.
 */
(function (global) {
  'use strict';

  var App = (global.PortfolioApp = global.PortfolioApp || {});
  var AUTO_INTERVAL_MS = 5500;

  var photos = [];
  var currentIndex = 0;
  var userPaused = false;
  var hoverPaused = false;
  var externalPaused = false;
  var lightboxOpen = false;
  var timerId = null;
  var touchStartX = null;

  var ICONS = {
    prev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    next: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    pause: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
    play: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    expand: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>'
  };

  function clampPercent(val, fallback) {
    var num = Number(val);
    return isNaN(num) ? fallback : Math.max(0, Math.min(100, Math.round(num)));
  }

  function isEffectivelyPaused() {
    return userPaused || hoverPaused || externalPaused || lightboxOpen || photos.length <= 1;
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function syncPauseVisual() {
    var card = document.querySelector('#hero-gallery-mount .gallery-card');
    if (card) card.classList.toggle('is-paused', isEffectivelyPaused());

    var toggleBtn = document.querySelector('#hero-gallery-mount [data-gallery-toggle]');
    if (toggleBtn) {
      toggleBtn.innerHTML = userPaused ? ICONS.play : ICONS.pause;
      toggleBtn.setAttribute('aria-label', userPaused ? 'Tiếp tục trình chiếu ảnh' : 'Tạm dừng trình chiếu ảnh');
      toggleBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
    }
  }

  function restartTimer() {
    stopTimer();
    syncPauseVisual();
    if (isEffectivelyPaused()) return;
    timerId = setInterval(function () {
      goTo(currentIndex + 1, false);
    }, AUTO_INTERVAL_MS);
  }

  function syncLightboxView() {
    var item = photos[currentIndex];
    if (!item) return;
    var img = document.getElementById('lightbox-img');
    var caption = document.getElementById('lightbox-caption');
    var counter = document.getElementById('lightbox-counter');
    var src = App.state.safeUrl(item.src, { allowDataImage: true });
    if (img && src) {
      img.src = src;
      img.alt = item.alt || item.caption || 'Ảnh Phạm Anh Tuấn';
    }
    if (caption) caption.textContent = item.caption || '';
    if (counter) counter.textContent = currentIndex + 1 + ' / ' + photos.length;
  }

  function goTo(index, resetCycle) {
    if (!photos.length) return;
    currentIndex = (index + photos.length) % photos.length;
    var mount = document.getElementById('hero-gallery-mount');
    if (!mount) return;

    var slides = mount.querySelectorAll('.gallery-slide');
    var thumbs = mount.querySelectorAll('.gallery-thumb');
    for (var i = 0; i < slides.length; i++) {
      var active = i === currentIndex;
      slides[i].classList.toggle('is-active', active);
      slides[i].setAttribute('aria-hidden', active ? 'false' : 'true');
    }
    for (var j = 0; j < thumbs.length; j++) {
      var thumbActive = j === currentIndex;
      thumbs[j].classList.toggle('is-active', thumbActive);
      thumbs[j].setAttribute('aria-current', thumbActive ? 'true' : 'false');
    }

    var item = photos[currentIndex];
    var tagEl = mount.querySelector('[data-gallery-tag]');
    var captionEl = mount.querySelector('[data-gallery-caption]');
    if (tagEl) tagEl.textContent = item.tag || 'Ảnh cá nhân';
    if (captionEl) captionEl.textContent = item.caption || '';

    if (resetCycle) restartTimer();
    if (lightboxOpen) syncLightboxView();
  }

  function openLightbox(index) {
    var modal = document.getElementById('lightbox-modal');
    if (!modal || !photos.length) return;
    if (typeof index === 'number') {
      currentIndex = (index + photos.length) % photos.length;
      goTo(currentIndex, false);
    }
    lightboxOpen = true;
    syncLightboxView();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    restartTimer();
    var closeBtn = modal.querySelector('[data-lightbox-close]');
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    var modal = document.getElementById('lightbox-modal');
    if (!modal || !lightboxOpen) return;
    lightboxOpen = false;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    restartTimer();
  }

  function render(photoList) {
    var mount = document.getElementById('hero-gallery-mount');
    if (!mount) return;
    var state = App.state;

    photos = Array.isArray(photoList)
      ? photoList.filter(function (p) { return Boolean(p && state.safeUrl(p.src, { allowDataImage: true })); })
      : [];

    if (!photos.length) {
      mount.innerHTML = '';
      stopTimer();
      return;
    }
    if (currentIndex >= photos.length) currentIndex = 0;

    var slidesHtml = photos.map(function (item, idx) {
      var src = state.escapeHtml(state.safeUrl(item.src, { allowDataImage: true }));
      var alt = state.escapeHtml(item.alt || item.caption || 'Ảnh cá nhân Phạm Anh Tuấn');
      var pos = clampPercent(item.posX, 50) + '% ' + clampPercent(item.posY, 30) + '%';
      var active = idx === currentIndex;
      return (
        '<div class="gallery-slide' + (active ? ' is-active' : '') + '" data-slide-index="' + idx +
        '" aria-hidden="' + (active ? 'false' : 'true') + '">' +
        '<img src="' + src + '" alt="' + alt + '" loading="' + (idx === 0 ? 'eager' : 'lazy') +
        '" style="object-position:' + pos + '"></div>'
      );
    }).join('');

    var thumbsHtml = photos.map(function (item, idx) {
      var src = state.escapeHtml(state.safeUrl(item.src, { allowDataImage: true }));
      var pos = clampPercent(item.posX, 50) + '% ' + clampPercent(item.posY, 30) + '%';
      var active = idx === currentIndex;
      var label = state.escapeHtml(item.tag || item.caption || '');
      return (
        '<button type="button" class="gallery-thumb' + (active ? ' is-active' : '') +
        '" data-gallery-thumb="' + idx + '" aria-label="Xem ảnh ' + (idx + 1) + ': ' + label +
        '" aria-current="' + (active ? 'true' : 'false') + '">' +
        '<img src="' + src + '" alt="" loading="lazy" style="object-position:' + pos + '">' +
        '<span class="gallery-thumb__bar" aria-hidden="true"></span></button>'
      );
    }).join('');

    var activePhoto = photos[currentIndex];
    var navButtons = photos.length > 1
      ? '<button type="button" class="gallery-icon-btn gallery-nav-btn gallery-nav-btn--prev" data-gallery-prev aria-label="Ảnh trước">' + ICONS.prev + '</button>' +
        '<button type="button" class="gallery-icon-btn gallery-nav-btn gallery-nav-btn--next" data-gallery-next aria-label="Ảnh tiếp theo">' + ICONS.next + '</button>'
      : '';

    mount.innerHTML =
      '<div class="gallery-card" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Bộ sưu tập ảnh cá nhân Phạm Anh Tuấn">' +
      '<div class="gallery-stage" data-gallery-stage>' + slidesHtml +
      '<div class="gallery-toolbar">' +
      '<button type="button" class="gallery-icon-btn" data-gallery-toggle aria-label="Tạm dừng trình chiếu ảnh" aria-pressed="false">' + ICONS.pause + '</button>' +
      '<button type="button" class="gallery-icon-btn" data-gallery-expand aria-label="Xem ảnh toàn màn hình">' + ICONS.expand + '</button>' +
      '</div>' + navButtons +
      '<div class="gallery-overlay"><div>' +
      '<span class="gallery-tag" data-gallery-tag>' + state.escapeHtml(activePhoto.tag || 'Ảnh cá nhân') + '</span>' +
      '<p class="gallery-caption" data-gallery-caption>' + state.escapeHtml(activePhoto.caption || '') + '</p>' +
      '</div></div></div>' +
      (photos.length > 1 ? '<div class="gallery-thumbs">' + thumbsHtml + '</div>' : '') +
      '</div>';

    restartTimer();
  }

  function updatePhotoPosition(index, posX, posY) {
    var mount = document.getElementById('hero-gallery-mount');
    if (!mount) return;
    var pos = clampPercent(posX, 50) + '% ' + clampPercent(posY, 30) + '%';
    var slideImg = mount.querySelector('[data-slide-index="' + index + '"] img');
    var thumbImg = mount.querySelector('[data-gallery-thumb="' + index + '"] img');
    if (slideImg) slideImg.style.objectPosition = pos;
    if (thumbImg) thumbImg.style.objectPosition = pos;
  }

  function setExternalPause(paused) {
    externalPaused = Boolean(paused);
    restartTimer();
  }

  function init() {
    var mount = document.getElementById('hero-gallery-mount');
    if (mount) {
      mount.addEventListener('click', function (e) {
        if (e.target.closest('[data-gallery-prev]')) return goTo(currentIndex - 1, true);
        if (e.target.closest('[data-gallery-next]')) return goTo(currentIndex + 1, true);
        if (e.target.closest('[data-gallery-toggle]')) { userPaused = !userPaused; return restartTimer(); }
        if (e.target.closest('[data-gallery-expand]')) return openLightbox(currentIndex);
        var thumb = e.target.closest('[data-gallery-thumb]');
        if (thumb) return goTo(Number(thumb.getAttribute('data-gallery-thumb')), true);
        if (e.target.closest('[data-gallery-stage]')) openLightbox(currentIndex);
      });

      var setHover = function (v) { hoverPaused = v; restartTimer(); };
      mount.addEventListener('mouseenter', function () { setHover(true); });
      mount.addEventListener('mouseleave', function () { setHover(false); });
      mount.addEventListener('focusin', function () { setHover(true); });
      mount.addEventListener('focusout', function () { setHover(false); });

      mount.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(currentIndex - 1, true); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); goTo(currentIndex + 1, true); }
      });

      mount.addEventListener('touchstart', function (e) {
        touchStartX = e.touches && e.touches[0] ? e.touches[0].clientX : null;
      }, { passive: true });
      mount.addEventListener('touchend', function (e) {
        if (touchStartX === null || !e.changedTouches || !e.changedTouches[0]) return;
        var delta = e.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(delta) > 40) goTo(delta < 0 ? currentIndex + 1 : currentIndex - 1, true);
      }, { passive: true });
    }

    var lightbox = document.getElementById('lightbox-modal');
    if (lightbox) {
      lightbox.addEventListener('click', function (e) {
        if (e.target.closest('[data-lightbox-close]') || e.target === lightbox) return closeLightbox();
        if (e.target.closest('[data-lightbox-prev]')) return goTo(currentIndex - 1, false);
        if (e.target.closest('[data-lightbox-next]')) return goTo(currentIndex + 1, false);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (!lightboxOpen) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') goTo(currentIndex - 1, false);
      else if (e.key === 'ArrowRight') goTo(currentIndex + 1, false);
    });
  }

  App.gallery = {
    init: init,
    render: render,
    goTo: goTo,
    openLightbox: openLightbox,
    closeLightbox: closeLightbox,
    updatePhotoPosition: updatePhotoPosition,
    setExternalPause: setExternalPause
  };
})(window);
