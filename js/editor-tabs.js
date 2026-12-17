/**
 * Pure HTML Tab Builders for the Built-in Visual Editor (4 tabs:
 * Hồ sơ, Ảnh, Dự án, Kỹ năng). All values escaped via App.state.escapeHtml.
 */
(function (global) {
  'use strict';

  var App = (global.PortfolioApp = global.PortfolioApp || {});

  function fieldInput(label, bind, value, placeholder) {
    var esc = App.state.escapeHtml;
    return (
      '<label class="ed-field"><span class="ed-label">' + esc(label) + '</span>' +
      '<input class="ed-input" type="text" data-bind="' + esc(bind) + '" value="' + esc(value || '') +
      '" placeholder="' + esc(placeholder || '') + '"></label>'
    );
  }

  function fieldTextarea(label, bind, value, rows, placeholder) {
    var esc = App.state.escapeHtml;
    return (
      '<label class="ed-field"><span class="ed-label">' + esc(label) + '</span>' +
      '<textarea class="ed-textarea" rows="' + (rows || 3) + '" data-bind="' + esc(bind) +
      '" placeholder="' + esc(placeholder || '') + '">' + esc(value || '') + '</textarea></label>'
    );
  }

  function renderProfileTab(data) {
    var p = data.profile || {};
    var c = data.contact || {};
    var edu = data.education || {};
    var award = (Array.isArray(edu.awards) && edu.awards[0]) || { title: '', year: '', org: '', detail: '' };
    var aboutText = (p.aboutParagraphs || []).join('\n\n');

    return (
      '<span class="ed-section-title">Thông tin cá nhân</span>' +
      '<div class="ed-row-2">' +
      fieldInput('Họ và tên', 'profile.name', p.name) +
      fieldInput('Chữ viết tắt logo', 'profile.monogram', p.monogram, 'AT') +
      '</div>' +
      fieldInput('Chức danh / Vai trò', 'profile.role', p.role) +
      fieldInput('Trạng thái sẵn sàng', 'profile.availability', p.availability) +
      '<div class="ed-row-2">' +
      fieldInput('Ngày sinh', 'profile.dob', p.dob, '23/08/2003') +
      fieldInput('Địa điểm', 'profile.location', p.location, 'Hà Nội, Việt Nam') +
      '</div>' +
      fieldInput('Tiêu đề Hero', 'profile.heroTitle', p.heroTitle) +
      fieldTextarea('Giới thiệu ngắn (Hero)', 'profile.heroBio', p.heroBio, 3) +
      fieldTextarea('Đoạn giới thiệu (ngăn cách đoạn bằng dòng trống)', 'profile.aboutParagraphs', aboutText, 4) +
      '<span class="ed-section-title">Liên hệ</span>' +
      '<div class="ed-row-2">' +
      fieldInput('Số điện thoại', 'contact.phone', c.phone) +
      fieldInput('Hiển thị SĐT', 'contact.phoneDisplay', c.phoneDisplay) +
      '</div>' +
      fieldInput('Email', 'contact.email', c.email) +
      fieldInput('Liên kết Zalo', 'contact.zalo', c.zalo, 'https://zalo.me/...') +
      fieldInput('GitHub URL', 'contact.github', c.github, 'https://github.com/...') +
      '<span class="ed-section-title">Học vấn &amp; Giải thưởng</span>' +
      fieldInput('Trường đại học', 'education.school', edu.school) +
      fieldInput('Bằng cấp & Chuyên ngành', 'education.degree', edu.degree) +
      '<div class="ed-row-2">' +
      fieldInput('Thời gian / Tốt nghiệp', 'education.period', edu.period) +
      fieldInput('GPA', 'education.gpa', edu.gpa, '3.2 / 4.0') +
      '</div>' +
      fieldInput('Tên giải thưởng chính', 'education.awards.0.title', award.title) +
      '<div class="ed-row-2">' +
      fieldInput('Năm đạt giải', 'education.awards.0.year', award.year, '2026') +
      fieldInput('Đơn vị trao giải', 'education.awards.0.org', award.org) +
      '</div>' +
      fieldTextarea('Mô tả thành tích', 'education.awards.0.detail', award.detail, 2) +
      '<span class="ed-section-title">Bảo mật quản trị (SHA-256)</span>' +
      '<div class="ed-security-box">' +
      '<p class="ed-security-note">Mật khẩu được băm SHA-256 (không lưu mật khẩu gốc). Sau khi đổi mật khẩu, hãy nhấn <strong>Xuất portfolio-data.js</strong> để cập nhật vĩnh viễn.</p>' +
      '<label class="ed-field"><span class="ed-label">Mật khẩu quản trị mới (tối thiểu 6 ký tự)</span>' +
      '<input class="ed-input" type="password" id="ed-new-password" autocomplete="new-password" placeholder="Nhập mật khẩu mới..."></label>' +
      '<button type="button" class="btn btn--secondary btn--sm" id="ed-change-pass-btn">Cập nhật mật khẩu SHA-256</button>' +
      '</div>'
    );
  }

  function renderPhotosTab(data) {
    var esc = App.state.escapeHtml;
    var safeUrl = App.state.safeUrl;
    var photos = Array.isArray(data.photos) ? data.photos : [];

    var cards = photos.map(function (photo, idx) {
      var src = safeUrl(photo.src, { allowDataImage: true });
      var posX = Number(photo.posX);
      var posY = Number(photo.posY);
      if (isNaN(posX)) posX = 50;
      if (isNaN(posY)) posY = 30;

      return (
        '<div class="ed-card" data-photo-card="' + idx + '">' +
        '<div class="ed-card__bar">' +
        '<strong style="font-size:0.86rem">Ảnh #' + (idx + 1) + '</strong>' +
        '<div class="ed-mini-actions">' +
        '<button type="button" class="ed-mini-btn" data-action="photo-up" data-index="' + idx + '" aria-label="Đưa ảnh lên">↑</button>' +
        '<button type="button" class="ed-mini-btn" data-action="photo-down" data-index="' + idx + '" aria-label="Đưa ảnh xuống">↓</button>' +
        '<button type="button" class="ed-mini-btn ed-mini-btn--danger" data-action="photo-delete" data-index="' + idx + '">Xóa</button>' +
        '</div></div>' +
        '<div class="ed-photo-top">' +
        '<div class="ed-photo-thumb"><img data-photo-preview="' + idx + '" src="' + esc(src) +
        '" alt="" style="object-position:' + posX + '% ' + posY + '%"></div>' +
        '<div style="display:flex;flex-direction:column;gap:8px">' +
        '<label class="ed-upload-label">Tải ảnh từ máy tính<input type="file" accept="image/*" hidden data-photo-upload="' + idx + '"></label>' +
        fieldInput('Hoặc đường dẫn ảnh (assets/images/...)', 'photos.' + idx + '.src', photo.src, 'assets/images/...') +
        '</div></div>' +
        '<div class="ed-row-2">' +
        '<label class="ed-field"><span class="ed-label">Khung ngang X <span class="numeral" data-pos-label="x-' + idx + '">' + posX + '%</span></span>' +
        '<input class="ed-range" type="range" min="0" max="100" value="' + posX + '" data-photo-pos="posX" data-index="' + idx + '"></label>' +
        '<label class="ed-field"><span class="ed-label">Khung dọc Y <span class="numeral" data-pos-label="y-' + idx + '">' + posY + '%</span></span>' +
        '<input class="ed-range" type="range" min="0" max="100" value="' + posY + '" data-photo-pos="posY" data-index="' + idx + '"></label>' +
        '</div>' +
        '<div class="ed-row-2">' +
        fieldInput('Nhãn ngắn', 'photos.' + idx + '.tag', photo.tag, 'Chân dung') +
        fieldInput('Mô tả ảnh (alt)', 'photos.' + idx + '.alt', photo.alt) +
        '</div>' +
        fieldInput('Chú thích hiển thị', 'photos.' + idx + '.caption', photo.caption) +
        '</div>'
      );
    }).join('');

    return (
      '<p class="ed-hint">Ảnh tải lên sẽ được tự động nén gọn (tối đa 1200px, JPEG 85%). Kéo thanh X/Y để canh khuôn mặt hoàn hảo ngay trên trang.</p>' +
      cards +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="photo-add">+ Thêm ảnh mới</button>'
    );
  }

  function renderProjectsTab(data) {
    var esc = App.state.escapeHtml;
    var projects = Array.isArray(data.projects) ? data.projects : [];

    var cards = projects.map(function (proj, idx) {
      var links = proj.links || {};
      var cats = (proj.categories || []).join(', ');
      var highlights = (proj.highlights || []).join('\n');
      var tech = (proj.tech || []).join(', ');

      return (
        '<details class="ed-card"' + (idx === 0 ? ' open' : '') + '>' +
        '<summary><span>' + (idx + 1) + '. ' + esc(proj.title || 'Dự án mới') + '</span>' +
        '<span class="ed-mini-actions">' +
        '<button type="button" class="ed-mini-btn" data-action="project-up" data-index="' + idx + '" aria-label="Lên">↑</button>' +
        '<button type="button" class="ed-mini-btn" data-action="project-down" data-index="' + idx + '" aria-label="Xuống">↓</button>' +
        '<button type="button" class="ed-mini-btn ed-mini-btn--danger" data-action="project-delete" data-index="' + idx + '">Xóa</button>' +
        '</span></summary>' +
        '<div class="ed-card__body">' +
        fieldInput('Tên dự án', 'projects.' + idx + '.title', proj.title) +
        '<div class="ed-row-2">' +
        fieldInput('Nhãn nổi bật (Badge)', 'projects.' + idx + '.badge', proj.badge) +
        fieldInput('Khách hàng / Bối cảnh', 'projects.' + idx + '.client', proj.client) +
        '</div>' +
        fieldInput('Nhóm lọc (cách nhau dấu phẩy: Thương mại, Web / PHP, AI / Mobile)', 'projects.' + idx + '.categories', cats) +
        fieldTextarea('Tóm tắt dự án', 'projects.' + idx + '.summary', proj.summary, 3) +
        fieldTextarea('Điểm nổi bật (mỗi dòng 1 ý)', 'projects.' + idx + '.highlights', highlights, 3) +
        fieldInput('Công nghệ (cách nhau dấu phẩy)', 'projects.' + idx + '.tech', tech) +
        '<div class="ed-row-2">' +
        fieldInput('Live Demo URL', 'projects.' + idx + '.links.live', links.live, 'https://...') +
        fieldInput('Video YouTube URL', 'projects.' + idx + '.links.video', links.video, 'https://youtu.be/...') +
        '</div>' +
        fieldInput('Appetize Embed URL', 'projects.' + idx + '.links.appetize', links.appetize, 'https://appetize.io/embed/...') +
        '<div class="ed-row-2">' +
        fieldInput('GitHub chính', 'projects.' + idx + '.links.github', links.github, 'https://github.com/...') +
        fieldInput('GitHub phụ (tùy chọn)', 'projects.' + idx + '.links.githubSecondary', links.githubSecondary) +
        '</div>' +
        '<div class="ed-row-2">' +
        fieldInput('Ảnh bìa tùy chọn (đường dẫn)', 'projects.' + idx + '.thumbnail', proj.thumbnail, 'Để trống để dùng banner') +
        '<label class="ed-field"><span class="ed-label">Hoặc tải ảnh bìa</span>' +
        '<span class="ed-upload-label">Chọn ảnh bìa<input type="file" accept="image/*" hidden data-project-upload="' + idx + '"></span></label>' +
        '</div></div></details>'
      );
    }).join('');

    return cards + '<button type="button" class="btn btn--secondary btn--sm" data-action="project-add">+ Thêm dự án mới</button>';
  }

  function renderSkillsTab(data) {
    var esc = App.state.escapeHtml;
    var skills = Array.isArray(data.skills) ? data.skills : [];

    var cards = skills.map(function (group, idx) {
      return (
        '<div class="ed-card">' +
        '<div class="ed-card__bar"><strong style="font-size:0.86rem">Nhóm #' + (idx + 1) + '</strong>' +
        '<button type="button" class="ed-mini-btn ed-mini-btn--danger" data-action="skill-delete" data-index="' + idx + '">Xóa nhóm</button></div>' +
        fieldInput('Tên nhóm kỹ năng', 'skills.' + idx + '.title', group.title) +
        fieldInput('Mô tả ngắn', 'skills.' + idx + '.subtitle', group.subtitle) +
        fieldInput('Danh sách kỹ năng (cách nhau dấu phẩy)', 'skills.' + idx + '.items', (group.items || []).join(', ')) +
        '</div>'
      );
    }).join('');

    return (
      '<p class="ed-hint">Hiển thị theo nhóm kỹ năng thực tế (không dùng thanh phần trăm ảo).</p>' +
      cards +
      '<button type="button" class="btn btn--secondary btn--sm" data-action="skill-add">+ Thêm nhóm kỹ năng</button>'
    );
  }

  App.editorTabs = {
    renderProfileTab: renderProfileTab,
    renderPhotosTab: renderPhotosTab,
    renderProjectsTab: renderProjectsTab,
    renderSkillsTab: renderSkillsTab
  };
})(window);
