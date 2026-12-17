/**
 * Visual Editor Utilities: Canvas image resize/compression (max 1200px, JPEG 0.85),
 * drop-in portfolio-data.js serializer & download, JSON backup export/import.
 */
(function (global) {
  'use strict';

  var App = (global.PortfolioApp = global.PortfolioApp || {});
  var ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  var MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

  function deepClone(obj) {
    return App.state ? App.state.deepClone(obj) : JSON.parse(JSON.stringify(obj));
  }

  function compressImageFile(file, maxDimension, quality) {
    return new Promise(function (resolve, reject) {
      if (!file) {
        reject(new Error('Chưa chọn tệp ảnh.'));
        return;
      }
      if (ALLOWED_IMAGE_TYPES.indexOf(file.type) === -1) {
        reject(new Error('Chỉ hỗ trợ ảnh định dạng JPG, PNG, WebP hoặc GIF.'));
        return;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        reject(new Error('Ảnh vượt quá giới hạn 15MB, vui lòng chọn ảnh nhẹ hơn.'));
        return;
      }

      var maxDim = Number(maxDimension) || 1200;
      var jpegQuality = typeof quality === 'number' ? quality : 0.85;
      var reader = new FileReader();

      reader.onerror = function () {
        reject(new Error('Không thể đọc tệp ảnh đã chọn.'));
      };

      reader.onload = function (loadEvent) {
        var img = new Image();
        img.onerror = function () {
          reject(new Error('Tệp ảnh không hợp lệ hoặc bị hỏng.'));
        };
        img.onload = function () {
          var width = img.naturalWidth || img.width;
          var height = img.naturalHeight || img.height;
          if (!width || !height) {
            reject(new Error('Không xác định được kích thước ảnh.'));
            return;
          }

          var scale = Math.min(1, maxDim / Math.max(width, height));
          var targetW = Math.max(1, Math.round(width * scale));
          var targetH = Math.max(1, Math.round(height * scale));

          var canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          var ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Trình duyệt không hỗ trợ xử lý Canvas.'));
            return;
          }

          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);

          try {
            var dataUrl = canvas.toDataURL('image/jpeg', jpegQuality);
            resolve({
              dataUrl: dataUrl,
              width: targetW,
              height: targetH
            });
          } catch (_err) {
            reject(new Error('Không thể nén ảnh trên trình duyệt này.'));
          }
        };
        img.src = String(loadEvent.target.result || '');
      };

      reader.readAsDataURL(file);
    });
  }

  function serializePortfolioDataJs(data) {
    var safeJson = JSON.stringify(data, null, 2).replace(/<\/script/gi, '<\\/script');
    return (
      '/**\n' +
      ' * Single source of truth for Portfolio data.\n' +
      ' * Exported from the built-in Visual Editor — drop into data/portfolio-data.js.\n' +
      ' */\n' +
      'window.PORTFOLIO_DEFAULT_DATA = ' +
      safeJson +
      ';\n'
    );
  }

  function downloadTextFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function exportDataJs(data) {
    var source = serializePortfolioDataJs(data);
    downloadTextFile('portfolio-data.js', source, 'application/javascript;charset=utf-8');
    return source;
  }

  function exportJson(data) {
    var json = JSON.stringify(data, null, 2);
    downloadTextFile('portfolio-backup.json', json, 'application/json;charset=utf-8');
    return json;
  }

  function validateImportedData(parsed) {
    if (!App.state || !App.state.isValidPortfolioShape(parsed)) {
      return null;
    }
    var clone = deepClone(parsed);
    clone.contact = clone.contact && typeof clone.contact === 'object' ? clone.contact : {};
    clone.education = clone.education && typeof clone.education === 'object' ? clone.education : {};
    if (!Array.isArray(clone.education.awards)) clone.education.awards = [];
    if (!Array.isArray(clone.profile.aboutParagraphs)) clone.profile.aboutParagraphs = [];
    if (!Array.isArray(clone.profile.quickFacts)) clone.profile.quickFacts = [];
    return clone;
  }

  function importJsonFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file) {
        reject(new Error('Chưa chọn tệp JSON.'));
        return;
      }
      var reader = new FileReader();
      reader.onerror = function () {
        reject(new Error('Không thể đọc tệp JSON.'));
      };
      reader.onload = function (loadEvent) {
        try {
          var parsed = JSON.parse(String(loadEvent.target.result || ''));
          var validated = validateImportedData(parsed);
          if (!validated) {
            reject(new Error('Cấu trúc JSON không khớp định dạng portfolio.'));
            return;
          }
          resolve(validated);
        } catch (_err) {
          reject(new Error('Tệp JSON bị lỗi cú pháp, không thể nhập.'));
        }
      };
      reader.readAsText(file, 'utf-8');
    });
  }

  App.editorUtils = {
    deepClone: deepClone,
    compressImageFile: compressImageFile,
    serializePortfolioDataJs: serializePortfolioDataJs,
    downloadTextFile: downloadTextFile,
    exportDataJs: exportDataJs,
    exportJson: exportJson,
    validateImportedData: validateImportedData,
    importJsonFile: importJsonFile
  };
})(window);
