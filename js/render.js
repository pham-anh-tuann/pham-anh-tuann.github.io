/**
 * Pure DOM Rendering Engine for all portfolio sections.
 * Enforces strict XSS escaping and strict DOM omission of personal contact
 * details (Phone, Email, Zalo) when ?mode=vlance is active.
 */
(function (global) {
  'use strict';

  var App = (global.PortfolioApp = global.PortfolioApp || {});
  var PROJECT_FILTERS = ['Tất cả', 'Thương mại', 'Web / PHP', 'AI / Mobile'];
  var activeFilter = 'Tất cả';

  var ICONS = {
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="20" x="5" y="2" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    server: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="8" x="2" y="2" rx="2"/><rect width="20" height="8" x="2" y="14" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>',
    database: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/></svg>',
    network: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>'
  };

  function renderHeader(data) {
    var p = data.profile || {};
    var markEl = document.getElementById('brand-mark');
    var nameEl = document.getElementById('brand-name');
    var ctaEl = document.getElementById('header-cta');
    if (markEl) markEl.textContent = p.monogram || 'AT';
    if (nameEl) nameEl.textContent = p.name || 'Phạm Anh Tuấn';
    if (ctaEl) {
      ctaEl.href = App.state.isVlanceMode ? '#projects' : '#contact';
      ctaEl.textContent = App.state.isVlanceMode ? 'Xem dự án' : 'Liên hệ';
    }
    document.title = (p.name || 'Phạm Anh Tuấn') + ' — Portfolio';
  }

  function renderHero(data) {
    var mount = document.getElementById('hero-content-mount');
    if (!mount) return;
    var esc = App.state.escapeHtml;
    var p = data.profile || {};
    var githubHref = App.state.safeUrl(data.contact && data.contact.github);

    var factsHtml = (p.quickFacts || []).map(function (fact) {
      var allowed = ['amber', 'indigo', 'blue', 'teal'];
      var tone = allowed.indexOf(fact.tone) !== -1 ? fact.tone : 'teal';
      return '<div class="fact-pill fact-pill--' + tone + '"><span class="fact-pill__label">' + esc(fact.label) +
        '</span><span class="fact-pill__value numeral">' + esc(fact.value) + '</span></div>';
    }).join('');

    var secondaryBtn = App.state.isVlanceMode
      ? (githubHref
          ? '<a class="btn btn--secondary" href="' + esc(githubHref) + '" target="_blank" rel="noopener noreferrer">' + ICONS.code + '<span>Xem GitHub</span></a>'
          : '')
      : '<a class="btn btn--secondary" href="#contact">Liên hệ trao đổi</a>';

    mount.innerHTML =
      '<div class="availability-pill"><span class="availability-dot" aria-hidden="true"></span><span>' +
      esc(p.availability || 'Sẵn sàng hợp tác') + '</span></div>' +
      '<div><p class="hero-identity">' + esc(p.name) + ' · ' + esc(p.role) + '</p>' +
      '<h1 class="hero-title" style="margin-top:8px">' + esc(p.heroTitle) + '</h1></div>' +
      '<p class="hero-bio">' + esc(p.heroBio) + '</p>' +
      '<div class="hero-actions"><a class="btn btn--primary" href="#projects">Xem dự án thực tế</a>' + secondaryBtn + '</div>' +
      '<div class="hero-facts">' + factsHtml + '</div>';
  }

  function renderAbout(data) {
    var mount = document.getElementById('about-mount');
    if (!mount) return;
    var esc = App.state.escapeHtml;
    var p = data.profile || {};
    var edu = data.education || {};

    var paragraphs = (p.aboutParagraphs || []).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
    mount.innerHTML =
      '<div class="about-copy">' + paragraphs + '</div>' +
      '<aside class="editorial-card" aria-label="Thông tin tóm tắt"><dl class="profile-dl">' +
      '<div class="profile-dl__row"><dt>Họ và tên</dt><dd>' + esc(p.name) + '</dd></div>' +
      '<div class="profile-dl__row"><dt>Ngày sinh</dt><dd class="numeral">' + esc(p.dob) + '</dd></div>' +
      '<div class="profile-dl__row"><dt>Khu vực</dt><dd>' + esc(p.location) + '</dd></div>' +
      '<div class="profile-dl__row"><dt>Chuyên môn</dt><dd>' + esc(p.role) + '</dd></div>' +
      '<div class="profile-dl__row"><dt>Trường đại học</dt><dd>' + esc(edu.school) + '</dd></div>' +
      '</dl></aside>';
  }

  function buildProjectLinksHtml(project) {
    var esc = App.state.escapeHtml;
    var safeUrl = App.state.safeUrl;
    var links = project.links || {};
    var out = [];

    var live = safeUrl(links.live);
    if (live) {
      out.push('<a class="btn btn--primary btn--sm" href="' + esc(live) + '" target="_blank" rel="noopener noreferrer">' + ICONS.external + '<span>Live Demo</span></a>');
    }
    var appetize = safeUrl(links.appetize);
    if (appetize) {
      out.push('<button type="button" class="btn btn--primary btn--sm" data-appetize-url="' + esc(appetize) + '" data-modal-title="' + esc(project.title) + '">' + ICONS.phone + '<span>Chạy thử App</span></button>');
    }
    var video = safeUrl(links.video);
    if (video) {
      out.push('<button type="button" class="btn btn--amber btn--sm" data-video-url="' + esc(video) + '" data-modal-title="' + esc(project.title) + '">' + ICONS.play + '<span>Video Demo</span></button>');
    }
    var github = safeUrl(links.github);
    if (github) {
      out.push('<a class="btn btn--ghost btn--sm" href="' + esc(github) + '" target="_blank" rel="noopener noreferrer">' + ICONS.code + '<span>' + esc(links.githubLabel || 'GitHub') + '</span></a>');
    }
    var githubSec = safeUrl(links.githubSecondary);
    if (githubSec) {
      out.push('<a class="btn btn--ghost btn--sm" href="' + esc(githubSec) + '" target="_blank" rel="noopener noreferrer">' + ICONS.code + '<span>' + esc(links.githubSecondaryLabel || 'GitHub App') + '</span></a>');
    }
    return out.join('');
  }

  function renderProjects(data) {
    var filterMount = document.getElementById('project-filters-mount');
    var gridMount = document.getElementById('projects-mount');
    if (!filterMount || !gridMount) return;
    var esc = App.state.escapeHtml;
    var safeUrl = App.state.safeUrl;
    var projects = data.projects || [];

    filterMount.innerHTML = PROJECT_FILTERS.map(function (cat) {
      var active = cat === activeFilter;
      return '<button type="button" class="filter-btn' + (active ? ' is-active' : '') +
        '" data-project-filter="' + esc(cat) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' + esc(cat) + '</button>';
    }).join('');

    var visible = activeFilter === 'Tất cả'
      ? projects
      : projects.filter(function (p) { return Array.isArray(p.categories) && p.categories.indexOf(activeFilter) !== -1; });

    gridMount.innerHTML = visible.map(function (proj) {
      var tone = ['teal', 'blue', 'indigo', 'coral', 'amber', 'slate', 'sage'].indexOf(proj.tone) !== -1 ? proj.tone : 'teal';
      var thumbSrc = safeUrl(proj.thumbnail, { allowDataImage: true });
      var headerHtml = thumbSrc
        ? '<img class="project-banner__thumb" src="' + esc(thumbSrc) + '" alt="' + esc(proj.title) + '" loading="lazy">'
        : '<div class="project-banner project-banner--' + tone + '"><span class="project-banner__meta">' +
          esc(proj.client || (proj.categories || []).join(' · ')) + '</span><span class="project-badge">' +
          esc(proj.badge || 'Dự án') + '</span></div>';

      var highlights = (proj.highlights || []).map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('');
      var chips = (proj.tech || []).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('');

      return '<article class="project-card">' + headerHtml + '<div class="project-body">' +
        '<h3 class="project-title">' + esc(proj.title) + '</h3>' +
        '<p class="project-summary">' + esc(proj.summary) + '</p>' +
        '<ul class="project-highlights">' + highlights + '</ul>' +
        '<div class="chip-list">' + chips + '</div>' +
        '<div class="project-actions">' + buildProjectLinksHtml(proj) + '</div></div></article>';
    }).join('');
  }

  function renderArchitectureBlueprint() {
    var mount = document.getElementById('arch-blueprint-mount');
    if (!mount) return;
    var layers = [
      { step: '01 · CLIENT & UI', title: 'Web Responsive & Mobile', desc: 'HTML5/CSS3, JavaScript, TypeScript Android — giao diện sáng rõ, thao tác mượt.', tone: 'teal' },
      { step: '02 · BACKEND & API', title: 'PHP MVC & Node.js REST', desc: 'Tách tầng nghiệp vụ sạch, xác thực payload, bảo mật IP Whitelist & LLM API.', tone: 'blue' },
      { step: '03 · DATA LAYER', title: 'MySQL & MongoDB', desc: 'Thiết kế schema tối ưu đọc/ghi, truy vấn SQL tổng hợp báo cáo & chấm công.', tone: 'indigo' },
      { step: '04 · PRODUCT & DEPLOY', title: 'Đóng gói & Triển khai Web', desc: 'Đưa sản phẩm lên hosting trả phí/miễn phí, kiểm thử thực tế và tối ưu trải nghiệm người dùng.', tone: 'amber' }
    ];
    mount.innerHTML = layers.map(function (item) {
      return '<div class="arch-node arch-node--' + item.tone + '">' +
        '<span class="arch-node__step">' + item.step + '</span>' +
        '<h3 class="arch-node__title">' + item.title + '</h3>' +
        '<p class="arch-node__desc">' + item.desc + '</p></div>';
    }).join('');
  }

  function renderSkills(data) {
    renderArchitectureBlueprint();
    var mount = document.getElementById('skills-mount');
    if (!mount) return;
    var esc = App.state.escapeHtml;
    var icons = [ICONS.server, ICONS.database, ICONS.network];

    mount.innerHTML = (data.skills || []).map(function (group, idx) {
      var tags = (group.items || []).map(function (s) { return '<span class="skill-tag">' + esc(s) + '</span>'; }).join('');
      return '<article class="skill-card"><div class="skill-card__head">' +
        '<div class="skill-card__icon">' + icons[idx % icons.length] + '</div>' +
        '<h3 class="skill-card__title">' + esc(group.title) + '</h3></div>' +
        (group.subtitle ? '<p class="skill-card__sub">' + esc(group.subtitle) + '</p>' : '') +
        '<div class="chip-list">' + tags + '</div></article>';
    }).join('');
  }

  function renderEducation(data) {
    var mount = document.getElementById('education-mount');
    if (!mount) return;
    var esc = App.state.escapeHtml;
    var edu = data.education || {};
    var awardsHtml = (Array.isArray(edu.awards) ? edu.awards : []).map(function (award) {
      return '<article class="award-card"><span class="award-tag">Thành tích nổi bật · ' + esc(award.year || '2026') + '</span>' +
        '<h3 class="edu-school">' + esc(award.title) + '</h3>' +
        (award.org ? '<p class="edu-degree">' + esc(award.org) + '</p>' : '') +
        (award.detail ? '<p class="project-summary">' + esc(award.detail) + '</p>' : '') + '</article>';
    }).join('');

    mount.innerHTML = '<article class="edu-card"><span class="edu-period numeral">' + esc(edu.period) + '</span>' +
      '<h3 class="edu-school">' + esc(edu.school) + '</h3>' +
      '<p class="edu-degree">' + esc(edu.degree) + '</p>' +
      '<div class="gpa-badge">GPA: <span class="numeral">' + esc(edu.gpa) + '</span></div>' +
      (edu.focus ? '<p class="project-summary">' + esc(edu.focus) + '</p>' : '') + '</article>' + awardsHtml;
  }

  function renderContact(data) {
    var mount = document.getElementById('contact-mount');
    if (!mount) return;
    var esc = App.state.escapeHtml;
    var safeUrl = App.state.safeUrl;
    var c = data.contact || {};
    var githubUrl = safeUrl(c.github);

    // Strict DOM omission when ?mode=vlance is active
    if (App.state.isVlanceMode) {
      mount.innerHTML =
        '<div class="vlance-panel"><p style="font-weight:700;color:var(--ink-primary)">Chế độ hồ sơ vLance</p>' +
        '<p class="project-summary">' + esc(c.vlanceNotice || 'Đang xem ở chế độ hồ sơ vLance — Vui lòng trao đổi công việc và gửi tin nhắn trực tiếp qua nền tảng vLance.') + '</p>' +
        (githubUrl ? '<div class="contact-card__actions"><a class="btn btn--secondary btn--sm" href="' + esc(githubUrl) + '" target="_blank" rel="noopener noreferrer">' + ICONS.code + '<span>Hồ sơ GitHub</span></a></div>' : '') +
        '</div>';
      return;
    }

    var telHref = safeUrl('tel:' + String(c.phone || '').replace(/\s+/g, ''), { allowContact: true });
    var mailHref = safeUrl('mailto:' + String(c.email || ''), { allowContact: true });
    var zaloHref = safeUrl(c.zalo || '');

    mount.innerHTML = '<div class="contact-list">' +
      '<div class="contact-card"><span class="contact-card__label">Điện thoại</span>' +
      '<span class="contact-card__value numeral">' + esc(c.phoneDisplay || c.phone) + '</span>' +
      '<div class="contact-card__actions">' +
      (telHref ? '<a class="btn btn--primary btn--sm" href="' + esc(telHref) + '">Gọi ngay</a>' : '') +
      '<button type="button" class="btn btn--ghost btn--sm" data-copy-text="' + esc(c.phone) + '" data-copy-label="số điện thoại">' + ICONS.copy + '<span>Sao chép</span></button></div></div>' +
      '<div class="contact-card"><span class="contact-card__label">Email</span>' +
      '<span class="contact-card__value">' + esc(c.email).replace('@', '@<wbr>') + '</span>' +
      '<div class="contact-card__actions">' +
      (mailHref ? '<a class="btn btn--primary btn--sm" href="' + esc(mailHref) + '">Gửi email</a>' : '') +
      '<button type="button" class="btn btn--ghost btn--sm" data-copy-text="' + esc(c.email) + '" data-copy-label="địa chỉ email">' + ICONS.copy + '<span>Sao chép</span></button></div></div>' +
      '<div class="contact-card"><span class="contact-card__label">Zalo</span>' +
      '<span class="contact-card__value numeral">' + esc(c.phone) + '</span>' +
      '<div class="contact-card__actions">' +
      (zaloHref ? '<a class="btn btn--secondary btn--sm" href="' + esc(zaloHref) + '" target="_blank" rel="noopener noreferrer">' + ICONS.external + '<span>Nhắn Zalo</span></a>' : '') + '</div></div>' +
      '<div class="contact-card"><span class="contact-card__label">GitHub</span>' +
      '<span class="contact-card__value">' + esc(c.githubHandle || c.github) + '</span>' +
      '<div class="contact-card__actions">' +
      (githubUrl ? '<a class="btn btn--secondary btn--sm" href="' + esc(githubUrl) + '" target="_blank" rel="noopener noreferrer">' + ICONS.code + '<span>Xem mã nguồn</span></a>' : '') + '</div></div></div>';
  }

  function renderFooter(data) {
    var copyEl = document.getElementById('footer-copy');
    var adminBtn = document.getElementById('open-admin-btn');
    if (copyEl) copyEl.textContent = '© 2026 ' + ((data.profile && data.profile.name) || 'Phạm Anh Tuấn') + ' · Hà Nội, Việt Nam';
    if (adminBtn && App.state.isVlanceMode && !App.state.isEditParam) adminBtn.remove();
  }

  function renderAll(data) {
    var payload = data || App.state.getData();
    renderHeader(payload);
    renderHero(payload);
    if (App.gallery) App.gallery.render(payload.photos);
    renderAbout(payload);
    renderProjects(payload);
    renderSkills(payload);
    renderEducation(payload);
    renderContact(payload);
    renderFooter(payload);
  }

  function init() {
    var filterMount = document.getElementById('project-filters-mount');
    if (filterMount) {
      filterMount.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-project-filter]');
        if (!btn) return;
        activeFilter = btn.getAttribute('data-project-filter') || 'Tất cả';
        renderProjects(App.state.getData());
      });
    }
  }

  App.render = { init: init, renderAll: renderAll, renderProjects: renderProjects };
})(window);
