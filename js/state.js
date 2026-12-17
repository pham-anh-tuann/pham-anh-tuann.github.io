/**
 * Application state, URL mode detection (?mode=vlance, ?edit=1),
 * localStorage draft persistence, and XSS sanitization helpers.
 */
(function (global) {
  'use strict';

  var App = (global.PortfolioApp = global.PortfolioApp || {});
  var STORAGE_KEY = 'pat_portfolio_draft_v1';

  var params = new URLSearchParams(global.location.search || '');
  var isVlanceMode = (params.get('mode') || '').trim().toLowerCase() === 'vlance';
  var isEditParam =
    (params.get('edit') || '').trim() === '1' ||
    (params.get('admin') || '').trim() === '1';

  var currentData = null;
  var listeners = [];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(rawUrl, options) {
    if (!rawUrl || typeof rawUrl !== 'string') return '';
    var trimmed = rawUrl.trim();
    if (!trimmed) return '';

    var opts = options || {};
    var compact = trimmed.replace(/[\u0000-\u001F\u007F\s]+/g, '').toLowerCase();

    // Block dangerous executable schemes
    if (
      compact.indexOf('javascript:') === 0 ||
      compact.indexOf('vbscript:') === 0 ||
      compact.indexOf('data:text/') === 0 ||
      compact.indexOf('data:application/') === 0
    ) {
      return '';
    }

    // Optional base64 image URLs (used by M2 local photo uploads)
    if (opts.allowDataImage && /^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=]+$/i.test(trimmed)) {
      return trimmed;
    }

    // Standard web links
    if (/^https?:\/\//i.test(trimmed)) {
      if (isVlanceMode && /^https?:\/\/(www\.)?zalo\.me\b/i.test(trimmed)) {
        return '';
      }
      return trimmed;
    }

    // Contact links (strictly blocked in vLance mode)
    if (opts.allowContact && !isVlanceMode) {
      if (/^mailto:[^\s<>"]+$/i.test(trimmed) || /^tel:[+0-9()\-\s]+$/i.test(trimmed)) {
        return trimmed;
      }
    }

    // Safe relative asset paths and anchor links
    if (/^(assets\/|\.?\/)?[a-zA-Z0-9_\-./]+$/.test(trimmed) && trimmed.indexOf('//') !== 0) {
      return trimmed;
    }
    if (/^#[a-zA-Z0-9_\-]+$/.test(trimmed)) {
      return trimmed;
    }

    return '';
  }

  function extractYouTubeId(url) {
    if (!url || typeof url !== 'string') return '';
    var match = url.match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/
    );
    return match ? match[1] : '';
  }

  function isValidPortfolioShape(candidate) {
    return Boolean(
      candidate &&
        typeof candidate === 'object' &&
        candidate.profile &&
        typeof candidate.profile.name === 'string' &&
        Array.isArray(candidate.photos) &&
        Array.isArray(candidate.projects) &&
        Array.isArray(candidate.skills)
    );
  }

  function readDraftFromStorage() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return isValidPortfolioShape(parsed) ? parsed : null;
    } catch (_err) {
      return null;
    }
  }

  function getDefaultData() {
    return deepClone(global.PORTFOLIO_DEFAULT_DATA || {});
  }

  function init() {
    var draft = readDraftFromStorage();
    currentData = draft ? draft : getDefaultData();
    return currentData;
  }

  function getData() {
    if (!currentData) init();
    return currentData;
  }

  function notify() {
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](currentData);
      } catch (_err) {
        // Keep other subscribers resilient
      }
    }
  }

  function setData(nextData, options) {
    if (!isValidPortfolioShape(nextData)) return false;
    currentData = deepClone(nextData);
    if (!options || !options.silent) {
      notify();
    }
    return true;
  }

  function saveDraft() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(getData()));
      return { ok: true };
    } catch (err) {
      var isQuota =
        err && (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014);
      return { ok: false, quotaExceeded: Boolean(isQuota), error: err };
    }
  }

  function resetDraft() {
    try {
      global.localStorage.removeItem(STORAGE_KEY);
    } catch (_err) {
      // Ignore storage restriction
    }
    currentData = getDefaultData();
    notify();
    return currentData;
  }

  function hasDraft() {
    try {
      return Boolean(global.localStorage.getItem(STORAGE_KEY));
    } catch (_err) {
      return false;
    }
  }

  function subscribe(fn) {
    if (typeof fn === 'function') {
      listeners.push(fn);
    }
  }

  App.state = {
    STORAGE_KEY: STORAGE_KEY,
    isVlanceMode: isVlanceMode,
    isEditParam: isEditParam,
    deepClone: deepClone,
    escapeHtml: escapeHtml,
    safeUrl: safeUrl,
    extractYouTubeId: extractYouTubeId,
    isValidPortfolioShape: isValidPortfolioShape,
    init: init,
    getData: getData,
    getDefaultData: getDefaultData,
    setData: setData,
    saveDraft: saveDraft,
    resetDraft: resetDraft,
    hasDraft: hasDraft,
    subscribe: subscribe
  };
})(window);
