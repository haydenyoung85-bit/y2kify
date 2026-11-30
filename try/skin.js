/* Y2Kify preview skin. Injected by the preview proxy into the fetched page.
 * Restyles the page, keeps clicks inside the proxy, and blocks login forms.
 * Same look as the bookmarklet. Toggle is not used here: the preview is always on.
 */
(function () {
  var d = document;
  if (window.__y2kPreview) return;
  window.__y2kPreview = true;

  var css = [
    'html{background:radial-gradient(#fff 1px,#0000 2px) 0 0/41px 41px,radial-gradient(#ff6 1px,#0000 2px) 17px 23px/59px 59px,#003!important}',
    'body{background:none!important;padding:28px 0!important}',
    'body *:not(svg):not(svg *):not(img):not(video):not(canvas):not(i):not([class*=icon]):not(#y2kb):not(#y2kb *){font-family:"Comic Sans MS","Comic Neue",cursive!important;color:#ff9!important;background-color:transparent!important;border-radius:0!important;text-shadow:1px 1px 0 #000}',
    'body :is(dialog,[role=dialog],[aria-modal=true],[role=menu],[role=listbox],header,nav,[role=banner],[role=navigation]):not(#y2kb):not(#y2kb *){background-color:#006!important}',
    'a,a *{color:#0ff!important;text-decoration:underline!important}',
    'a:visited,a:visited *{color:#f9f!important}',
    'h1,h2,h3{color:#f6f!important;text-shadow:2px 2px #30c!important}',
    'h1:before,h1:after{content:"\\2605 "}',
    'hr{border:0!important;height:6px!important;background:linear-gradient(90deg,red,orange,yellow,lime,cyan,blue,violet)!important}',
    'img{outline:3px ridge #f0f}',
    'button,input,select,textarea{color:#000!important;background:#fff!important;text-shadow:none!important}',
    '#y2kb{position:fixed;top:0;left:0;right:0;z-index:2147483647;height:24px;background:#008;color:#ff0;font:bold 13px "Comic Sans MS",cursive;border-bottom:3px ridge #f0f;display:flex;align-items:center;gap:8px;padding:0 8px}',
    '#y2kb,#y2kb *{font-family:"Comic Sans MS","Comic Neue",cursive!important;color:#ff0!important;text-shadow:none!important;background:transparent!important}',
    '#y2kb a{color:#0ff!important;text-decoration:underline!important;flex:none}',
    '#y2kb marquee{flex:1;min-width:0}',
    'html:after{content:"Y2KIFY PREVIEW \\2022 logins will not work here \\2022 under construction";position:fixed;left:0;right:0;bottom:0;z-index:2147483647;height:24px;line-height:24px;text-align:center;background:repeating-linear-gradient(45deg,#fc0 0 12px,#111 12px 24px);color:#ff0;font:bold 12px "Comic Sans MS",cursive;text-shadow:1px 1px #000}'
  ].join('');

  var sheet;
  try {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    d.adoptedStyleSheets = Array.from(d.adoptedStyleSheets).concat(sheet);
  } catch (e) {
    sheet = d.createElement('style');
    sheet.textContent = css;
    (d.head || d.documentElement).appendChild(sheet);
  }

  var embedded = false;
  try { embedded = window.top !== window; } catch (e) { embedded = true; }
  if (embedded) {
    css += 'body{padding-top:8px!important}#y2kb{display:none!important}';
    // Re-apply the extra rule on the same sheet if we can.
    try { if (sheet && sheet.replaceSync) sheet.replaceSync(css); else if (sheet && sheet.textContent != null) sheet.textContent = css; } catch (e2) {}
  }

  var bar = d.createElement('div');
  bar.id = 'y2kb';
  var home = d.createElement('a');
  home.href = 'https://y2kify.com/#try';
  home.target = '_top';
  home.rel = 'noopener';
  home.textContent = 'Y2Kify';
  var mq = d.createElement('marquee');
  mq.textContent = '~*~ Preview only ~*~ Logins, banks, Google and Instagram will not work through this ~*~ The real site is still theirs ~*~';
  var again = d.createElement('a');
  again.href = 'https://y2kify.com/#try';
  again.target = '_top';
  again.rel = 'noopener';
  again.textContent = 'try another';
  bar.appendChild(home);
  bar.appendChild(mq);
  bar.appendChild(again);
  if (!embedded) (d.documentElement || d.body).appendChild(bar);

  try {
    var day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());
    var ping = new Image();
    ping.referrerPolicy = 'no-referrer';
    ping.src = 'https://abacus.jasoncameron.dev/hit/y2kify-live/try-views-' + day;
  } catch (e) {}

  var proxyOrigin = (window.Y2K_PROXY_ORIGIN || location.origin).replace(/\/$/, '');
  var originalUrl = window.Y2K_ORIGINAL_URL || '';

  function resolve(href) {
    try {
      return new URL(href, originalUrl || d.baseURI || location.href);
    } catch (e) {
      return null;
    }
  }

  function isHttp(u) {
    return u && (u.protocol === 'http:' || u.protocol === 'https:');
  }

  function alreadyProxied(u) {
    return u.origin === proxyOrigin || /(?:^|\.)y2kify-preview\./.test(u.hostname);
  }

  function proxied(href) {
    var u = resolve(href);
    if (!isHttp(u)) return null;
    if (alreadyProxied(u)) return u.href;
    return proxyOrigin + '/?u=' + encodeURIComponent(u.href);
  }

  function rewriteAnchor(a) {
    if (!a || !a.getAttribute) return;
    var raw = a.getAttribute('href');
    if (!raw || raw.charAt(0) === '#' || /^(javascript|mailto|tel|sms|data):/i.test(raw)) return;
    var next = proxied(raw);
    if (next) {
      a.setAttribute('href', next);
      if (a.target === '_blank' || a.target === '_parent' || a.target === '_top') a.setAttribute('target', '_self');
    }
  }

  function scan(root) {
    if (!root || !root.querySelectorAll) return;
    var list = root.querySelectorAll('a[href], area[href]');
    for (var i = 0; i < list.length; i++) rewriteAnchor(list[i]);
  }

  scan(d);
  try {
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var nodes = muts[i].addedNodes;
        for (var j = 0; j < nodes.length; j++) {
          var n = nodes[j];
          if (n.nodeType !== 1) continue;
          if (n.matches && n.matches('a[href], area[href]')) rewriteAnchor(n);
          scan(n);
        }
      }
    });
    mo.observe(d.documentElement, { childList: true, subtree: true });
  } catch (e) {}

  d.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href], area[href]');
    if (!a) return;
    if (a.id === 'y2kb' || (bar.contains && bar.contains(a))) return;
    var next = proxied(a.getAttribute('href') || a.href);
    if (!next) return;
    e.preventDefault();
    location.href = next;
  }, true);

  d.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || !form.action) return;
    var hasPass = form.querySelector && form.querySelector('input[type=password], input[name=password], input[name=pass], input[autocomplete=current-password]');
    var method = (form.method || 'get').toLowerCase();
    if (hasPass || method === 'post') {
      e.preventDefault();
      alert('Logins and forms like this do not work through the Y2Kify preview. Open the real site, or use the extension / Shortcut / bookmark instead.');
      return;
    }
    var next = proxied(form.getAttribute('action') || form.action || originalUrl);
    if (next) form.setAttribute('action', next);
  }, true);
})();
