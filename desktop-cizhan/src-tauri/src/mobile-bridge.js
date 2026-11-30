// 【复制自 desktop/src-tauri/src/mobile-bridge.js（工作台 App），请与原文件保持一致，改了一边同步另一边。】
// 词斩和工作台共用这份桥接脚本：手机导出走系统「保存到…」、导入补文件类型、系统通知、安卓状态栏、window.campusDesk.fetch。
// 下面注释里的「工作台」在词斩 App 里同样适用。
// 工作台 App 桥接脚本：由 Rust 在页面加载前注入（见 lib.rs 里的 initialization_script）。
// 网页版本身一行不改；这段脚本只在 Tauri App 里生效（检测 window.__TAURI_INTERNALS__），
// 在普通浏览器里打开 campus-desk/index.html 时它根本不会被加载，即使被加载也会直接退出。
//
// 做三件事：
//   1. 手机版：拦截网页的 <a download> 导出，交给 Rust 弹出系统「保存到…」对话框写入文件。
//      （Android 的 WebView 会直接忽略 <a download>，不处理的话所有导出都没反应。）
//      电脑版不拦截，仍走原来的 on_download → 系统「下载」文件夹。
//   2. 手机版：给 <input type="file"> 的 accept 补上 MIME 类型，让 Android 文件选择器能选中 .json/.ics 备份。
//      （选择器本身由 WebView 原生提供，可以直接用；这里只是补过滤条件。）
//   3. 所有平台：把网页的 Notification API 换成系统原生通知（番茄钟、截止提醒）。
//   4. 手机版：让出顶部状态栏的位置。
(function () {
  'use strict';
  var T = window.__TAURI_INTERNALS__;
  if (!T || typeof T.invoke !== 'function' || window.__campusDeskBridge) return;
  // Rust 只在手机版构建里把这个标记设为 true
  var MOBILE = window.__CAMPUS_DESK_MOBILE__ === true;
  var bridge = (window.__campusDeskBridge = { mobile: MOBILE, version: 1 });

  function invoke(cmd, args) {
    return T.invoke(cmd, args || {});
  }
  // 用网页自己的 toast() 提示；网页还没加载完就先打到控制台
  function say(text) {
    try {
      if (typeof window.toast === 'function') return window.toast(text);
    } catch (e) {}
    console.log('[工作台]', text);
  }

  // ---------------------------------------------------------------- 1. 导出
  // 常见扩展名对应的 MIME。Android 的「保存」对话框按 MIME 给文件补扩展名，
  // MIME 和扩展名对不上时会变成 xxx.json.txt，所以优先按扩展名决定，认不出的用 octet-stream（保留原名）。
  var EXT_MIME = {
    json: 'application/json',
    ics: 'text/calendar',
    pdf: 'application/pdf',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    txt: 'text/plain',
    md: 'text/markdown',
    csv: 'text/csv',
    tsv: 'text/tab-separated-values',
    html: 'text/html'
  };
  function mimeFor(name) {
    var m = /\.([a-z0-9]+)$/i.exec(name || '');
    return (m && EXT_MIME[m[1].toLowerCase()]) || 'application/octet-stream';
  }
  function blobToBase64(blob) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () {
        var s = String(r.result || '');
        resolve(s.slice(s.indexOf(',') + 1));
      };
      r.onerror = function () {
        reject(r.error || new Error('读取失败'));
      };
      r.readAsDataURL(blob);
    });
  }

  // 一次导出多张图片时会连续点多个链接：排队，一个对话框关掉再弹下一个
  var queue = Promise.resolve();
  function saveDownload(href, name) {
    // 必须立刻开始读取：网页 1 秒后就会 revokeObjectURL
    var bytes = fetch(href).then(function (r) {
      if (!r.ok && r.status !== 0) throw new Error('HTTP ' + r.status);
      return r.blob();
    });
    var job = queue.then(function () {
      return bytes
        .then(blobToBase64)
        .then(function (data) {
          return invoke('save_export', { name: name, mime: mimeFor(name), data: data });
        })
        .then(function (saved) {
          say(saved ? '已保存：' + saved : '已取消保存');
          return saved;
        })
        .catch(function (err) {
          say('保存失败：' + ((err && err.message) || err));
          return null;
        });
    });
    queue = job;
    return job;
  }
  bridge.saveDownload = saveDownload;

  // 是不是要拦截的下载链接：有 download 属性，且是 blob:/data: 地址（网页的导出都是这两种）
  function downloadInfo(a) {
    if (!a || !a.hasAttribute || !a.hasAttribute('download')) return null;
    var href = a.href || '';
    if (!/^(blob|data):/i.test(href)) return null;
    var name = a.getAttribute('download') || '';
    if (!name) {
      var ext = (/^data:([^;,]+)/i.exec(href) || [])[1];
      name = '工作台导出' + (ext === 'application/json' ? '.json' : '');
    }
    return { href: href, name: name };
  }

  if (MOBILE) {
    // a.click()：网页的 download() 助手用的就是这个（链接没有插到页面里，捕获不到点击事件）
    var nativeAnchorClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      var info = downloadInfo(this);
      if (info) return void saveDownload(info.href, info.name);
      return nativeAnchorClick.apply(this, arguments);
    };
    // a.dispatchEvent(new MouseEvent('click'))：FileSaver 一类库的写法
    var nativeDispatch = HTMLAnchorElement.prototype.dispatchEvent;
    HTMLAnchorElement.prototype.dispatchEvent = function (ev) {
      var info = ev && ev.type === 'click' && !this.isConnected ? downloadInfo(this) : null;
      if (info) {
        saveDownload(info.href, info.name);
        return false;
      }
      return nativeDispatch.apply(this, arguments);
    };
    // 用户直接点页面上的下载链接
    document.addEventListener(
      'click',
      function (ev) {
        var a = ev.target && ev.target.closest ? ev.target.closest('a[download]') : null;
        var info = downloadInfo(a);
        if (!info) return;
        ev.preventDefault();
        ev.stopImmediatePropagation();
        saveDownload(info.href, info.name);
      },
      true
    );

    // -------------------------------------------------------------- 2. 导入
    // Android WebView 的文件选择器把 ".json" 这类扩展名换成 MIME 过滤；
    // 不少手机把 .json/.ics 文件记成 octet-stream，会被灰掉选不了，旧系统认不出扩展名时甚至会闪退。
    // 这里在打开选择器前补上 MIME（只影响 App，网页版不变）。
    var EXTRA_ACCEPT = {
      '.json': ['application/json', 'application/octet-stream', 'text/plain'],
      '.ics': ['text/calendar', 'application/octet-stream', 'text/plain'],
      '.pdf': ['application/pdf'],
      '.txt': ['text/plain'],
      '.tsv': ['text/tab-separated-values', 'text/plain']
    };
    function widenAccept(input) {
      if (!input || input.type !== 'file' || input.__cdAccept) return;
      input.__cdAccept = true;
      var parts = (input.getAttribute('accept') || '')
        .split(',')
        .map(function (s) {
          return s.trim();
        })
        .filter(Boolean);
      if (!parts.length) return;
      var out = parts.slice();
      parts.forEach(function (p) {
        (EXTRA_ACCEPT[p.toLowerCase()] || []).forEach(function (m) {
          if (out.indexOf(m) < 0) out.push(m);
        });
      });
      if (out.length !== parts.length) input.setAttribute('accept', out.join(','));
    }
    var nativeInputClick = HTMLInputElement.prototype.click;
    HTMLInputElement.prototype.click = function () {
      widenAccept(this);
      return nativeInputClick.apply(this, arguments);
    };
    if (typeof HTMLInputElement.prototype.showPicker === 'function') {
      var nativeShowPicker = HTMLInputElement.prototype.showPicker;
      HTMLInputElement.prototype.showPicker = function () {
        widenAccept(this);
        return nativeShowPicker.apply(this, arguments);
      };
    }
    document.addEventListener(
      'click',
      function (ev) {
        var t = ev.target;
        if (t && t.tagName === 'INPUT') widenAccept(t);
      },
      true
    );

    // 打印：Android WebView 不支持 window.print()，提示一下，免得以为按钮坏了
    var nativePrint = window.print;
    window.print = function () {
      say('手机版暂不支持打印，可以在电脑版或浏览器里打印 / 另存为 PDF');
      try {
        return nativePrint && nativePrint.apply(window, arguments);
      } catch (e) {}
    };
  }

  // ---------------------------------------------------------------- 3. 系统通知
  // 网页用的是标准 Notification API；这里换成同名的替身，内部调用 Rust（tauri-plugin-notification）。
  var permission = 'default';
  function setPermission(p) {
    permission = p === 'granted' || p === 'denied' ? p : 'default';
    return permission;
  }
  invoke('notify_permission').then(setPermission, function () {});

  function CampusNotification(title, options) {
    if (!(this instanceof CampusNotification)) throw new TypeError("Failed to construct 'Notification'");
    options = options || {};
    this.title = String(title == null ? '' : title);
    this.body = options.body == null ? '' : String(options.body);
    this.tag = options.tag || '';
    this.data = options.data;
    this.onclick = this.onshow = this.onclose = this.onerror = null;
    var self = this;
    if (permission === 'granted') {
      invoke('notify_send', { title: this.title, body: this.body }).then(
        function () {
          if (typeof self.onshow === 'function') self.onshow();
        },
        function (err) {
          console.warn('[工作台] 系统通知发送失败', err);
          if (typeof self.onerror === 'function') self.onerror(err);
        }
      );
    }
  }
  CampusNotification.prototype.close = function () {};
  CampusNotification.prototype.addEventListener = function () {};
  CampusNotification.prototype.removeEventListener = function () {};
  CampusNotification.prototype.dispatchEvent = function () {
    return true;
  };
  Object.defineProperty(CampusNotification, 'permission', {
    get: function () {
      return permission;
    }
  });
  CampusNotification.maxActions = 0;
  CampusNotification.requestPermission = function (callback) {
    var p = invoke('notify_request').then(setPermission, function () {
      return permission;
    });
    if (typeof callback === 'function') p.then(callback);
    return p;
  };
  try {
    Object.defineProperty(window, 'Notification', {
      value: CampusNotification,
      writable: true,
      configurable: true
    });
  } catch (e) {
    window.Notification = CampusNotification;
  }
  // ---------------------------------------------------------------- 6. 网络请求
  // window.campusDesk.fetch(url, {method, headers, body}) —— 用法和 fetch 一样，但请求由 Rust 发出，
  // 不受跨域限制（坚果云 WebDAV、DeepSeek 等）。网页版里没有这个对象，功能代码请写成：
  //   const f = window.campusDesk?.fetch || window.fetch;
  function utf8ToB64(text) {
    var bytes = new TextEncoder().encode(text), s = '';
    for (var i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function b64ToBytes(b64) {
    var s = atob(b64 || ''), out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }
  async function bodyToB64(body) {
    if (body == null) return null;
    if (typeof body === 'string') return utf8ToB64(body);
    if (body instanceof Blob) return blobToBase64(body);
    if (body instanceof ArrayBuffer || ArrayBuffer.isView(body)) return blobToBase64(new Blob([body]));
    return utf8ToB64(String(body));
  }
  async function appFetch(url, opts) {
    opts = opts || {};
    var headers = {};
    if (opts.headers) {
      if (typeof Headers !== 'undefined' && opts.headers instanceof Headers) opts.headers.forEach(function (v, k) { headers[k] = v; });
      else Object.keys(opts.headers).forEach(function (k) { headers[k] = String(opts.headers[k]); });
    }
    var res = await invoke('net_fetch', {
      request: { url: String(url), method: opts.method || 'GET', headers: headers, body_base64: await bodyToB64(opts.body), timeout_ms: opts.timeout || null }
    });
    var bytes = b64ToBytes(res.body_base64);
    return {
      ok: res.status >= 200 && res.status < 300,
      status: res.status,
      headers: { get: function (k) { return res.headers[String(k).toLowerCase()] ?? null; }, all: res.headers },
      text: async function () { return new TextDecoder().decode(bytes); },
      json: async function () { return JSON.parse(new TextDecoder().decode(bytes)); },
      arrayBuffer: async function () { return bytes.buffer; },
      blob: async function () { return new Blob([bytes]); }
    };
  }
  window.campusDesk = { isApp: true, mobile: MOBILE, fetch: appFetch };

  // ---------------------------------------------------------------- 5. 手机状态栏
  // 安卓 App 是全屏（edge-to-edge）显示的，网页会画到顶部状态栏下面（时间、信号图标和页面内容重叠）。
  // 这里按系统给的安全区让出位置，并在状态栏后面垫一条底色，滚动时内容不会从时间下面透出来。
  if (MOBILE) {
    var addSafeArea = function () {
      if (document.getElementById('campus-safe-area')) return;
      var css = document.createElement('style');
      css.id = 'campus-safe-area';
      css.textContent =
        'html{padding-top:env(safe-area-inset-top,0px)}' +
        'html::before{content:"";position:fixed;left:0;right:0;top:0;height:env(safe-area-inset-top,0px);' +
        'background:rgba(246,249,247,.94);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);' +
        'z-index:2147483000;pointer-events:none}' +
        'dialog[open]{margin-top:max(12px,env(safe-area-inset-top,0px))}';
      (document.head || document.documentElement).appendChild(css);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addSafeArea);
    else addSafeArea();
  }
})();
