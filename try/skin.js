/* Y2Kify preview skin. Injected by the preview proxy into the fetched page.
 * Restyles the page, keeps clicks inside the proxy, and blocks login forms.
 * Same four themes and the same style-switcher button as the bookmarklet (see bookmarklet-data.js;
 * keep the theme table in step). The preview is always on, so there is no off/undo here.
 * The chosen style is remembered in localStorage ("y2kify-theme") on this device only.
 */
(function () {
  var d = document;
  if (window.__y2kPreview) return;
  window.__y2kPreview = true;

  /* ---- shared theme engine (same code as the bookmarklet) ---- */
  var I=['homepage98','gray98','news97','friend05'],K='y2kify-theme',N=["Homepage '98",'Gray Box 98',"Newsprint '97",'Friendspace 2005'],E=' ~*~ Y2Kify: this is only a skin, the real site is still theirs ~*~';
  var T=[
  ['"Comic Sans MS","Comic Neue",cursive','radial-gradient(#fff 1px,#0000 2px) 0 0/41px 41px,radial-gradient(#ff6 1px,#0000 2px) 17px 23px/59px 59px,#003','#ff9','1px 1px 0 #000','#0ff','#f9f','#006','#f6f','h1,h2,h3{text-shadow:2px 2px #30c!important}h1:before,h1:after{content:"\\2605 "}','border:0!important;height:6px!important;background:linear-gradient(90deg,red,orange,yellow,lime,cyan,blue,violet)!important','3px ridge #f0f','background:#fff!important','background:#008;color:#ff0;border-bottom:3px ridge #f0f','background:repeating-linear-gradient(45deg,#fc0 0 12px,#111 12px 24px);color:#ff0;text-shadow:1px 1px #000','~*~ Welcome to my homepage!!! ~*~ Please sign my guestbook','UNDER CONSTRUCTION \\2022 you are visitor #003141 \\2022 best viewed at 800x600'],
  ['Tahoma,"MS Sans Serif",Arial,sans-serif','#c0c0c0','#000','none','#000080','#800080','#c0c0c0','#fff','h1,h2,h3{background:linear-gradient(90deg,#000080,#1084d0)!important;padding:2px 6px!important}','border:0!important;border-top:1px solid #808080!important;border-bottom:1px solid #fff!important;height:0!important','1px solid #404040','background:#c0c0c0!important;border:2px outset #fff!important','background:#000080;color:#fff;border-bottom:2px outset #fff','background:#c0c0c0;color:#000;border-top:2px outset #fff','Y2Kify 98 ~*~ Gray Box edition','Done \\2022 Internet zone'],
  ['"Times New Roman",Times,serif','#fff','#000','none','#00c','#551a8b','#fff','#000','h1{border-top:6px solid #c00!important}h2{background:#fc0!important;border-left:10px solid #c00!important;padding:1px 8px!important}h3{color:#c00!important}','border:0!important;border-top:1px solid #000!important;height:0!important','1px solid #000','background:#ddd!important;border:2px outset #fff!important','background:#c00;color:#fff;border-bottom:3px solid #fc0','background:#fc0;color:#000;border-top:2px solid #c00','THE Y2KIFY TIMES ~*~ Late Edition','Copyright 1997 \\2022 All rights reserved'],
  ['Verdana,Geneva,sans-serif','#fff','#000','none','#039','#639','#fff','#036','h1,h2{background:#6698cb!important;padding:3px 8px!important}h1,h1 *,h2,h2 *{color:#fff!important}h3,h4{background:#b1d0f0!important;padding:2px 6px!important}','border:0!important;border-top:1px dashed #6698cb!important;height:0!important','2px solid #b1d0f0','color:#036!important;background:#b1d0f0!important;border:1px solid #6698cb!important','background:#6698cb;color:#fff;border-bottom:1px solid #036','background:#b1d0f0;color:#036','Friendspace ~*~ Welcome back! You have 0 new messages','Friendspace \\2022 2005 \\2022 Mood: nostalgic']
  ];
  function css(t,f,x){var p=T[t],F=p[0],X=':not(#y2kb):not(#y2kb *):not(#y2kt):not(#y2kh)';
  return ['html{background:'+p[1]+'!important}','body{background:none!important;padding:28px 0!important}',
  'body *:where(:not(svg):not(svg *):not(img):not(video):not(canvas):not(i):not([class*=icon])'+X+'){font-family:'+F+'!important;color:'+p[2]+'!important;background-color:transparent!important;border-radius:0!important;text-shadow:'+p[3]+'}',
  'body :is(dialog,[role=dialog],[aria-modal=true],[role=menu],[role=listbox],header,nav,[role=banner],[role=navigation])'+X+'{background-color:'+p[6]+'!important}',
  'a,a *{color:'+p[4]+'!important;text-decoration:underline!important}','a:visited,a:visited *{color:'+p[5]+'!important}',
  'h1,h2,h3,:is(h1,h2,h3) *{color:'+p[7]+'!important}',p[8],'hr{'+p[9]+'}','img{outline:'+p[10]+'}',
  'button:not(#y2kt),input,select,textarea{color:#000!important;background:#fff!important;text-shadow:none!important}',
  'button:not(#y2kt),input[type=button],input[type=submit]{'+p[11]+'}',
  '#y2kb{position:fixed;top:0;left:0;right:0;z-index:2147483647;height:24px;font:bold 13px/24px '+F+';'+p[12]+'}',
  'html:after{content:"'+(f||p[15])+'";position:fixed;left:0;right:0;bottom:0;z-index:2147483647;height:24px;text-align:center;font:bold 12px/24px '+F+';'+p[13]+'}',
  '#y2kt{position:fixed!important;top:auto!important;left:auto!important;right:10px!important;right:calc(env(safe-area-inset-right,0px) + 10px)!important;bottom:60px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 60px)!important;z-index:2147483647!important;display:block!important;visibility:visible!important;opacity:1!important;transform:none!important;float:none!important;width:auto!important;height:auto!important;min-width:48px!important;min-height:48px!important;max-width:calc(100vw - 24px)!important;margin:0!important;padding:6px 12px!important;font:bold 14px/1.3 '+F+'!important;text-align:left!important;white-space:pre!important;cursor:pointer!important;pointer-events:auto!important;color:#000!important;background:#c0c0c0!important;border:2px outset #fff!important;border-radius:0!important;box-shadow:3px 3px 0 #000!important;text-shadow:none!important;touch-action:manipulation}','#y2kh{position:fixed!important;top:auto!important;left:auto!important;right:10px!important;right:calc(env(safe-area-inset-right,0px) + 10px)!important;bottom:124px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 124px)!important;z-index:2147483647!important;display:block!important;max-width:200px!important;margin:0!important;padding:5px 8px!important;font:bold 13px/1.3 '+F+'!important;white-space:normal!important;pointer-events:none!important;color:#000!important;background:#ffffe1!important;border:1px solid #000!important;box-shadow:2px 2px 0 #000!important;text-shadow:none!important;opacity:1!important}','@media (pointer:coarse),(max-width:700px){#y2kt{bottom:96px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 96px)!important}#y2kh{bottom:160px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 160px)!important}}','@media (prefers-reduced-motion:no-preference){#y2kh{transition:opacity .7s}}',x||''].join('')}
  function ld(){var i=-1;try{i=I.indexOf(localStorage.getItem(K));if(i<0)i=I.indexOf(JSON.parse(localStorage.getItem('y2kify')).theme)}catch(e){}return i<0?1:i}
  function mk(mt,f,x){var t=ld(),sh,st,h,m=d.createElement('marquee'),b=d.createElement('button');
  function ap(){var c=css(t,f,x);try{if(!sh){var s=new CSSStyleSheet();d.adoptedStyleSheets=Array.from(d.adoptedStyleSheets).concat(s);sh=s}sh.replaceSync(c)}catch(e){if(!st){st=d.createElement('style');(d.head||d.documentElement).appendChild(st)}st.textContent=c}
  m.textContent=mt||T[t][14]+E;b.textContent='Y2Kify · '+N[t]+'\nTap for next style ▸';b.setAttribute('aria-label','Y2Kify: change style, now '+N[t]+'. Tap for the next one')}
  try{if(!localStorage.getItem('y2kify-hint')){localStorage.setItem('y2kify-hint','1');h=d.createElement('div');h.id='y2kh';h.setAttribute('aria-hidden','true');h.textContent='Tap here to change the year ▾';setTimeout(function(){if(h){h.style.setProperty('opacity','0','important');setTimeout(function(){h.remove()},900)}},8000)}}catch(e){}
  b.id='y2kt';b.type='button';b.title='Y2Kify: change the year / style';
  b.onclick=function(e){e.preventDefault();e.stopPropagation();if(h)h.remove();t=t>2?0:t+1;try{localStorage.setItem(K,I[t])}catch(x){}ap()};
  ap();return{m:m,b:b,h:h,rm:function(){b.remove();if(h)h.remove();if(sh)d.adoptedStyleSheets=Array.from(d.adoptedStyleSheets).filter(function(x){return x!==sh});if(st)st.remove()}}}

  /* ---- preview-only chrome ---- */
  var embedded = false;
  try { embedded = window.top !== window; } catch (e) { embedded = true; }

  // The top bar here carries two links, so it is a flex row. Its links keep the bar's colour.
  var extra = '#y2kb{display:flex;align-items:center;gap:8px;padding:0 8px}#y2kb a{color:inherit!important;flex:none}#y2kb marquee{flex:1;min-width:0}';
  // Inside the /view/ frame the page has its own bar, so ours is hidden (the style button stays).
  if (embedded) extra += 'body{padding-top:8px!important}#y2kb{display:none!important}';

  var ui = mk(
    '~*~ Preview only ~*~ Logins, banks, Google and Instagram will not work through this ~*~ The real site is still theirs ~*~',
    'Y2KIFY PREVIEW \\2022 logins will not work here \\2022 under construction',
    extra
  );

  var bar = d.createElement('div');
  bar.id = 'y2kb';
  var home = d.createElement('a');
  home.href = 'https://y2kify.com/#try';
  home.target = '_top';
  home.rel = 'noopener';
  home.textContent = 'Y2Kify';
  var again = d.createElement('a');
  again.href = 'https://y2kify.com/#try';
  again.target = '_top';
  again.rel = 'noopener';
  again.textContent = 'try another';
  bar.appendChild(home);
  bar.appendChild(ui.m);
  bar.appendChild(again);
  var root = d.documentElement || d.body;
  if (!embedded) root.appendChild(bar);
  root.appendChild(ui.b);
  if (ui.h) root.appendChild(ui.h);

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
    if (a.closest && a.closest('#y2kb')) return;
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
