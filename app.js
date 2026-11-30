/* Y2Kify landing page script. Plain JS, no dependencies.
 * Builds the before/after demo, labels the big install button and picks the
 * install path for your browser, wires the bookmarklet and Shortcut buttons,
 * runs the "try a site" preview box, and runs the hit counter. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ---------- switches ---------- */
  // Flip to true to show the live "partying like it's 2003" counter under the big button.
  const SHOW_PUBLIC_COUNTER = false;

  /* ---------- anonymous counts (no cookies, no IDs, no URLs) ---------- */
  // Each event adds 1 to a public counter at abacus.jasoncameron.dev. Nothing about
  // you is stored or sent: no cookie, no ID, no referrer, no page address.
  const COUNTER = 'https://abacus.jasoncameron.dev/';
  const NS = 'y2kify-live';
  const day = (() => {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date()); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  })();
  const count = key => {
    try {
      fetch(COUNTER + 'hit/' + NS + '/' + key, { credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', keepalive: true }).catch(() => {});
    } catch (e) { /* offline or blocked: fine */ }
  };
  const once = (flag, fn) => {
    try { if (sessionStorage.getItem(flag)) return; sessionStorage.setItem(flag, '1'); } catch (e) { /* private mode */ }
    fn();
  };
  const local = /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname) || location.protocol === 'file:';
  if (!local) once('y2k-visit', () => { count('visits'); count('visits-' + day); });
  document.addEventListener('click', e => {
    if (local) return;
    const a = e.target.closest && e.target.closest('a[href$=".zip"]');
    if (a) { count('downloads'); count('downloads-' + day); }
    const c = e.target.closest && e.target.closest('.copy-btn, .bm-link');
    if (c) once('y2k-bmcopy', () => count('bm-copies'));
  }, true);

  /* ---------- before / after demo ---------- */
  const tpl = $('#demo-tpl');
  const before = $('#demo-before');
  const after = $('#demo-after');
  if (tpl && before && after) {
    before.appendChild(tpl.content.cloneNode(true));
    after.appendChild(tpl.content.cloneNode(true));
  }
  $$('.themebar button').forEach(btn => btn.addEventListener('click', () => {
    after.className = 'demo t-' + btn.dataset.theme;
    $('#demo-label').textContent = btn.textContent;
    $$('.themebar button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
  }));

  /* ---------- which browser is this? ---------- */
  function detect() {
    const ua = navigator.userAgent || '';
    const uad = navigator.userAgentData;
    const brands = uad && uad.brands ? uad.brands.map(b => b.brand).join(' ') : '';
    const ipadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    // Every iOS/iPadOS browser is WebKit underneath, so they all get the Safari path.
    if (/iPhone|iPad|iPod/.test(ua) || ipadOS) return 'ios';
    if (/Android/i.test(ua)) return 'android';
    if (/Firefox\//.test(ua)) return 'firefox';
    if (/Chrome\/|Chromium\//.test(ua) || /Chromium|Chrome|Edge|Opera|Brave/i.test(brands)) return 'chromium';
    if (/Safari\//.test(ua)) return 'safari';
    return 'unknown';
  }
  // Fill these in once the store listings are live; the big button then goes straight there.
  const STORE_URL = { chrome: '', edge: '', firefox: '' };
  const isEdge = /\bEdg(e|A|iOS)?\//.test(navigator.userAgent || '');
  const CTA = {
    chromium: isEdge ? ['Add to Edge', 'edge'] : ['Add to Chrome', 'chrome'],
    firefox: ['Add to Firefox', 'firefox']
  };
  const LABEL = {
    chromium: "Looks like you're on a Chrome-style browser.",
    firefox: "Looks like you're on Firefox.",
    safari: "Looks like you're on Safari. Safari gets a one-time bookmark.",
    ios: "Looks like you're on an iPhone or iPad. Paste a link below to try it with no install, or add a Shortcut for every Safari page.",
    android: "Looks like you're on Android. You get a one-time bookmark.",
    unknown: "Couldn't tell your browser, so here's the bookmark button. It works nearly everywhere."
  };
  const kind = detect();
  if (kind === 'ios') { document.title = 'Y2Kify'; document.documentElement.classList.add('is-ios'); }
  const cta = $('#cta');
  if (cta && $('#primary')) {
  const store = CTA[kind] && STORE_URL[CTA[kind][1]];
  if (kind === 'ios') {
    // On iPhone the paste-a-link box is the main action; keep the Chrome mega
    // button for desktop and hide it here so it does not sit above the box.
    $('#detected').textContent = LABEL.ios;
    const src = document.getElementById('path-ios');
    if (src) {
      const copy = src.cloneNode(true);
      copy.removeAttribute('id');
      copy.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
      const box = copy.querySelector('.try');
      if (box) box.id = 'try';
      const sc = copy.querySelector('.shortcut-block');
      if (sc) sc.id = 'iphone-shortcut';
      src.querySelectorAll('#try, #try-url, #iphone-shortcut').forEach(el => el.removeAttribute('id'));
      $('#primary').append(copy);
    }
  } else if (CTA[kind]) {
    cta.innerHTML = CTA[kind][0] + ' &mdash; it\'s free<small>one click &middot; on by default</small>';
    if (store) { cta.href = store; cta.rel = 'noopener'; }
  } else {
    cta.innerHTML = 'Get the Y2Kify bookmark &mdash; it\'s free<small>takes about 30 seconds</small>';
    const s1 = $('.s1'); if (s1) s1.textContent = 'Hit the big button up top and follow the picture steps. One time only.';
    $('#cta-sub').textContent = 'Safari and phones use a bookmark instead of an extension. Pictures below.';
  }
  const primaryId = { safari: 'path-safari', ios: 'path-ios', android: 'path-android', unknown: 'path-bookmarklet' }[kind];
  const primary = $('#primary');
  $('#detected').textContent = LABEL[kind];
  if (primaryId) {
    const copy = document.getElementById(primaryId).cloneNode(true);
    copy.removeAttribute('id');
    primary.append(copy);
  } else if (!store) {
    // Desktop Chrome/Edge/Firefox before the store listing exists.
    const o = $('#others');
    primary.innerHTML = '<p><b>The store listing is still being set up,</b> so for now it\'s a quick manual add (about a minute).</p>' +
      '<p class="btnrow"><a class="dl" href="downloads/y2kify-extension.zip" download>Download Y2Kify</a> <a class="dl" href="#others" id="show-steps">Show me the steps</a></p>';
    $('#show-steps').addEventListener('click', () => { o.open = true; const t = document.getElementById(kind === 'firefox' ? 'path-firefox' : 'path-chromium'); if (t) t.classList.add('flash'); });
    cta.addEventListener('click', () => { o.open = true; });
  } else {
    primary.innerHTML = '<p>Your browser will ask to add it. Say yes, and every site turns retro.</p>';
  }

  }

  /* ---------- bookmarklet buttons ---------- */
  const code = window.Y2K_BOOKMARKLET || '';
  const msg = $('#bm-msg');
  const say = t => { if (msg) msg.textContent = t; };
  $$('.bm-link').forEach(a => {
    a.setAttribute('href', code);          // set via DOM so the browser keeps it as a bookmarkable javascript: URL
    a.addEventListener('click', e => {
      e.preventDefault();                   // don't run it on this page by accident
      say('Drag that button to your bookmarks bar (on a phone, use the copy steps instead).');
    });
  });
  $$('.codebox').forEach(t => { t.value = code; });
  $$('.show-code').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const box = a.closest('.path').querySelector('.codebox');
    box.hidden = false;
    box.scrollIntoView({ block: 'center' });
  }));
  // Leave nothing selected: if text stays selected, Safari's Share/menus act on that
  // text (a text share sheet with no "Add Bookmark") instead of on the page.
  const unselect = () => {
    try { const s = window.getSelection && getSelection(); if (s) s.removeAllRanges(); } catch (e) { /* ignore */ }
    const a = document.activeElement;
    if (a && a !== document.body && a.blur) a.blur();
  };
  $$('.codebox').forEach(t => t.addEventListener('blur', unselect));
  // Clipboard only. Never navigator.share: that opens a text share sheet.
  async function copyCode() {
    let ok = false;
    try { await navigator.clipboard.writeText(code); ok = true; } catch (e) { /* try the old way */ }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = code;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0;font-size:16px';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, code.length);
        ok = document.execCommand('copy');
        ta.remove();
      } catch (e) { ok = false; }
    }
    unselect();
    return ok;
  }
  $$('.copy-btn').forEach(btn => btn.addEventListener('click', async () => {
    const ok = await copyCode();
    const path = btn.closest('.path');
    if (ok) {
      if (!btn.dataset.label) btn.dataset.label = btn.textContent;
      btn.textContent = btn.classList.contains('ios-copy') ? '\u2714 Copied! Now step 2' : 'Copied!';
      btn.classList.add('copied');
      say('Copied. Now paste it into a bookmark\'s address field (steps above).');
      if (!btn.classList.contains('ios-copy')) setTimeout(() => { btn.textContent = btn.dataset.label; btn.classList.remove('copied'); }, 2500);
    } else {
      const box = path && path.querySelector('.codebox');
      if (box) box.hidden = false;
      say('Your phone blocked auto-copy. Press and hold the code box, Select All, Copy.');
    }
    // iPhone: park the 4 steps at the very top so they stay readable above Safari's menus and sheets.
    const block = btn.closest('.ios-block');
    if (block) {
      const y = window.scrollY + block.getBoundingClientRect().top - 6;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  }));

  /* ---------- placeholder purchase links ---------- */
  $$('a[href$="PLACEHOLDER"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    say('This button is a placeholder. Checkout and tips are not open yet.');
  }));

  /* ---------- folds: open on desktop, tucked away on phones ---------- */
  if (window.matchMedia && matchMedia('(min-width: 761px)').matches) {
    $$('details[data-desktop-open]').forEach(d => { d.open = true; });
  }
  // nav links into a closed fold open it
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', () => {
    const t = document.getElementById(a.getAttribute('href').slice(1));
    if (!t) return;
    const d = (t.tagName === 'DETAILS' ? t : t.closest('details')) || t.querySelector('details.fold, details.morebox, details');
    if (d) d.open = true;
  }));

  /* ---------- public live counter (hidden until SHOW_PUBLIC_COUNTER) ---------- */
  const party = $('#party');
  if (party && SHOW_PUBLIC_COUNTER) {
    const keys = ['dau-ext-', 'dau-userscript-', 'bm-taps-'].map(k => k + day);
    Promise.all(keys.map(k => fetch(COUNTER + 'get/' + NS + '/' + k, { credentials: 'omit', referrerPolicy: 'no-referrer' })
      .then(r => (r.ok ? r.json() : { value: 0 })).then(j => Math.max(0, j.value || 0)).catch(() => 0)))
      .then(vals => {
        const n = vals.reduce((a, b) => a + b, 0);
        if (n < 1) return;
        $('#party-n').textContent = n.toLocaleString('en-US');
        party.hidden = false;
      });
  }

  /* ---------- shortcut copy + iCloud add button ---------- */
  const shortcutCode = window.Y2K_SHORTCUT || '';
  const icloud = window.Y2K_ICLOUD_SHORTCUT || '';
  $$('.icloud-add').forEach(a => {
    if (icloud) { a.href = icloud; a.hidden = false; }
    else { a.hidden = true; a.removeAttribute('href'); }
  });
  async function copyText(text) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { /* try the old way */ }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0;font-size:16px';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        ok = document.execCommand('copy');
        ta.remove();
      } catch (e) { ok = false; }
    }
    unselect();
    return ok;
  }
  $$('.copy-shortcut').forEach(btn => btn.addEventListener('click', async () => {
    const ok = await copyText(shortcutCode);
    const box = btn.closest('.path, .ios-block, .shortcut-block, body') && (btn.closest('.path') || btn.closest('.shortcut-block') || document).querySelector('.shortcut-code');
    if (ok) {
      if (!btn.dataset.label) btn.dataset.label = btn.textContent;
      btn.textContent = '\u2714 Copied! Now step 4';
      btn.classList.add('copied');
      say('Copied. In Shortcuts, tap the code box, Select All, then Paste.');
    } else {
      if (box) box.hidden = false;
      say('Auto-copy was blocked. Press and hold the code box, Select All, Copy.');
    }
    const block = btn.closest('.shortcut-block') || btn.closest('.ios-block');
    if (block) {
      const y = window.scrollY + block.getBoundingClientRect().top - 6;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  }));
  $$('.show-shortcut-code').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const box = (a.closest('.path') || a.closest('.shortcut-block') || document).querySelector('.shortcut-code');
    if (box) { box.hidden = false; box.scrollIntoView({ block: 'center' }); }
  }));
  $$('.shortcut-code').forEach(t => { t.value = shortcutCode; });

  /* ---------- try-a-site box and /view/ preview ---------- */
  function proxyOrigin() {
    if (window.Y2K_PROXY) return String(window.Y2K_PROXY).replace(/\/$/, '');
    if (local) return 'http://127.0.0.1:8787';
    return '';
  }
  function looksPrivate(host) {
    const h = String(host || '').replace(/^\[|\]$/g, '').toLowerCase().replace(/\.+$/, '');
    if (!h || h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) return true;
    if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(h)) return true;
    const m = h.match(/^172\.(\d+)\./);
    if (m && +m[1] >= 16 && +m[1] <= 31) return true;
    if (/^\d+$/.test(h)) return true;
    if (h.includes(':') && (h === '::1' || h.startsWith('fe80:') || h.startsWith('fc') || h.startsWith('fd'))) return true;
    return false;
  }
  function normalizeTarget(raw) {
    let s = (raw || '').trim();
    if (!s) return { error: 'Paste a website address first.' };
    if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = 'https://' + s;
    let u;
    try { u = new URL(s); } catch (e) { return { error: 'That does not look like a web address.' }; }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return { error: 'Only http and https addresses work here.' };
    if (looksPrivate(u.hostname)) return { error: 'That address is not a public website.' };
    return { url: u.href };
  }
  function viewUrl(url) {
    return '/view/?u=' + encodeURIComponent(url);
  }
  $$('.try-form').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = form.querySelector('input[name="u"], #try-url');
      const got = normalizeTarget(input && input.value);
      const err = form.querySelector('.try-err') || (form.parentElement && form.parentElement.querySelector('.try-err')) || $('#view-msg');
      const show = (m) => { if (err) { err.textContent = m; err.hidden = false; } say(m); };
      if (got.error) { show(got.error); return; }
      if (!proxyOrigin()) {
        show('The preview server is not live yet. Use the extension, Shortcut, or bookmark instead.');
        return;
      }
      location.href = viewUrl(got.url);
    });
  });
  $$('.try-ex a[data-url]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    if (!proxyOrigin()) {
      say('The preview server is not live yet. Use the extension, Shortcut, or bookmark instead.');
      return;
    }
    location.href = viewUrl(a.getAttribute('data-url'));
  }));

  const frame = $('#view-frame');
  if (frame) {
    const raw = new URLSearchParams(location.search).get('u') || '';
    const input = $('#try-url');
    if (input && raw) input.value = raw;
    const origin = proxyOrigin();
    const info = $('#view-msg');
    const got = raw ? normalizeTarget(raw) : { error: 'Paste a website address above to preview it.' };
    if (!origin) {
      if (info) { info.hidden = false; info.textContent = 'The preview server is not live yet.'; }
    } else if (got.error) {
      if (info) { info.hidden = false; info.textContent = got.error; }
    } else {
      frame.src = origin + '/?u=' + encodeURIComponent(got.url);
      frame.hidden = false;
    }
  }

  /* ---------- hit counter (local to your browser) ---------- */
  let n = 1;
  try {
    n = (parseInt(localStorage.getItem('y2k-hits') || '0', 10) || 0) + 1;
    localStorage.setItem('y2k-hits', String(n));
  } catch (e) { /* private mode: static number */ }
  if ($('#counter')) $('#counter').textContent = String(3141 + n).padStart(6, '0');
})();
