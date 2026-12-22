// Only the local main frame can post a request. WebKit replies via a Promise.
(() => {
  'use strict';
  const ios = window.__CAMPUS_IOS__ ?? (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)));
  const api = window.webkit?.messageHandlers?.campus;
  window.__CAMPUS_DESK_APPLE__ = true;
  window.__CAMPUS_DESK_MOBILE__ = ios;
  document.documentElement.classList.add(ios ? 'apple-touch' : 'apple-desktop');
  if (!api) return;
  const invoke = (cmd, args = {}) => api.postMessage({cmd, args});
  // Expose the command surface used by the shared study tools.
  Object.defineProperty(window, '__TAURI_INTERNALS__', {value: Object.freeze({invoke})});
  @@shared@@
  const timerKey = 'desk40.clock100';
  let last;
  function update() {
    const value = localStorage.getItem(timerKey);
    if (value === last) return;
    last = value;
    let end = 0;
    try {
      const clock = JSON.parse(value || 'null');
      if (Number.isFinite(clock?.end)) end = clock.end;
    } catch { /* A damaged clock should not block the rest of the app. */ }
    invoke('focus', {end}).catch(() => {});
  }
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pagehide', update);
  window.addEventListener('campusclock', update);
  window.addEventListener('DOMContentLoaded', () => {
    update();
    const settings = () => {
      const form = document.querySelector('#settingsForm');
      if (!form || document.getElementById('apple-platform')) return;
      const label = document.createElement('p');
      label.id = 'apple-platform';
      label.textContent = 'Campus Desk 1.4.0  ·  ' + (ios ? 'iOS / iPadOS' : 'macOS');
      form.appendChild(label);
    };
    new MutationObserver(settings).observe(document.body, {childList:true,subtree:true});
    settings();
  });
  if (ios && window.visualViewport) {
    const adjust = () => {
      const v = window.visualViewport;
      const bottom = Math.max(0, innerHeight - v.height - v.offsetTop);
      document.documentElement.style.setProperty('--input-inset', bottom + 'px');
    };
    visualViewport.addEventListener('resize', adjust);
    visualViewport.addEventListener('scroll', adjust);
    adjust();
  }
})();
