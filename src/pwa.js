// ===================================================================
//  pwa.js — when the game is opened from its own web address (GitHub Pages), it can be added
//  to the iPad / phone home screen as an app: its own icon, full screen, and it opens without
//  internet. Inside the claude.ai viewer (a frame) or from a file on the laptop this does nothing.
// ===================================================================
(function installable() {
  const secure = location.protocol === 'https:' || location.hostname === 'localhost';   // localhost: testing
  if (!secure || window.self !== window.top) return;
  const link = (rel, href, type) => { const l = document.createElement('link'); l.rel = rel; l.href = href; if (type) l.type = type; document.head.appendChild(l); };
  link('manifest', 'manifest.webmanifest');
  link('apple-touch-icon', 'icon-180.png');
  link('icon', 'icon-192.png', 'image/png');
  if (!('serviceWorker' in navigator)) return;
  const reg = () => navigator.serviceWorker.register('sw.js').catch(() => {});
  if (document.readyState === 'complete') reg(); else addEventListener('load', reg);
})();
