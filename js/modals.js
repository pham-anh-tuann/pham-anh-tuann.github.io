/**
 * Interactive Modals (YouTube Video & Appetize Live Mobile Preview),
 * Copy-to-Clipboard, and Floating Toast Notifications.
 */
(function (global) {
  'use strict';

  var App = (global.PortfolioApp = global.PortfolioApp || {});
  var toastTimer = null;
  var lastFocusedEl = null;

  function showToast(message) {
    var toastEl = document.getElementById('toast');
    if (!toastEl) return;
    toastEl.textContent = String(message || '');
    toastEl.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2600);
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_err) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function copyToClipboard(text, label) {
    if (!text) return;
    var done = function () {
      showToast('Đã sao chép ' + (label || 'nội dung'));
    };
    var fail = function () {
      showToast('Không thể tự động sao chép, vui lòng copy thủ công.');
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        if (fallbackCopy(text)) done();
        else fail();
      });
    } else if (fallbackCopy(text)) {
      done();
    } else {
      fail();
    }
  }

  function setGalleryPause(paused) {
    if (App.gallery && typeof App.gallery.setExternalPause === 'function') {
      App.gallery.setExternalPause(paused);
    }
  }

  function openMediaModal(config) {
    var modal = document.getElementById('media-modal');
    var dialog = document.getElementById('media-modal-dialog');
    var titleEl = document.getElementById('media-modal-title');
    var extLink = document.getElementById('media-modal-external');
    var bodyEl = document.getElementById('media-modal-body');
    if (!modal || !dialog || !titleEl || !extLink || !bodyEl) return;

    lastFocusedEl = document.activeElement;
    dialog.classList.toggle('modal-dialog--appetize', Boolean(config.isAppetize));
    titleEl.textContent = config.title || 'Xem bản demo';

    if (config.externalHref) {
      extLink.href = config.externalHref;
      extLink.textContent = config.externalLabel || 'Mở tab mới ↗';
      extLink.hidden = false;
    } else {
      extLink.hidden = true;
    }

    bodyEl.innerHTML = config.bodyHtml || '';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setGalleryPause(true);

    var closeBtn = modal.querySelector('[data-modal-close]');
    if (closeBtn) closeBtn.focus();
  }

  function closeMediaModal() {
    var modal = document.getElementById('media-modal');
    var bodyEl = document.getElementById('media-modal-body');
    if (!modal || !modal.classList.contains('is-open')) return;

    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (bodyEl) bodyEl.innerHTML = '';
    document.body.style.overflow = '';
    setGalleryPause(false);

    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
    lastFocusedEl = null;
  }

  function openVideoModal(rawUrl, title) {
    var state = App.state;
    var safeExternal = state.safeUrl(rawUrl);
    var videoId = state.extractYouTubeId(safeExternal);
    if (!safeExternal || !videoId) {
      showToast('Liên kết video không hợp lệ.');
      return;
    }

    var embedSrc =
      'https://www.youtube-nocookie.com/embed/' +
      encodeURIComponent(videoId) +
      '?autoplay=1&rel=0';
    var safeTitle = state.escapeHtml(title || 'Video demo dự án');

    openMediaModal({
      title: title || 'Video demo dự án',
      externalHref: safeExternal,
      externalLabel: 'Mở trên YouTube ↗',
      isAppetize: false,
      bodyHtml:
        '<div class="modal-video-wrap">' +
        '<iframe src="' +
        embedSrc +
        '" title="' +
        safeTitle +
        '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" ' +
        'referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>' +
        '</div>'
    });
  }

  function openAppetizeModal(rawUrl, title) {
    var state = App.state;
    var safeExternal = state.safeUrl(rawUrl);
    if (!safeExternal || !/^https:\/\/([a-z0-9-]+\.)?appetize\.io\//i.test(safeExternal)) {
      showToast('Liên kết bản chạy thử Appetize không hợp lệ.');
      return;
    }

    var safeTitle = state.escapeHtml(title || 'Chạy thử ứng dụng Android');
    openMediaModal({
      title: title || 'Chạy thử ứng dụng Android',
      externalHref: safeExternal,
      externalLabel: 'Mở toàn màn hình ↗',
      isAppetize: true,
      bodyHtml:
        '<div class="modal-appetize-wrap">' +
        '<iframe src="' +
        state.escapeHtml(safeExternal) +
        '" title="' +
        safeTitle +
        '" allow="camera; microphone"></iframe>' +
        '</div>'
    });
  }

  function handleClick(event) {
    var videoBtn = event.target.closest('[data-video-url]');
    if (videoBtn) {
      event.preventDefault();
      openVideoModal(videoBtn.getAttribute('data-video-url'), videoBtn.getAttribute('data-modal-title'));
      return;
    }

    var appBtn = event.target.closest('[data-appetize-url]');
    if (appBtn) {
      event.preventDefault();
      openAppetizeModal(appBtn.getAttribute('data-appetize-url'), appBtn.getAttribute('data-modal-title'));
      return;
    }

    var copyBtn = event.target.closest('[data-copy-text]');
    if (copyBtn) {
      event.preventDefault();
      copyToClipboard(copyBtn.getAttribute('data-copy-text'), copyBtn.getAttribute('data-copy-label'));
      return;
    }

    if (event.target.closest('[data-modal-close]')) {
      closeMediaModal();
      return;
    }

    var modal = document.getElementById('media-modal');
    if (modal && event.target === modal) {
      closeMediaModal();
    }
  }

  function handleKeydown(event) {
    if (event.key === 'Escape') {
      closeMediaModal();
    }
  }

  function init() {
    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKeydown);
  }

  App.modals = {
    init: init,
    showToast: showToast,
    copyToClipboard: copyToClipboard,
    openVideoModal: openVideoModal,
    openAppetizeModal: openAppetizeModal,
    closeMediaModal: closeMediaModal
  };
})(window);
