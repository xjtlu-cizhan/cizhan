// 【复制自 desktop/src-tauri/src/mobile-bridge.js（工作台 App），请与原文件保持一致，改了一边同步另一边。】
// 词斩和工作台共用这份桥接脚本：手机导出走系统「保存到…」、导入补文件类型、系统通知、安卓状态栏、window.campusDesk.fetch、自动更新。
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
//   5. window.campusDesk.fetch：不受跨域限制的网络请求（Rust 发出）。
//   6. 自动更新：启动时查新版本、弹出更新提示，设置页加「检查更新」（电脑版 App 内安装，安卓版下载 APK）。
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
  // ---------------------------------------------------------------- 7. 自动更新
  // 打开 App 几秒后在后台查一次新版本（安卓每天最多一次），有新版本才弹出提示；设置页里加一个「检查更新」按钮。
  //   电脑版：Rust 的 update_check / update_install（官方 tauri-plugin-updater，下载后校验签名再安装），装完重启。
  //   安卓版：通过 net_fetch 查镜像（如果配置了）和 GitHub API 上最新的 APK，「下载新版本」交给系统浏览器下载，
  //          用户点开 APK 覆盖安装（签名相同，数据保留）。
  // 自动检查失败（没网、GitHub 限流、超时）不打扰用户，只有手动「检查更新」才提示错误。
  // 用户点「稍后」后，这次打开 App 期间不再自动提示同一个版本。
  if (window.top === window) (function () {
    var LATER_KEY = 'campusDeskUpdateLater';
    var DAY_KEY = 'campusDeskUpdateCheckedDay';
    var info = null;
    var checking = false;

    function en() {
      // 工作台的 workbenchLocale 是网页顶层的 const，不在 window 上，只能直接按名字读；词斩没有它（只有中文）
      try {
        return typeof workbenchLocale === 'object' && !!workbenchLocale && workbenchLocale.language === 'en';
      } catch (e) {
        return false;
      }
    }
    function L(zh, english) {
      return en() ? english : zh;
    }
    function errText(err) {
      return String((err && (err.message || err.error)) || err || '');
    }
    function getInfo() {
      if (info) return Promise.resolve(info);
      return invoke('app_info').then(function (i) {
        info = i;
        return i;
      });
    }
    function store(kind) {
      try {
        return window[kind];
      } catch (e) {
        return null;
      }
    }
    function laterVersion() {
      var s = store('sessionStorage');
      return s ? s.getItem(LATER_KEY) : null;
    }

    // 版本号比较：1.10.0 > 1.9.2；同号时带 -beta 之类后缀的算旧
    function parseVersion(v) {
      var m = /^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?(-[0-9A-Za-z.-]+)?/.exec(String(v || '').trim());
      return m ? [+m[1], +(m[2] || 0), +(m[3] || 0), m[4] || ''] : null;
    }
    function compareVersions(a, b) {
      var x = parseVersion(a), y = parseVersion(b);
      if (!x || !y) return 0;
      for (var i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i] ? 1 : -1;
      if (x[3] === y[3]) return 0;
      if (!x[3]) return 1;
      if (!y[3]) return -1;
      return x[3] > y[3] ? 1 : -1;
    }
    bridge.compareVersions = compareVersions;

    // 发布说明只显示前面一段，去掉 Markdown 符号和 GitHub 自动加的「Full Changelog」链接
    function excerpt(notes) {
      var lines = String(notes || '')
        .replace(/\r/g, '')
        .split('\n')
        .map(function (l) {
          return l.replace(/^#+\s*/, '').replace(/^\s*[*-]\s+/, '· ').replace(/\*\*/g, '').trim();
        })
        .filter(function (l) {
          return l && !/^(\*\*)?Full Changelog/i.test(l) && !/^<!--/.test(l);
        });
      var text = lines.slice(0, 10).join('\n');
      if (text.length > 600) text = text.slice(0, 600) + '…';
      else if (lines.length > 10) text += '\n…';
      return text;
    }

    // ---- 安卓：查最新 APK
    function getJson(url) {
      return appFetch(url, { headers: { Accept: 'application/vnd.github+json' }, timeout: 15000 }).then(function (r) {
        if (!r.ok) {
          var limited = r.status === 403 || r.status === 429;
          throw new Error(limited ? L('GitHub 查询太频繁，请稍后再试', 'GitHub rate limit reached, try again later') : 'HTTP ' + r.status);
        }
        return r.json();
      });
    }
    function fromMirror(i) {
      // 镜像上的 <feed>-latest.json：和电脑版共用，安卓 APK 地址在 android.url
      return getJson(i.mirror + '/' + i.feed + '-latest.json').then(function (j) {
        if (!j || !j.android || !j.android.url) throw new Error(L('镜像上没有安卓版', 'No Android build on the mirror'));
        return { version: String(j.version || '').replace(/^v/, ''), url: j.android.url, notes: j.notes || '', date: j.pub_date || '' };
      });
    }
    function fromGitHub(i) {
      return getJson('https://api.github.com/repos/' + i.repo + '/releases/latest').then(function (r) {
        var re = new RegExp('^' + i.apkPrefix + '-v?(\\d+\\.\\d+\\.\\d+[^-]*)-android-arm64\\.apk$', 'i');
        var assets = (r && r.assets) || [];
        for (var k = 0; k < assets.length; k++) {
          var m = re.exec(assets[k].name || '');
          if (m && assets[k].browser_download_url) {
            return { version: m[1], url: assets[k].browser_download_url, notes: r.body || '', date: r.published_at || '', page: r.html_url };
          }
        }
        throw new Error(L('最新发布里没有安卓安装包', 'The latest release has no Android package'));
      });
    }
    function latestApk(i) {
      var sources = i.mirror ? [fromMirror, fromGitHub] : [fromGitHub];
      var p = Promise.reject(null);
      sources.forEach(function (src) {
        p = p.catch(function () {
          return src(i);
        });
      });
      return p;
    }

    // ---- 检查：返回 {version, notes, date, url?}，没有新版本返回 null
    function findUpdate(i) {
      if (i.inAppInstall) {
        return invoke('update_check').then(function (r) {
          return r && r.available ? { version: r.version, notes: r.notes || '', date: r.date || '' } : null;
        });
      }
      return latestApk(i).then(function (rel) {
        return compareVersions(rel.version, i.version) > 0 ? rel : null;
      });
    }

    function check(manual) {
      if (checking || document.getElementById('cd-update')) return Promise.resolve();
      checking = true;
      if (manual) say(L('正在检查更新…', 'Checking for updates…'));
      return getInfo()
        .then(function (i) {
          return findUpdate(i).then(function (rel) {
            if (!rel) {
              if (manual) say(L('已经是最新版本（v' + i.version + '）', 'You are on the latest version (v' + i.version + ')'));
              return;
            }
            if (!manual && laterVersion() === rel.version) return;
            showPrompt(i, rel);
          });
        })
        .catch(function (err) {
          if (manual) say(L('检查更新失败：', 'Update check failed: ') + errText(err));
          else console.warn('[工作台] 自动检查更新失败', err);
        })
        .then(function () {
          checking = false;
        });
    }

    // ---- 提示框
    var CSS =
      '#cd-update{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;' +
      'background:rgba(20,28,24,.42);padding:16px;font:14px/1.55 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}' +
      '#cd-update .cdu-card{width:min(440px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#fff;color:#1d2621;' +
      'border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.25);padding:20px 20px 16px}' +
      '#cd-update h3{margin:0 0 4px;font-size:18px}' +
      '#cd-update .cdu-sub{color:#66736b;font-size:13px;margin:0 0 12px}' +
      '#cd-update .cdu-notes{white-space:pre-wrap;background:#f3f6f4;border-radius:10px;padding:10px 12px;font-size:13px;' +
      'max-height:220px;overflow:auto;margin:0 0 12px;color:#2b3630}' +
      '#cd-update .cdu-status{font-size:13px;color:#2b3630;margin:0 0 8px;min-height:1em}' +
      '#cd-update .cdu-status.err{color:#b42318}' +
      '#cd-update .cdu-bar{height:8px;background:#e5ebe7;border-radius:99px;overflow:hidden;margin:0 0 12px}' +
      '#cd-update .cdu-bar i{display:block;height:100%;width:0;background:#2f7d5b;transition:width .2s}' +
      '#cd-update .cdu-actions{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}' +
      '#cd-update button{min-height:40px;padding:0 18px;border-radius:10px;border:1px solid #cfd8d2;background:#fff;color:#1d2621;' +
      'font:inherit;cursor:pointer}' +
      '#cd-update button.cdu-primary{background:#2f7d5b;border-color:#2f7d5b;color:#fff;font-weight:600}' +
      '#cd-update button:disabled{opacity:.55;cursor:default}' +
      '#cd-update a{color:#2f7d5b;cursor:pointer;text-decoration:underline;font-size:13px}';

    function el(tag, cls, text) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text != null) e.textContent = text;
      return e;
    }
    function mb(n) {
      return (n / 1048576).toFixed(1);
    }

    function showPrompt(i, rel) {
      if (document.getElementById('cd-update')) return;
      if (!document.getElementById('cd-update-css')) {
        var st = el('style');
        st.id = 'cd-update-css';
        st.textContent = CSS;
        (document.head || document.documentElement).appendChild(st);
      }
      var root = el('div');
      root.id = 'cd-update';
      root.setAttribute('role', 'dialog');
      root.setAttribute('aria-modal', 'true');
      root.setAttribute('data-user-text', ''); // 不让网页的英文翻译器改写版本号和发布说明
      var card = el('div', 'cdu-card');
      card.appendChild(el('h3', '', L('发现新版本 v', 'New version v') + rel.version));
      card.appendChild(el('p', 'cdu-sub', L('当前版本 v', 'Current version v') + i.version + (rel.date ? ' · ' + String(rel.date).slice(0, 10) : '')));
      var notes = excerpt(rel.notes);
      if (notes) card.appendChild(el('div', 'cdu-notes', notes));
      var status = el('p', 'cdu-status');
      var bar = el('div', 'cdu-bar');
      var fill = el('i');
      bar.appendChild(fill);
      bar.style.display = 'none';
      card.appendChild(status);
      card.appendChild(bar);
      var actions = el('div', 'cdu-actions');
      var later = el('button', '', L('稍后', 'Later'));
      var go = el('button', 'cdu-primary', i.inAppInstall ? L('立即更新', 'Update now') : L('下载新版本', 'Download'));
      actions.appendChild(later);
      actions.appendChild(go);
      card.appendChild(actions);
      root.appendChild(card);
      document.body.appendChild(root);
      go.focus();

      var working = false;
      function close() {
        if (working) return;
        document.removeEventListener('keydown', onKey, true);
        root.remove();
      }
      function onKey(e) {
        if (e.key === 'Escape') {
          e.stopPropagation();
          snooze();
        }
      }
      function snooze() {
        if (working) return;
        var s = store('sessionStorage');
        if (s) s.setItem(LATER_KEY, rel.version);
        close();
      }
      document.addEventListener('keydown', onKey, true);
      later.onclick = snooze;
      root.addEventListener('click', function (e) {
        if (e.target === root) snooze();
      });
      function setStatus(text, isErr) {
        status.textContent = text;
        status.className = 'cdu-status' + (isErr ? ' err' : '');
      }
      function manualLink() {
        var a = el('a', '', L('到 GitHub 手动下载', 'Download manually from GitHub'));
        a.onclick = function () {
          invoke('open_external', { url: rel.page || 'https://github.com/' + i.repo + '/releases/latest' }).catch(function () {});
        };
        status.appendChild(document.createTextNode(' '));
        status.appendChild(a);
      }

      if (!i.inAppInstall) {
        // 安卓：交给系统浏览器 / 下载管理器
        go.onclick = function () {
          invoke('open_external', { url: rel.url }).then(
            function () {
              setStatus(L('已在浏览器中开始下载。下载完成后点开安装包，选择「更新」覆盖安装即可，学习数据会保留。',
                'The download has started in your browser. Open the APK when it finishes and choose Update; your data is kept.'));
              go.style.display = 'none';
              later.textContent = L('好的', 'OK');
              later.onclick = close;
            },
            function (err) {
              setStatus(L('打不开下载链接：', 'Could not open the link: ') + errText(err), true);
            }
          );
        };
        return;
      }

      // 电脑版：下载 → 校验签名 → 安装 → 重启
      go.onclick = function () {
        working = true;
        go.disabled = later.disabled = true;
        bar.style.display = '';
        setStatus(L('正在下载…', 'Downloading…'));
        var timer = setInterval(function () {
          invoke('update_progress').then(function (p) {
            if (!p) return;
            if (p.phase === 'downloading' && p.downloaded) {
              var pct = p.total ? Math.min(100, Math.round((p.downloaded / p.total) * 100)) : 0;
              fill.style.width = (p.total ? pct : 30) + '%';
              setStatus(L('正在下载 ', 'Downloading ') + mb(p.downloaded) + (p.total ? ' / ' + mb(p.total) + ' MB（' + pct + '%）' : ' MB'));
            } else if (p.phase === 'installing') {
              fill.style.width = '100%';
              setStatus(L('下载完成，正在校验并安装…', 'Downloaded. Verifying and installing…'));
            }
          }, function () {});
        }, 300);
        invoke('update_install').then(
          function () {
            clearInterval(timer);
            fill.style.width = '100%';
            setStatus(L('更新完成，正在重启…', 'Updated. Restarting…'));
            setTimeout(function () {
              invoke('update_restart').catch(function () {
                working = false;
                setStatus(L('请手动关闭并重新打开 App', 'Please close and reopen the app'));
              });
            }, 900);
          },
          function (err) {
            clearInterval(timer);
            working = false;
            bar.style.display = 'none';
            setStatus(errText(err), true);
            manualLink();
            go.disabled = later.disabled = false;
            go.textContent = L('重试', 'Retry');
            later.textContent = L('关闭', 'Close');
            later.onclick = close;
          }
        );
      };
    }

    // ---- 设置页里的「检查更新」入口（两个网页的设置页结构不同，分别处理）
    function entryButton(cls) {
      var b = el('button', cls, L('检查更新', 'Check for updates'));
      b.type = 'button';
      b.setAttribute('data-cd-check-update', '');
      b.onclick = function (e) {
        e.preventDefault();
        e.stopPropagation();
        check(true);
      };
      return b;
    }
    function addEntry() {
      if (!info || document.getElementById('cd-update-entry')) return;
      var label = L('当前版本 v', 'Version v') + info.version;
      // 词斩：#view-settings 里的 .card（静态页面，加一次即可）
      var czCard = document.querySelector('#view-settings .card');
      if (czCard) {
        var row = el('div', 'set-row');
        row.id = 'cd-update-entry';
        var lbl = el('div', 'lbl');
        lbl.appendChild(el('b', '', L('App 更新', 'App updates')));
        lbl.appendChild(el('span', '', label));
        row.appendChild(lbl);
        row.appendChild(entryButton('btn btn-ghost btn-small'));
        czCard.appendChild(row);
        return;
      }
      // 工作台：设置页由 render() 重新生成（#settingsForm 在场时追加一个面板）
      var form = document.getElementById('settingsForm');
      var content = document.getElementById('content');
      if (form && content) {
        var panel = el('section', 'panel');
        panel.id = 'cd-update-entry';
        panel.setAttribute('data-user-text', '');
        panel.appendChild(el('h2', '', L('App 更新', 'App updates')));
        panel.appendChild(el('p', '', label));
        panel.appendChild(entryButton(''));
        content.appendChild(panel);
      }
    }

    bridge.checkUpdate = check;
    bridge.showUpdatePrompt = function (rel) {
      return getInfo().then(function (i) {
        showPrompt(i, rel);
      });
    };

    function start() {
      getInfo().then(function (i) {
        addEntry();
        new MutationObserver(addEntry).observe(document.body, { childList: true, subtree: true });
        var today = new Date().toISOString().slice(0, 10);
        var ls = store('localStorage');
        if (!i.inAppInstall) {
          // 安卓：每天最多自动查一次（GitHub API 未登录每小时只有 60 次额度）
          if (ls && ls.getItem(DAY_KEY) === today) return;
          if (ls) ls.setItem(DAY_KEY, today);
        }
        setTimeout(function () {
          check(false);
        }, 4000);
      }, function (err) {
        console.warn('[工作台] 读取 App 版本失败', err);
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  })();
})();
