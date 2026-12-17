/**
 * Built-in Visual Content & Photo Editor Controller.
 * Lazily mounted so ?mode=vlance without ?edit=1 never injects personal data into DOM.
 */
(function (global) {
  'use strict';

  var App = (global.PortfolioApp = global.PortfolioApp || {});
  var TABS = [
    { id: 'profile', label: 'Hồ sơ' },
    { id: 'photos', label: 'Ảnh' },
    { id: 'projects', label: 'Dự án' },
    { id: 'skills', label: 'Kỹ năng' }
  ];

  var isOpen = false;
  var activeTab = 'profile';
  var draft = null;
  var drawerEl = null;

  function toast(msg) {
    if (App.modals && typeof App.modals.showToast === 'function') App.modals.showToast(msg);
  }

  function splitCsv(text) {
    return String(text || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function splitLines(text) {
    return String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function splitParagraphs(text) {
    return String(text || '').split(/\r?\n\s*\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function setByBindPath(obj, bindPath, rawValue) {
    if (bindPath === 'profile.aboutParagraphs') {
      obj.profile.aboutParagraphs = splitParagraphs(rawValue);
      return;
    }
    var parts = bindPath.split('.');
    var last = parts[parts.length - 1];
    var value = rawValue;
    if (last === 'categories' || last === 'tech' || last === 'items') value = splitCsv(rawValue);
    else if (last === 'highlights') value = splitLines(rawValue);

    var cursor = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      var key = /^\d+$/.test(parts[i]) ? Number(parts[i]) : parts[i];
      if (cursor[key] === undefined || cursor[key] === null) {
        cursor[key] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      }
      cursor = cursor[key];
    }
    var finalKey = /^\d+$/.test(last) ? Number(last) : last;
    cursor[finalKey] = value;
  }

  function swapItems(arr, from, to) {
    if (!Array.isArray(arr) || to < 0 || to >= arr.length) return false;
    var tmp = arr[from];
    arr[from] = arr[to];
    arr[to] = tmp;
    return true;
  }

  function syncDraftBadge() {
    if (!drawerEl) return;
    var badge = drawerEl.querySelector('#editor-draft-badge');
    if (badge) badge.hidden = !App.state.hasDraft();
  }

  function renderActiveTab() {
    if (!drawerEl || !draft) return;
    var body = drawerEl.querySelector('#editor-body');
    var tabButtons = drawerEl.querySelectorAll('.editor-tab');
    for (var i = 0; i < tabButtons.length; i++) {
      var isAct = tabButtons[i].getAttribute('data-editor-tab') === activeTab;
      tabButtons[i].classList.toggle('is-active', isAct);
      tabButtons[i].setAttribute('aria-selected', isAct ? 'true' : 'false');
    }

    var tabs = App.editorTabs;
    if (activeTab === 'profile') body.innerHTML = tabs.renderProfileTab(draft);
    else if (activeTab === 'photos') body.innerHTML = tabs.renderPhotosTab(draft);
    else if (activeTab === 'projects') body.innerHTML = tabs.renderProjectsTab(draft);
    else if (activeTab === 'skills') body.innerHTML = tabs.renderSkillsTab(draft);
    syncDraftBadge();
  }

  function applyLiveChange(reRenderTab) {
    App.state.setData(draft);
    if (reRenderTab) renderActiveTab();
  }

  function handleAction(action, index) {
    if (action === 'photo-add') {
      draft.photos.push({ id: 'photo-' + Date.now(), src: 'assets/images/avatar-portrait.jpg', alt: 'Ảnh mới', tag: 'Ảnh mới', caption: 'Chú thích ảnh mới', posX: 50, posY: 30 });
      return applyLiveChange(true);
    }
    if (action === 'photo-delete' && draft.photos.length > 1) {
      draft.photos.splice(index, 1);
      return applyLiveChange(true);
    }
    if (action === 'photo-delete') return toast('Cần giữ lại ít nhất 1 ảnh trong bộ sưu tập.');
    if (action === 'photo-up' && swapItems(draft.photos, index, index - 1)) return applyLiveChange(true);
    if (action === 'photo-down' && swapItems(draft.photos, index, index + 1)) return applyLiveChange(true);

    if (action === 'project-add') {
      draft.projects.push({
        id: 'project-' + Date.now(), title: 'Dự án mới', client: 'Dự án cá nhân', badge: 'Mới cập nhật',
        tone: 'teal', categories: ['Web / PHP'], summary: 'Mô tả ngắn về bài toán và giải pháp.',
        highlights: ['Tính năng nổi bật 1', 'Tính năng nổi bật 2'], tech: ['PHP', 'MySQL'], thumbnail: '',
        links: { live: '', video: '', appetize: '', github: '', githubSecondary: '', githubSecondaryLabel: '' }
      });
      return applyLiveChange(true);
    }
    if (action === 'project-delete') { draft.projects.splice(index, 1); return applyLiveChange(true); }
    if (action === 'project-up' && swapItems(draft.projects, index, index - 1)) return applyLiveChange(true);
    if (action === 'project-down' && swapItems(draft.projects, index, index + 1)) return applyLiveChange(true);

    if (action === 'skill-add') {
      draft.skills.push({ id: 'skill-' + Date.now(), title: 'Nhóm kỹ năng mới', subtitle: '', items: ['Kỹ năng 1', 'Kỹ năng 2'] });
      return applyLiveChange(true);
    }
    if (action === 'skill-delete') { draft.skills.splice(index, 1); return applyLiveChange(true); }
  }

  function handleSaveDraft() {
    App.state.setData(draft);
    var res = App.state.saveDraft();
    if (res.ok) {
      syncDraftBadge();
      toast('Đã lưu bản nháp vào trình duyệt!');
    } else if (res.quotaExceeded) {
      toast('Bộ nhớ trình duyệt đầy do ảnh lớn — hãy nhấn "Xuất portfolio-data.js" để lưu tệp.');
    } else {
      toast('Không thể lưu bản nháp vào trình duyệt hiện tại.');
    }
  }

  function handleResetDefault() {
    if (!global.confirm('Khôi phục toàn bộ nội dung về mặc định ban đầu? Các thay đổi chưa xuất tệp sẽ bị xóa.')) {
      return;
    }
    draft = App.state.deepClone(App.state.resetDraft());
    renderActiveTab();
    toast('Đã khôi phục dữ liệu mặc định.');
  }

  function handleJsonImport(file) {
    App.editorUtils.importJsonFile(file).then(function (imported) {
      draft = imported;
      applyLiveChange(true);
      toast('Đã nhập dữ liệu JSON thành công! Nhớ nhấn Lưu bản nháp nếu muốn giữ lại.');
    }).catch(function (err) {
      toast(err.message || 'Nhập JSON thất bại.');
    });
  }

  function bindDrawerEvents() {
    drawerEl.addEventListener('click', function (e) {
      if (e.target.closest('[data-editor-close]')) return close();
      if (e.target.closest('#ed-lock-session')) {
        if (App.editorAuth) App.editorAuth.lock();
        close();
        return toast('Đã khóa phiên quản trị.');
      }
      if (e.target.closest('#ed-change-pass-btn')) {
        var pwInput = drawerEl.querySelector('#ed-new-password');
        var newPw = pwInput ? pwInput.value.trim() : '';
        if (newPw.length < 6) return toast('Mật khẩu mới cần tối thiểu 6 ký tự.');
        if (App.editorAuth) {
          App.editorAuth.sha256Hex(newPw).then(function (newHash) {
            draft.security = draft.security || {};
            draft.security.passwordHash = newHash;
            App.state.setData(draft);
            App.state.saveDraft();
            try { global.sessionStorage.setItem('pat_admin_unlocked_v1', newHash); } catch (err) {}
            if (pwInput) pwInput.value = '';
            toast('Đã cập nhật mã băm SHA-256! Hãy nhấn "Xuất portfolio-data.js" để lưu vĩnh viễn.');
          });
        }
        return;
      }
      var tabBtn = e.target.closest('[data-editor-tab]');
      if (tabBtn) { activeTab = tabBtn.getAttribute('data-editor-tab'); return renderActiveTab(); }
      var actionBtn = e.target.closest('[data-action]');
      if (actionBtn) {
        e.preventDefault();
        e.stopPropagation();
        return handleAction(actionBtn.getAttribute('data-action'), Number(actionBtn.getAttribute('data-index')));
      }
      if (e.target.closest('#ed-save-draft')) return handleSaveDraft();
      if (e.target.closest('#ed-export-js')) { App.editorUtils.exportDataJs(draft); return toast('Đã tải xuống portfolio-data.js!'); }
      if (e.target.closest('#ed-export-json')) { App.editorUtils.exportJson(draft); return toast('Đã tải xuống bản sao lưu JSON!'); }
      if (e.target.closest('#ed-reset-default')) return handleResetDefault();
    });

    drawerEl.addEventListener('input', function (e) {
      var range = e.target.closest('[data-photo-pos]');
      if (range) {
        var idx = Number(range.getAttribute('data-index'));
        var prop = range.getAttribute('data-photo-pos');
        var val = Number(range.value);
        if (!draft.photos[idx]) return;
        draft.photos[idx][prop] = val;
        var posX = Number(draft.photos[idx].posX);
        var posY = Number(draft.photos[idx].posY);
        var lbl = drawerEl.querySelector('[data-pos-label="' + (prop === 'posX' ? 'x-' : 'y-') + idx + '"]');
        if (lbl) lbl.textContent = val + '%';
        var thumb = drawerEl.querySelector('[data-photo-preview="' + idx + '"]');
        if (thumb) thumb.style.objectPosition = posX + '% ' + posY + '%';
        App.state.setData(draft, { silent: true });
        if (App.gallery) { App.gallery.goTo(idx, false); App.gallery.updatePhotoPosition(idx, posX, posY); }
        return;
      }

      var field = e.target.closest('[data-bind]');
      if (field) {
        setByBindPath(draft, field.getAttribute('data-bind'), field.value);
        App.state.setData(draft);
      }
    });

    drawerEl.addEventListener('change', function (e) {
      var photoUp = e.target.closest('[data-photo-upload]');
      if (photoUp && photoUp.files && photoUp.files[0]) {
        var idx = Number(photoUp.getAttribute('data-photo-upload'));
        App.editorUtils.compressImageFile(photoUp.files[0], 1200, 0.85).then(function (res) {
          if (draft.photos[idx]) { draft.photos[idx].src = res.dataUrl; applyLiveChange(true); toast('Đã tải và nén ảnh thành công!'); }
        }).catch(function (err) { toast(err.message || 'Không thể tải ảnh.'); });
        return;
      }

      var projUp = e.target.closest('[data-project-upload]');
      if (projUp && projUp.files && projUp.files[0]) {
        var pIdx = Number(projUp.getAttribute('data-project-upload'));
        App.editorUtils.compressImageFile(projUp.files[0], 1200, 0.85).then(function (res) {
          if (draft.projects[pIdx]) { draft.projects[pIdx].thumbnail = res.dataUrl; applyLiveChange(true); toast('Đã cập nhật ảnh bìa dự án!'); }
        }).catch(function (err) { toast(err.message || 'Không thể tải ảnh bìa.'); });
        return;
      }

      if (e.target.id === 'ed-import-json' && e.target.files && e.target.files[0]) {
        handleJsonImport(e.target.files[0]);
        e.target.value = '';
      }
    });
  }

  function ensureMounted() {
    if (drawerEl) return;
    var mount = document.getElementById('editor-drawer-mount');
    if (!mount) return;
    var tabsHtml = TABS.map(function (t) {
      return '<button type="button" class="editor-tab" role="tab" data-editor-tab="' + t.id + '" aria-selected="false">' + t.label + '</button>';
    }).join('');

    mount.innerHTML =
      '<aside class="editor-drawer" id="editor-drawer" role="dialog" aria-label="Trình chỉnh sửa nội dung trang" aria-hidden="true">' +
      '<div class="editor-header"><div><h2 class="editor-header__title">Quản trị nội dung<span class="editor-draft-pill" id="editor-draft-badge" hidden>Bản nháp</span></h2>' +
      '<p class="editor-header__sub">Đã xác thực SHA-256 · Ctrl+Shift+E</p></div>' +
      '<div class="modal-header-actions">' +
      '<button type="button" class="btn btn--ghost btn--sm" id="ed-lock-session" title="Khóa phiên quản trị">Khóa</button>' +
      '<button type="button" class="modal-close" data-editor-close aria-label="Đóng trình chỉnh sửa">✕</button>' +
      '</div></div>' +
      '<div class="editor-tabs" role="tablist">' + tabsHtml + '</div>' +
      '<div class="editor-body" id="editor-body"></div>' +
      '<div class="editor-footer">' +
      '<div class="editor-footer__row">' +
      '<button type="button" class="btn btn--primary btn--sm" id="ed-save-draft">Lưu bản nháp</button>' +
      '<button type="button" class="btn btn--amber btn--sm" id="ed-export-js">Xuất portfolio-data.js</button>' +
      '</div><div class="editor-footer__row">' +
      '<button type="button" class="btn btn--ghost btn--sm" id="ed-export-json">Xuất JSON</button>' +
      '<label class="btn btn--ghost btn--sm" style="cursor:pointer">Nhập JSON<input type="file" id="ed-import-json" accept="application/json,.json" hidden></label>' +
      '<button type="button" class="btn btn--ghost btn--sm" id="ed-reset-default">Khôi phục mặc định</button>' +
      '</div></div></aside>';

    drawerEl = document.getElementById('editor-drawer');
    bindDrawerEvents();
  }

  function openDrawerNow() {
    ensureMounted();
    if (!drawerEl) return;
    draft = App.state.deepClone(App.state.getData());
    renderActiveTab();
    isOpen = true;
    drawerEl.classList.add('is-open');
    drawerEl.setAttribute('aria-hidden', 'false');
    if (App.gallery) App.gallery.setExternalPause(true);
  }

  function open() {
    if (App.state.isVlanceMode && !App.state.isEditParam) return;
    if (App.editorAuth && typeof App.editorAuth.requireAuth === 'function') {
      App.editorAuth.requireAuth(openDrawerNow);
      return;
    }
    openDrawerNow();
  }

  function close() {
    if (!drawerEl || !isOpen) return;
    isOpen = false;
    drawerEl.classList.remove('is-open');
    drawerEl.setAttribute('aria-hidden', 'true');
    if (App.gallery) App.gallery.setExternalPause(false);
  }

  function init() {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) close();
    });
    if (App.state.isEditParam) open();
  }

  App.editor = { init: init, open: open, close: close };
})(window);
