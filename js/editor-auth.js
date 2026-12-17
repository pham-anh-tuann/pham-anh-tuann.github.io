/**
 * Owner Authentication Gate for Built-in Visual Editor.
 * Verifies password against SHA-256 hash stored in portfolio-data.js (zero plaintext).
 * Includes pure-JS RFC 6234 SHA-256 fallback so file:// and http:// both work seamlessly.
 */
(function (global) {
  'use strict';

  var App = (global.PortfolioApp = global.PortfolioApp || {});
  var SESSION_KEY = 'pat_admin_unlocked_v1';
  var LOCK_KEY = 'pat_admin_lockout_v1';
  var DEFAULT_HASH = '8ea1c5b22caba9199af6aee1e72db2a5ad17d354952b3efa053e4607e9ab208e';
  var MAX_ATTEMPTS = 5;
  var LOCKOUT_MS = 60000;

  var failedAttempts = 0;
  var lockoutUntil = 0;
  try { lockoutUntil = Number(global.localStorage.getItem(LOCK_KEY)) || 0; } catch (e) {}
  var modalEl = null;
  var pendingCallback = null;

  function pureSha256(ascii) {
    var mathPow = Math.pow;
    var maxWord = mathPow(2, 32);
    var i, j, result = '';
    var words = [];
    var asciiBitLength = ascii.length * 8;
    var hash = pureSha256.h || [];
    var k = pureSha256.k || [];
    var primeCounter = k.length;
    var isComposite = {};

    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    pureSha256.h = hash.slice(0, 8);
    pureSha256.k = k;
    hash = pureSha256.h.slice(0);

    ascii += '\x80';
    while ((ascii.length % 64) - 56) ascii += '\x00';
    for (i = 0; i < ascii.length; i++) {
      j = ascii.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    for (j = 0; j < words.length;) {
      var w = words.slice(j, (j += 16));
      var oldHash = hash.slice(0);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2];
        var a = hash[0], e = hash[4];
        var temp1 =
          hash[7] +
          (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] = i < 16
            ? w[i]
            : (w[i - 16] +
                (((w15 >>> 7) | (w15 << 25)) ^ ((w15 >>> 18) | (w15 << 14)) ^ (w15 >>> 3)) +
                w[i - 7] +
                (((w2 >>> 17) | (w2 << 15)) ^ ((w2 >>> 19) | (w2 << 13)) ^ (w2 >>> 10))) | 0);
        var temp2 =
          (((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }

    for (i = 0; i < 8; i++) {
      for (j = 3; j + 1; j--) {
        var b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  function utf8ToBinaryString(str) {
    return unescape(encodeURIComponent(String(str || '')));
  }

  function sha256Hex(text) {
    var input = String(text || '');
    if (global.crypto && global.crypto.subtle && typeof global.TextEncoder !== 'undefined') {
      var bytes = new global.TextEncoder().encode(input);
      return global.crypto.subtle.digest('SHA-256', bytes).then(function (buf) {
        return Array.from(new Uint8Array(buf))
          .map(function (b) { return b.toString(16).padStart(2, '0'); })
          .join('');
      });
    }
    return Promise.resolve(pureSha256(utf8ToBinaryString(input)));
  }

  function getActiveHash() {
    var data = App.state && App.state.getData ? App.state.getData() : null;
    var h = data && data.security && data.security.passwordHash;
    return typeof h === 'string' && /^[a-f0-9]{64}$/i.test(h.trim()) ? h.trim().toLowerCase() : DEFAULT_HASH;
  }

  function isAuthenticated() {
    try {
      return global.sessionStorage.getItem(SESSION_KEY) === getActiveHash();
    } catch (e) {
      return false;
    }
  }

  function lock() {
    try { global.sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  function closeModal() {
    if (!modalEl) return;
    modalEl.classList.remove('is-open');
    modalEl.setAttribute('aria-hidden', 'true');
    pendingCallback = null;
  }

  function ensureModal() {
    if (modalEl) return;
    var mount = document.getElementById('admin-auth-mount');
    if (!mount) return;

    mount.innerHTML =
      '<div class="modal-backdrop" id="admin-auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title" aria-hidden="true">' +
      '<div class="modal-dialog auth-modal-card">' +
      '<div class="modal-header">' +
      '<h3 class="modal-title" id="auth-modal-title">Xác thực Chủ sở hữu</h3>' +
      '<button type="button" class="modal-close" data-auth-close aria-label="Đóng">✕</button>' +
      '</div>' +
      '<form class="auth-form" id="admin-auth-form">' +
      '<p class="auth-desc">Nhập mật khẩu quản trị để mở trình chỉnh sửa nội dung &amp; ảnh. Phiên sẽ tự khóa khi đóng tab.</p>' +
      '<label class="ed-field"><span class="ed-label">Mật khẩu quản trị</span>' +
      '<input class="ed-input" type="password" id="admin-pass-input" autocomplete="current-password" placeholder="Nhập mật khẩu..." required></label>' +
      '<p class="auth-error" id="admin-auth-error" hidden></p>' +
      '<div class="auth-actions">' +
      '<button type="button" class="btn btn--ghost btn--sm" data-auth-close>Hủy</button>' +
      '<button type="submit" class="btn btn--primary btn--sm" id="admin-auth-submit">Mở khóa chỉnh sửa</button>' +
      '</div></form></div></div>';

    modalEl = document.getElementById('admin-auth-modal');
    var form = document.getElementById('admin-auth-form');
    var input = document.getElementById('admin-pass-input');
    var errEl = document.getElementById('admin-auth-error');

    modalEl.addEventListener('click', function (e) {
      if (e.target === modalEl || e.target.closest('[data-auth-close]')) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modalEl.classList.contains('is-open')) closeModal();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var now = Date.now();
      if (now < lockoutUntil) {
        var secs = Math.ceil((lockoutUntil - now) / 1000);
        errEl.textContent = 'Nhập sai quá nhiều lần. Vui lòng thử lại sau ' + secs + ' giây.';
        errEl.hidden = false;
        return;
      }

      var raw = input.value;
      sha256Hex(raw).then(function (digest) {
        if (digest === getActiveHash()) {
          failedAttempts = 0;
          lockoutUntil = 0;
          try {
            global.localStorage.removeItem(LOCK_KEY);
            global.sessionStorage.setItem(SESSION_KEY, digest);
          } catch (err) {}
          var cb = pendingCallback;
          input.value = '';
          errEl.hidden = true;
          closeModal();
          if (typeof cb === 'function') cb();
        } else {
          failedAttempts += 1;
          if (failedAttempts >= MAX_ATTEMPTS) {
            lockoutUntil = Date.now() + LOCKOUT_MS;
            try { global.localStorage.setItem(LOCK_KEY, String(lockoutUntil)); } catch (err) {}
            failedAttempts = 0;
            errEl.textContent = 'Sai 5 lần liên tiếp. Tạm khóa 60 giây (kể cả khi tải lại trang).';
          } else {
            errEl.textContent = 'Mật khẩu chưa đúng (còn ' + (MAX_ATTEMPTS - failedAttempts) + ' lần thử).';
          }
          errEl.hidden = false;
          input.select();
        }
      });
    });
  }

  function requireAuth(onSuccess) {
    if (isAuthenticated()) {
      if (typeof onSuccess === 'function') onSuccess();
      return;
    }
    ensureModal();
    if (!modalEl) return;
    pendingCallback = onSuccess;
    var errEl = document.getElementById('admin-auth-error');
    var input = document.getElementById('admin-pass-input');
    if (errEl) errEl.hidden = true;
    modalEl.classList.add('is-open');
    modalEl.setAttribute('aria-hidden', 'false');
    if (input) { input.value = ''; setTimeout(function () { input.focus(); }, 60); }
  }

  App.editorAuth = {
    sha256Hex: sha256Hex,
    isAuthenticated: isAuthenticated,
    requireAuth: requireAuth,
    lock: lock
  };
})(window);
