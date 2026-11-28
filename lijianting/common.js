/* 公共小工具：页面里统一用 LJU.xxx */
(function (g) {
  'use strict';

  try {
    if (window.parent && window.parent !== window) document.documentElement.classList.add('in-shell');
  } catch (e) { document.documentElement.classList.add('in-shell'); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function fmt(n) {
    if (n === null || n === undefined || n === '' || isNaN(n)) return '—';
    var s = String(Math.round(Number(n) * 10000) / 10000).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return s.join('.');
  }

  function nav(url, tab) {
    try {
      if (window.parent && window.parent !== window && typeof window.parent.loadPage === 'function') {
        window.parent.loadPage(url, tab);
        return;
      }
    } catch (e) {}
    /* 双击 file:// 打开时，浏览器不让 iframe 直接调外壳，改用发消息通知外壳切页 */
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'ljNav', url: url, tab: tab || '' }, '*');
        return;
      }
    } catch (e2) {}
    location.href = url;
  }

  /* toast */
  function toast(msg, type) {
    var box = document.getElementById('__toastBox');
    if (!box) {
      box = document.createElement('div');
      box.id = '__toastBox';
      box.className = 'toast-box';
      document.body.appendChild(box);
    }
    var t = document.createElement('div');
    t.className = 'toast ' + (type || '');
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, type === 'err' ? 5200 : 3200);
  }

  /* 弹窗 */
  var dlgOpts = null;
  function ensureDlg() {
    var m = document.getElementById('__mask');
    if (m) return m;
    m = document.createElement('div');
    m.id = '__mask';
    m.className = 'mask';
    m.innerHTML = '<div class="dlg" id="__dlg"><h3 id="__dlgT"></h3><div class="bd" id="__dlgB"></div>' +
      '<div class="ft"><button class="btn" id="__dlgC" type="button">取消</button><button class="btn primary" id="__dlgO" type="button">确定</button></div></div>';
    document.body.appendChild(m);
    document.getElementById('__dlgC').onclick = closeDlg;
    document.getElementById('__dlgO').onclick = function () {
      var keep = false;
      if (dlgOpts && typeof dlgOpts.onOk === 'function') keep = (dlgOpts.onOk() === false);
      if (!keep) closeDlg();
    };
    m.addEventListener('click', function (e) { if (e.target === m && dlgOpts && dlgOpts.maskClose !== false) closeDlg(); });
    return m;
  }
  function openDlg(o) {
    var m = ensureDlg();
    dlgOpts = o || {};
    document.getElementById('__dlg').className = 'dlg' + (o.wide ? ' wide' : '');
    document.getElementById('__dlgT').textContent = o.title || '';
    document.getElementById('__dlgB').innerHTML = o.body || '';
    var okb = document.getElementById('__dlgO'), cb = document.getElementById('__dlgC');
    okb.textContent = o.okText || '确定';
    okb.style.display = o.okText === null ? 'none' : '';
    cb.style.display = o.cancelText === null || o.cancelText === undefined && !o.onOk ? 'none' : '';
    if (o.cancelText) cb.textContent = o.cancelText; else cb.textContent = '取消';
    m.classList.add('show');
    return document.getElementById('__dlgB');
  }
  function closeDlg() {
    var m = document.getElementById('__mask');
    if (m) m.classList.remove('show');
    var c = dlgOpts && dlgOpts.onClose;
    dlgOpts = null;
    if (typeof c === 'function') c();
  }

  /* 下载 CSV（带 BOM，Excel 打开中文不乱码） */
  function csv(fileName, rows) {
    var body = rows.map(function (r) {
      return r.map(function (c) {
        var s = String(c == null ? '' : c);
        return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(',');
    }).join('\r\n');
    var blob = new Blob(['\uFEFF' + body], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* 页头：标题 + 新增徽标 + 对应方案说明 */
  function pageHead(title, badge, rule) {
    return '<div class="head"><h1>' + esc(title) + '</h1>' +
      (badge ? '<span class="badge new">' + esc(badge) + '</span>' : '') + '</div>' +
      (rule ? '<div class="head-rule">' + rule + '</div>' : '');
  }

  /* 金蝶原有功能的灰摆设按钮 */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains('gray') && t.classList.contains('kbtn')) {
      toast('「' + t.textContent.trim() + '」是金蝶原有功能，演示不操作', 'warn');
    }
  });

  g.LJU = { esc: esc, fmt: fmt, nav: nav, toast: toast, openDlg: openDlg, closeDlg: closeDlg, csv: csv, pageHead: pageHead };
})(window);
