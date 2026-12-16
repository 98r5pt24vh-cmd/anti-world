/* Content: sketches of the section, mounted in the real page in place of the current plate. Five producers, two kinds of
   videos (type beats, tutorials) that are never mixed. Each sketch is a function (root) -> { layout(), on(), off(), stop() }.
   The switch (1 to 7) is a tool, not part of the design. This file is made by build.mjs from the parts in src/. */
(() => {
const W = window, D = document, AW = W.__aw, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
const aw = $('#aw'), plate = $('.p-content'); if (!plate || !AW) return;
const CALM = W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), now = () => performance.now();
const el = (t, c, h) => { const e = D.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const M3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], YEAR = new Date().getFullYear();
const day = d => { const [y, m, k] = d.split('-').map(Number); return `${M3[m - 1]} ${k}${y === YEAR ? '' : ', ' + y}`; };
const NEW = (a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0);
const DPR = Math.min(2, W.devicePixelRatio || 1);

/* ---------- the videos ---------- */
const DN = { NRGY: '+NRGY', REN: 'ren' }, dn = n => DN[n] || n, nm = n => (n === 'REN' ? '<span class="keep">ren</span>' : `<span>${dn(n)}</span>`);
const ALL = CX.videos.slice().sort(NEW), BY = Object.fromEntries(ALL.map(v => [v.id, v])), BEATS = ALL.filter(v => v.k === 'beat'), TUTOS = ALL.filter(v => v.k === 'tuto');
const KIND = { beat: 'Type beats', tuto: 'Tutorials' }, ONE = { beat: 'Type beat', tuto: 'Tutorial' };
/* a producer may have several channels (a second one for his tutorials): his videos are put together */
const FIRST = ['XT'];   /* the one who makes both kinds opens every page */
const PR = CX.channels.filter((c, i, L) => L.findIndex(x => x.by === c.by) === i).map(c => { const v = ALL.filter(x => x.by === c.by); return { by: c.by, url: c.url, v, beat: v.filter(x => x.k === 'beat'), tuto: v.filter(x => x.k === 'tuto') }; }).sort((a, b) => FIRST.includes(b.by) - FIRST.includes(a.by));
/* the tutorials always come first: above, or on the left */
const has = p => ['tuto', 'beat'].filter(k => p[k].length);
/* the title of a tutorial in full, without what YouTube titles carry around it */
const full = v => (v.k === 'beat' ? v.n : v.t.replace(/\s+/g, ' ').replace(/\[[^\]]*\]|\([^)]*\)|‡|!+(?=[\s(]|$)/g, '').replace(/\s*\|.*$/, '').replace(/(\btutorial)\b.*$/i, '$1').replace(/[“”"‘’]+/g, '').replace(/\s+/g, ' ').trim());
/* what the video is, worked out the same way for everyone: "slayr + vax type beat", "destroy lonely remake", "melodic beats tutorial" */
const sub = v => {
  const t = v.t.replace(/\s+/g, ' ').replace(/^\s*((\[[^\]]*\]|\([^)]*\))\s*)+/, '').replace(/‡|!+(?=[\s(]|$)/g, '').trim().replace(/^HARD /i, ''), by = /(?:[”"’']{1,2}|^how \S+) by (.+?) was made/i.exec(t), to = /^how to make (.+?) for /i.exec(t);
  return (by ? by[1] + ' remake' : to ? to[1] + ' tutorial' : v.k === 'tuto' ? 'tutorial' : t.replace(/\s*-?\s*["“].*$/, '')).toLowerCase();
};
const meta = v => `${dn(v.by)} · ${day(v.d)}`;
const AT = W.CXP || '', src = v => `${AT}img/${v.id}.jpg`, sqr = v => (v.sq ? `${AT}sq/${v.id}.jpg` : src(v)), pict = v => (v.k === 'tuto' ? src(v) : sqr(v)), small = v => `${AT}sm/${v.id}.jpg`;

/* ---------- signs ---------- */
const PLAYI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.1v13.8a1 1 0 0 0 1.5.86l11-6.9a1 1 0 0 0 0-1.7l-11-6.9A1 1 0 0 0 8 5.1z"/></svg>';
const XI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="st" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
const CROSS = '<svg viewBox="0 0 956 2340" aria-hidden="true"><rect x="320" y="0" width="316" height="2340"/><rect x="0" y="250" width="956" height="340"/><rect x="0" y="1750" width="956" height="340"/></svg>';
/* the platform's mark: one per channel, so a member who is on another platform gets that platform's mark */
const MARK = { youtube: { name: 'YouTube', w: 24, h: 17, red: '#f03', body: 'M23.5 2.69A3.02 3.02 0 0 0 21.38.55C19.5.05 12 .05 12 .05s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 2.69C0 4.57 0 8.5 0 8.5s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 12.43 24 8.5 24 8.5s0-3.93-.5-5.81z', play: 'M9.55 12.07V4.93L15.82 8.5z' } };
const markOf = by => MARK[(CX.channels.find(c => c.by === by) || {}).platform || 'youtube'];
const svgOf = m => `<svg class="yl" viewBox="0 0 ${m.w} ${m.h}" role="img" aria-label="${m.name}"><path fill="${m.red}" d="${m.body}"/><path fill="#fff" d="${m.play}"/></svg>`;
const mark = by => svgOf(markOf(by)), marks = L => [...new Set(L.map(v => markOf(v.by)))].map(svgOf).join('');
const markLink = p => `<a class="yla" href="${p.url}" target="_blank" rel="noopener" aria-label="${dn(p.by)} on ${markOf(p.by).name}">${mark(p.by)}</a>`;
/* a tutorial and a type beat never look the same: the tutorial's label is filled, the type beat's is an outline */
const tag = v => `<span class="tg ${v.k}">${ONE[v.k]}</span>`;
const line = v => `<span class="nmr ln">${mark(v.by)}<b>${dn(v.by)}</b><em>${day(v.d)}</em></span>`;

/* closes a video: round, white, on the upper right corner of the picture, clear of the player's own buttons */
const XB = `<button type="button" class="xb" aria-label="Close the video">${XI}</button>`;

/* ---------- pictures: loaded once, decoded ahead ---------- */
const PIC = {};
const pic = (u, then) => {
  let p = PIC[u]; if (!p) { p = PIC[u] = { im: new Image(), w: [] }; p.im.decoding = 'async'; p.im.onload = () => { const w = p.w; p.w = null; w.forEach(f => f(p.im)); }; p.im.src = u; }
  if (then) { if (p.w) p.w.push(then); else then(p.im); }
};
/* the same, once the browser has decoded it off the main thread: drawing it then costs nothing */
const ready = (u, then) => pic(u, im => { const f = () => then(im); im.decode ? im.decode().then(f, f) : f(); });
/* a picture reduced to a soft wash of its colours, on a tiny canvas the browser stretches */
const STEP = [[96, 54], [32, 18], [10, 6], [20, 12], [40, 23], [80, 46], [160, 92]].map(([w, h]) => { const c = D.createElement('canvas'); c.width = w; c.height = h; return c; });
function soft(cv, im) {
  const a = im.naturalWidth, b = im.naturalHeight, k = Math.max(96 / a, 54 / b);
  let x = STEP[0].getContext('2d'); x.drawImage(im, (96 - a * k) / 2, (54 - b * k) / 2, a * k, b * k);
  for (let i = 1; i < STEP.length; i++) {
    const { width: w, height: h } = STEP[i], d = i > 2 ? w / STEP[i - 1].width * .5 : 0; x = STEP[i].getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    let n = 0; for (const a1 of d ? [-1, 0, 1] : [0]) for (const b1 of d ? [-1, 0, 1] : [0]) { n++; x.globalAlpha = 1 / n; x.drawImage(STEP[i - 1], a1 * d - d, b1 * d - d, w + 2 * d, h + 2 * d); } x.globalAlpha = 1;
  }
  cv.width = 160; cv.height = 92; cv.getContext('2d').drawImage(STEP[6], 0, 0);
}

/* how light a picture is at its top and at its foot (0 to 1): what is written over it needs a deeper shade on a light one */
const LUM = {};
function light(u, im) {
  if (LUM[u]) return LUM[u]; const c = STEP[1], x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 32, 18); const d = x.getImageData(0, 0, 32, 18).data;
  const m = (a, b) => { let t = 0, n = 0; for (let r = a; r < b; r++) for (let k = 0; k < 22; k++) { const i = (r * 32 + k) * 4; t += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; n++; } return t / n / 255; }; return LUM[u] = [m(0, 6), m(10, 18)];
}
/* a picture blown up and out of focus, still itself: cut to the shape w:h, halved n times and doubled back */
const BT = [];
function blur(cv, im, w, h, n, fy = .3) {
  const T = (i, a, b) => { const c = BT[i] || (BT[i] = D.createElement('canvas')); c.width = Math.max(2, Math.round(a)); c.height = Math.max(2, Math.round(b)); const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; return [c, x]; };
  const iw = im.naturalWidth, ih = im.naturalHeight, s = Math.max(w / iw, h / ih); let [c, x] = T(0, w, h); x.drawImage(im, (w - iw * s) / 2, (h - ih * s) * fy, iw * s, ih * s);
  for (let i = 1; i <= n; i++) { const [c2, x2] = T(i, w / (1 << i), h / (1 << i)); x2.drawImage(c, 0, 0, c2.width, c2.height); c = c2; }
  for (let i = n - 1; i >= 0; i--) { const [c2, x2] = T(20 + i, w / (1 << i), h / (1 << i)), W2 = c2.width, H2 = c2.height; let k = 0; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { k++; x2.globalAlpha = 1 / k; x2.drawImage(c, a - 1, b - 1, W2 + 2, H2 + 2); } x2.globalAlpha = 1; c = c2; }
  cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0);
}
/* the window behind the page: the picture one is looking at, very large and blurred. One for the whole window, or one for
   each side. Each is drawn once on a small canvas and only fades */
let BK = null;
function Back() {
  if (!BK) { BK = el('div', 'bk', '<div><canvas></canvas><canvas></canvas></div><div><canvas></canvas><canvas></canvas></div>'); $('#ws').after(BK); }
  const S = [...BK.children].map(e => ({ c: [...e.children], k: 0, v: null, t: 0 }));
  const put = (i, v, w, h, n) => { const s = S[i]; if (s.v === v) return; const first = !s.v; s.v = v; clearTimeout(s.t); s.t = setTimeout(draw, first ? 0 : 160, s, v, w, h, n); };
  const draw = (s, v, w, h, n) => { ready(sqr(v), im => { if (s.v !== v) return; s.k = 1 - s.k; const a = s.c[s.k]; blur(a, im, w, h, n, .26); const l = light(v.id + '/b', im); a.style.setProperty('--o', clamp(.7 - (l[0] + l[1]) * .29, .15, .68).toFixed(2)); a.classList.add('on'); s.c[1 - s.k].classList.remove('on'); }); };
  return { full(v) { BK.classList.remove('two'); put(0, v, 320, 190, 4); }, side(i, v) { BK.classList.add('two'); put(i, v, 240, 240, 3); }, on() { BK.classList.add('on'); }, off() { BK.classList.remove('on'); S.forEach(s => { s.v = null; clearTimeout(s.t); s.c.forEach(c => c.classList.remove('on')); }); } };
}

/* ---------- playing ---------- */
const frame = v => `<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1" title="${esc(v.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
/* a video and a beat never sound together */
function hush() { if (AW.SP && AW.SP.open) AW.spClose(true); if (AW.S.show) AW.stopShow(); if (AW.playing) $('#pl').click(); }
/* a 16:9 screen: a type beat's cover as a square on its own colours, a tutorial's picture over all of it; the video plays in it */
function Screen(host, o = {}) {
  host.classList.add('cxscreen'); host.innerHTML = `<canvas></canvas><img alt="" decoding="async"><button type="button" class="sn-p" aria-label="Play">${PLAYI}</button>`;
  const cv = $('canvas', host), im = $('img', host), b = $('.sn-p', host); let cur = null, live = null, box = null;
  const A = {
    get live() { return live; }, get cur() { return cur; },
    show(v) { if (live || v === cur) return; cur = v; im.className = v.k === 'tuto' ? 'wide' : ''; im.src = pict(v); b.setAttribute('aria-label', 'Play: ' + v.t); ready(pict(v), p => { if (cur === v) soft(cv, p); }); if (o.change) o.change(); },
    /* the picture leaves on the left and the next one comes from the right */
    slide(v, still) {
      if (live || v === cur) return; const was = cur; ready(pict(v), () => {
        if (live || cur !== was || (still && !still())) return; const w = host.clientWidth, g = el('div', 'cxscreen-g'), c = D.createElement('canvas'), T = { duration: 800, easing: 'cubic-bezier(.3,.75,.15,1)' }; c.width = cv.width; c.height = cv.height; if (cv.width && cv.height) c.getContext('2d').drawImage(cv, 0, 0);
        g.append(c, im.cloneNode()); host.insertBefore(g, b); A.show(v); g.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-w}px)` }], { ...T, fill: 'forwards' }).onfinish = () => g.remove(); for (const e of [cv, im]) e.animate([{ translate: `${w}px 0` }, { translate: '0 0' }], T);
      });
    },
    play(v, wait) { A.stop(true); A.show(v); hush(); live = v; box = el('div', 'sn-v'); host.append(box); host.classList.add('live'); const bx = box; setTimeout(() => { if (box === bx) bx.innerHTML = frame(v); }, CALM ? 0 : wait || 0); if (o.change) o.change(); },
    stop(quiet) { if (!live) return; live = null; box.remove(); box = null; host.classList.remove('live'); if (o.change && !quiet) o.change(); }
  };
  host.addEventListener('click', () => { if (!live && cur) { if (o.play) o.play(cur); else A.play(cur); } });
  return A;
}
/* a video on a panel laid over the page, beside what was clicked: everything around it stays alive */
function Panel(root, done) {
  let e = null, v = null;
  const A = {
    get v() { return v; },
    open(x, at) {
      const first = !e; if (e) e.remove(); hush(); v = x; const R = root.getBoundingClientRect(), PH = R.width < 700, w = PH ? R.width - 16 : Math.min(R.width * .54, 920, (R.height - 110) * 16 / 9), h = w * 9 / 16 + 62;
      e = el('div', 'pn' + (first ? ' in' : ''), `<header>${tag(x)}<h3>${esc(full(x))}</h3>${line(x)}</header><div>${frame(x)}</div>${XB}`);
      const L = at ? at.left - R.left + at.width / 2 : R.width / 2, T = at ? at.top - R.top + at.height / 2 : R.height / 2; e.style.width = w + 'px';
      e.style.left = clamp(L - w / 2, PH ? 8 : 20, R.width - w - (PH ? 8 : 20)) + 'px'; e.style.top = clamp(T - h / 2, 22, Math.max(22, R.height - h - 14)) + 'px'; root.append(e); $('.xb', e).onclick = () => A.close();
    },
    close() { if (!e) return; e.remove(); e = null; v = null; if (done) done(); }
  };
  return A;
}

/* a list longer than its frame: the wheel moves it whichever way it lies, its edge fades where there is more */
function rail(g, flat) {
  let to = 0, raf = 0, last = 0; const max = () => (flat() ? g.scrollWidth - g.clientWidth : g.scrollHeight - g.clientHeight), pos = () => (flat() ? g.scrollLeft : g.scrollTop);
  const edge = () => { const m = max(), p = pos(); g.classList.toggle('flat', flat()); g.classList.toggle('more', m > 4 && p < m - 4); g.classList.toggle('less', m > 4 && p > 4); };
  const step = t => { raf = 0; const p = pos(), z = to - p; if (Math.abs(z) < 1) return; const e = 1 - Math.exp(-Math.min(50, Math.max(8, t - last)) / 60); last = t; const q = p + (Math.abs(z * e) < 1 ? Math.sign(z) : z * e); if (flat()) g.scrollLeft = q; else g.scrollTop = q; raf = requestAnimationFrame(step); };
  const go = v => { to = clamp(v, 0, max()); if (CALM) { if (flat()) g.scrollLeft = to; else g.scrollTop = to; return; } if (!raf) { last = now(); raf = requestAnimationFrame(step); } };
  g.addEventListener('wheel', e => { if (!flat() || Math.abs(e.deltaY) < Math.abs(e.deltaX) || max() < 4) return; e.preventDefault(); if (!raf) to = pos(); go(to + e.deltaY); }, { passive: false });
  g.addEventListener('scroll', () => { g._s = now(); edge(); }, { passive: true });
  return { edge, busy: () => now() - (g._s || 0) < 140, reset() { cancelAnimationFrame(raf); raf = 0; to = 0; g.scrollLeft = g.scrollTop = 0; requestAnimationFrame(edge); }, show(b) { if (!b) return; const G = g.getBoundingClientRect(), Q = b.getBoundingClientRect(), a = flat() ? Q.left - G.left + g.scrollLeft : Q.top - G.top + g.scrollTop, w = flat() ? b.offsetWidth : b.offsetHeight, W2 = flat() ? g.clientWidth : g.clientHeight, p = pos(); if (a < p + 4 || a + w > p + W2 - 4) go(a - (W2 - w) / 2); } };
}

let PT = 'mouse'; D.addEventListener('pointerdown', e => { PT = e.pointerType || 'mouse'; }, true);   /* a finger has no hover: its first tap looks, its second plays */
const phone = root => { const p = root.clientWidth < 700; root.classList.toggle('ph', p); return p; };
const isOn = () => AW.S.i === AW.CONTI;
const V = {};

/* ---------- 1: a line for each producer, and in two columns what he makes: a card for his tutorials, a card for his
   type beats, with their pictures, seen before anything is opened. A card opens his line on that kind; the other card stays
   beside it. Behind each line, a piece of its cover, far out of focus, and it follows the video one looks at ---------- */
V[1] = root => {
  const ac = el('div', 'ac'), RS = []; root.append(ac); let at = 0, born = 0, WD = 0, HT = 0, PH = false;
  PR.forEach((p, i) => {
    const K = has(p), card = k => (p[k].length ? `<button type="button" class="ac-c ${k}" data-k="${k}"><b>${KIND[k]}</b><span>${p[k].slice(0, k === 'beat' ? 4 : 3).map(v => `<img src="${small(v)}" alt="" decoding="async">`).join('')}</span></button>` : '<s></s>');
    const d = el('section', 'ac-r', `<div class="ac-l"><canvas></canvas><canvas></canvas></div><div class="ac-h"><button type="button" class="ac-o" aria-label="${dn(p.by)}"></button><h2 class="nmr">${mark(p.by)}${nm(p.by)}</h2>${card('tuto')}${card('beat')}</div>
      <div class="ac-b"><div class="ac-sw"><div class="ac-s"></div>${XB}</div><div class="ac-w"><div class="ac-n"><h3></h3><p class="mt"></p></div><div class="ac-g"></div></div></div>`);
    ac.append(d); const o = { d, p, k: null, h: $('.ac-n h3', d), q: $('.ac-n p', d), g: $('.ac-g', d), cv: $$('.ac-l canvas', d), ck: 0, lv: null, lt: 0 }; RS.push(o);
    o.lit = v => { if (o.lv === v) return; const first = !o.lv; o.lv = v; clearTimeout(o.lt); o.lt = setTimeout(() => ready(pict(v), im => { if (o.lv !== v) return; o.ck = 1 - o.ck; const a = o.cv[o.ck], l = light(v.id + '/l', im); blur(a, im, 256, 144, 4, .3); a.style.setProperty('--o', clamp(.52 - (l[0] + l[1]) * .16, .24, .5).toFixed(2)); a.classList.add('on'); o.cv[1 - o.ck].classList.remove('on'); }), first ? 0 : 130); };
    o.sc = Screen($('.ac-s', d), { change: () => tell(o) });
    o.kind = k => { if (o.k === k) return; o.k = k; o.sc.stop(true); o.g.className = 'ac-g ' + k;
      o.g.innerHTML = p[k].map(v => `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><img src="${small(v)}" alt="" decoding="async" loading="lazy">${k === 'beat' ? `<h3>${esc(v.n)}</h3>` : ''}</button>`).join('');
      $$('.ac-c', d).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k))); o.g.classList.toggle('few', p[k].length < 9); o.sc.show(p[k][0]); tell(o); o.rl.reset(); o.d.classList.remove('sw'); void o.d.offsetWidth; o.d.classList.add('sw'); };
    o.rl = rail(o.g, () => PH || (o.k === 'beat' && WD > 1180)); o.kind(K[0]);
    const open = () => { if (at === i) return false; RS[at].sc.stop(); at = i; born = now(); place(); return true; };
    $('.ac-o', d).onclick = () => { if (!open()) o.sc.stop(); }; $$('.ac-c', d).forEach(b => { b.onclick = () => { open(); o.kind(b.dataset.k); }; });
    $('.xb', d).onclick = () => o.sc.stop();
    const of = e => { const b = e.target.closest('button'); return b && BY[b.dataset.id]; };
    o.g.addEventListener('pointerover', e => { const v = of(e); if (v && e.pointerType !== 'touch' && !o.sc.live && !o.rl.busy() && now() - born > 700) o.sc.show(v); }); o.g.addEventListener('click', e => { const v = of(e); if (v) o.sc.play(v); });
  });
  function tell(o) { const v = o.sc.live || o.sc.cur; if (!v) return; o.lit(v); o.d.classList.toggle('live', !!o.sc.live); o.h.textContent = full(v); o.q.textContent = `${v.k === 'tuto' ? 'Tutorial' : sub(v)} · ${day(v.d)}`; $$('button', o.g).forEach(b => b.classList.toggle('on', b.dataset.id === v.id)); }
  function place() {
    const n = RS.length, G = PH ? 7 : 9, ch = PH ? 54 : Math.round(clamp(HT * .118, 58, 96)), fh = HT - (n - 1) * (ch + G); let y = 0; ac.style.setProperty('--ch', ch + 'px'); ac.style.setProperty('--fh', fh + 'px'); const lh = Math.max(WD * 9 / 16, fh * 1.1), lw = lh * 16 / 9; ac.style.setProperty('--lw', lw + 'px'); ac.style.setProperty('--lh', lh + 'px'); ac.style.setProperty('--shut', (ch / 2 - lh * .4) + 'px'); ac.style.setProperty('--open', clamp(fh / 2 - lh * .4, fh - lh, 0) + 'px');
    RS.forEach((o, i) => { const s = i === at ? fh : ch; o.d.style.transform = `translate3d(0,${y}px,0)`; o.d.style.clipPath = `inset(0px 0px ${fh - s}px 0px round ${PH ? 17 : 24}px)`; o.d.classList.toggle('open', i === at); y += s + G; });
  }
  const stop = () => RS.forEach(o => o.sc.stop());
  return { layout() { WD = root.clientWidth; HT = root.clientHeight; if (!WD) return; PH = phone(root); ac.classList.add('still'); place(); void ac.offsetWidth; ac.classList.remove('still'); RS.forEach(o => o.rl.edge()); }, on() {}, off: stop, stop };
};

/* ---------- 2: the choice of the player, laid out like a page of videos. On the right the screen, and under it, on one line, the
   title, then who and when. On the left his other videos in one column, each with its picture, its title and its date; who
   makes both kinds has their two names above, the tutorials first, and one bar goes from one to the other. Along the bottom
   the five producers. While the pointer is elsewhere the screen goes through his videos by itself ---------- */
V[2] = root => {
  const st = el('div', 'se'), up = el('div', 'se-t'), lo = el('div', 'se-p'), B = Back(), EVERY = 3000; st.append(up, lo); root.append(st); let who = -1, kind = '', hold = 0, wait = 0, over = false, tm = 0, PH = false;
  const d = el('section', 'se-s', `<div class="se-l"><header>${['tuto', 'beat'].map(k => `<button type="button" class="nmr" data-k="${k}">${marks(k === 'beat' ? BEATS : TUTOS)}<span>${KIND[k]}</span></button>`).join('')}<i></i></header><div class="se-g"></div></div><div class="se-r"><div class="se-w"><div class="se-v"></div>${XB}</div><div class="se-n"><h3></h3><p></p></div></div>`); up.append(d);
  const tabs = $$('header button', d), h = $('.se-n h3', d), q = $('.se-n p', d), g = $('.se-g', d), bar = $('header i', d), RL = rail(g, () => PH);
  const mk = () => $$('button', g).forEach(b => { const on = b.dataset.id === (sc.live || sc.cur || {}).id; b.classList.toggle('on', on); if (on && !over) RL.show(b); });
  /* one bar for the two names: it goes from one to the other */
  const under = jump => { const b = tabs.find(x => x.dataset.k === kind); if (!b || !b.offsetWidth) return; bar.style.transition = jump ? 'none' : ''; bar.style.width = b.offsetWidth + 'px'; bar.style.transform = `translate3d(${b.offsetLeft}px,0,0)`; if (jump) { void bar.offsetWidth; bar.style.transition = ''; } };
  /* the title keeps to one line: a long one gets smaller letters */
  const oneline = () => { h.style.fontSize = ''; if (PH) return; const W = h.clientWidth, w = h.scrollWidth; if (w > W + 1) h.style.fontSize = Math.floor(parseFloat(getComputedStyle(h).fontSize) * W / w * 10) / 10 + 'px'; };
  const sc = Screen($('.se-v', d), { change: () => { const v = sc.live || sc.cur; if (!v) return; h.textContent = full(v); oneline(); q.innerHTML = line(v) + (v.k === 'beat' ? `<span>${esc(sub(v))}</span>` : ''); d.classList.toggle('live', !!sc.live); B.full(v); mk(); } });
  lo.innerHTML = PR.map((p, i) => `<button type="button" data-i="${i}" aria-label="${dn(p.by)}"><img src="${sqr(p.v[0])}" alt="" decoding="async"><h3 class="nmr">${mark(p.by)}${nm(p.by)}</h3><span>${has(p).map(k => `<u class="tg ${k}">${KIND[k]}</u>`).join('')}</span></button>`).join('');
  function fill(k) {
    const L = PR[who][k]; kind = k; sc.stop(true); d.className = 'se-s ' + k; tabs.forEach(b => { b.hidden = !PR[who][b.dataset.k].length; b.setAttribute('aria-pressed', String(b.dataset.k === k)); });
    g.innerHTML = L.map(v => `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><span><img src="${small(v)}" alt="" decoding="async" loading="lazy"></span><div><h3>${esc(v.n)}</h3><p>${esc(sub(v))}</p><em>${day(v.d)}</em></div></button>`).join(''); RL.reset(); sc.show(L[0]); mk(); up.classList.remove('in'); void up.offsetWidth; up.classList.add('in'); run(EVERY);
  }
  const two = () => d.classList.toggle('two', has(PR[who]).length > 1);
  function pick(i) { if (i === who) return; who = i; $$('button', lo).forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); fill(has(PR[i])[0]); two(); under(true); }
  const choose = k => { clearTimeout(wait); if (k !== kind) { fill(k); two(); under(); } };
  tabs.forEach(b => { const k = b.dataset.k; b.addEventListener('pointerenter', e => { clearTimeout(wait); if (e.pointerType !== 'touch' && !sc.live) wait = setTimeout(() => choose(k), 130); }); b.addEventListener('pointerleave', () => clearTimeout(wait)); b.onclick = () => choose(k); });
  const of = e => { const b = e.target.closest('button'); return b && BY[b.dataset.id]; };
  g.addEventListener('pointerover', e => { const v = of(e); if (v && e.pointerType !== 'touch' && !sc.live && !RL.busy()) sc.show(v); }); g.addEventListener('click', e => { const v = of(e); if (v) sc.play(v); }); $('.xb', d).onclick = () => sc.stop();
  up.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') over = true; }); up.addEventListener('pointerleave', () => { over = false; run(EVERY); });
  function run(ms) { clearTimeout(tm); if (!CALM) tm = setTimeout(() => { run(EVERY); if (over || sc.live || D.hidden) return; const L = PR[who][kind], w = who, k = kind; if (L.length > 1) sc.slide(L[(L.indexOf(sc.cur) + 1) % L.length], () => who === w && kind === k && !over); }, ms); }
  lo.addEventListener('pointerover', e => { const b = e.target.closest('button'); clearTimeout(hold); if (b && e.pointerType !== 'touch' && !sc.live) hold = setTimeout(() => pick(+b.dataset.i), 70); }); lo.addEventListener('pointerleave', () => clearTimeout(hold));
  lo.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { clearTimeout(hold); pick(+b.dataset.i); } });
  const stop = () => sc.stop();
  return {
    layout() {
      const WD = root.clientWidth; if (!WD) return; PH = phone(root); const HT = st.clientHeight; const u = Math.min(1, HT / 790, Math.max(.6, WD / 1480)); st.style.setProperty('--u', u + 'px');
      /* the screen is 16:9; what is left of the height goes to the five */
      if (!PH) { const tb = 92 * u, low = clamp(HT * .18, 104, 150), vw = Math.min((HT - low - 20 - tb) * 16 / 9, WD * .62); st.style.setProperty('--vw', vw.toFixed(1) + 'px'); st.style.setProperty('--th', (vw * 9 / 16 + tb).toFixed(1) + 'px'); }
      if (who < 0) { pick(0); clearTimeout(tm); } under(true); oneline(); RL.edge();
    },
    on() { B.on(); B.full(sc.cur); run(EVERY); }, off() { clearTimeout(tm); stop(); B.off(); }, stop, pick
  };
};

/* ---------- 3: two floors. Tutorials above, type beats below, each with six of its videos held like a hand of cards. The floor
   the pointer is on takes the height and the hand is dealt in a row, producer by producer: the name stands once, over his
   videos, with a button that says what it does (All 13 tutorials) and a line as long as they are. The row is a list: the wheel
   moves along it; at its end it holds back, and going on with a new, firm scroll leads to the other floor. When one plays,
   the cards go back into a hand beside the video ---------- */
V[3] = root => {
  const st = el('div', 'fl'), FS = [], SIX = 6, MAX = 12, ROW = 20, NEED = 300; root.append(st); let op = -1, born = 0, away = 0, WD = 0, HT = 0, PH = false, CW = 230, CH = 380, GAP = 16;
  const LOOK = { Mb4RijgAQH0: 88, sdmuUM9RPvg: 84 };   /* faces that stand on the right of their picture */
  /* twelve in all, shared between those who make them; what one cannot fill goes to the last who can */
  const share = k => { const P = PR.filter(p => p[k].length), n = P.map(p => Math.min(p[k].length, Math.floor(MAX / P.length))); for (let left = MAX - n.reduce((a, b) => a + b, 0), i = P.length - 1, idle = 0; left > 0 && idle < P.length; i = (i || P.length) - 1) { if (n[i] < P[i][k].length) { n[i]++; left--; idle = 0; } else idle++; } let at = 0; return P.map((p, i) => { const g = { by: p.by, at, n: n[i], all: p[k].length }; at += n[i]; return g; }); };
  const GO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="st" d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const of = (o, who) => PR.find(p => p.by === who)[o.k].slice(0, ROW);
  [['tuto', TUTOS], ['beat', BEATS]].forEach(([k, L], i) => {
    const W2 = PR.filter(p => p[k].length), MG = share(k), M = MG.flatMap(g => PR.find(p => p.by === g.by)[k].slice(0, g.n)), hand = []; for (let t = 0; hand.length < SIX; t++) for (const g of MG) if (t < g.n && hand.length < SIX) hand.push(g.at + t); hand.sort((a, b) => a - b); const d = el('section', 'fl-s ' + k, `<canvas></canvas><canvas></canvas><button type="button" class="fl-o" aria-label="${KIND[k]}"></button><h2 class="nmr">${marks(L)}<span>${KIND[k]}</span></h2>
      <div class="fl-w">${W2.map(p => `<span class="nmr">${nm(p.by)}</span>`).join('')}</div>
      <div class="fl-h">${Array.from({ length: ROW }, (_, n) => `<button type="button" class="fl-c" style="--n:${n}"><span><img alt="" decoding="async"><i>${PLAYI}</i></span><div><h3></h3><p></p></div></button>`).join('')}</div><div class="fl-v"><div></div><footer><h3></h3><p></p></footer>${XB}</div>`);
    st.append(d); const o = { d, k, L, M, MG, hand, G: MG, gs: [], V: [], P: [], sel: null, tk: 0, cnt: M.length, x: 0, tx: 0, ov: 0, w0: 0, wa: 0, h: $('h2', d), w: $('.fl-w', d), hd: $('.fl-h', d), c: $$('.fl-c', d), cv: $$('canvas', d), ck: 0, cb: null, vb: $('.fl-v', d), v: $('.fl-v>div', d), t: $('.fl-v h3', d), q: $('.fl-v p', d), f: null, on: null }; FS.push(o); o.c.forEach((b, n) => card(o, n, M[n])); heads(o);
    /* nothing to click: where the pointer goes, the floor opens. While a video plays, the other floor waits for a click */
    d.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; clearTimeout(away); if (!FS.some(x => x.f)) open(i); });
    $('.fl-o', d).onclick = () => { if (op !== i) { FS.forEach(quiet); open(i); } else if (PT === 'touch' && !o.f) open(-1); };
    o.c.forEach((b, n) => { b.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch' && op === i) wash(o, o.V[n]); }); b.onclick = e => { const v = o.V[n]; if (op === i && v) play(o, v); }; });
    o.hd.addEventListener('click', e => { const b = e.target.closest('.fl-g button'); if (b && op === i && !o.f) deal(o, o.sel ? null : b.dataset.by); }); o.hd.addEventListener('scroll', () => stick(o, o.hd.scrollLeft), { passive: true });
    o.hd.addEventListener('focusin', e => { const n = o.c.indexOf(e.target); if (n < 0 || PH || o.f || !e.target.matches(':focus-visible')) return; const s = CW + GAP; o.tx = clamp(o.tx, (n - SIX + 1) * s, n * s); spin(); }); d.addEventListener('scroll', () => { d.scrollLeft = d.scrollTop = 0; });
    $('.xb', d).onclick = () => quiet(o); wash(o, M[0], true);
  });
  st.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; clearTimeout(away); away = setTimeout(() => { if (!FS.some(x => x.f)) open(-1); }, 320); });
  function card(o, n, v) {
    const b = o.c[n], im = $('img', b); o.V[n] = v; b.classList.toggle('no', !v); b.classList.toggle('on', !!v && o.on === v); if (!v) return; im.src = sqr(v); im.style.objectPosition = LOOK[v.id] ? LOOK[v.id] + '% 24%' : '';
    $('h3', b).textContent = v.n; $('p', b).textContent = sub(v); b.setAttribute('aria-label', v.t);
  }
  /* over the covers: the name once, the button, and the line that holds his videos together */
  function heads(o) { o.gs.forEach(e => e.remove()); o.gs = o.G.map(g => { const e = el('div', 'fl-g', `<div><button type="button" class="nmr" data-by="${g.by}">${o.k === 'tuto' ? mark(g.by) : ''}${nm(g.by)}</button><button type="button" class="btn sm" data-by="${g.by}">${o.sel ? `${XI}<span>Show everyone</span>` : `<span>All ${g.all} ${KIND[o.k].toLowerCase()}</span>${GO}`}</button></div>`); o.hd.append(e); e._i = e.firstChild; return e; }); seat(o); }
  function seat(o) { const s = CW + GAP, m = PH ? 12 : 34; o.gs.forEach((e, i) => { const g = o.G[i]; e._x = m + g.at * s; e._w = g.n * s - GAP; e.style.width = e._w + 'px'; e.style.transform = `translate3d(${e._x}px,${o.gy || 0}px,0)`; e._n = e._i.offsetWidth; }); stick(o, PH ? o.hd.scrollLeft : o.x); }
  /* a name stays in sight as long as one of his videos is */
  function stick(o, x) { const m = PH ? 12 : 34; o.gs.forEach(e => { const z = clamp(x + m - e._x, 0, Math.max(0, e._w - e._n)); if (z !== e._z) { e._z = z; e._i.style.transform = z ? `translate3d(${z.toFixed(1)}px,0,0)` : ''; } }); }
  /* the cards turn over one after the other */
  function deal(o, who) {
    if (o.sel === who) return; o.sel = who; const L = who ? of(o, who) : o.M, tk = ++o.tk, from = Math.round(o.x / (CW + GAP)); o.w0 = 0;
    const flip = !CALM && o.d.classList.contains('open'); if (flip) { carry(o, 0); o.cnt = L.length; place(); wash(o, L[0]); } else o.cnt = L.length;
    o.G = who ? [{ by: who, at: 0, n: L.length, all: L.length }] : o.MG; heads(o);
    o.c.forEach((b, n) => { const s = b.firstChild; if (!flip || (n >= SIX && (n < from || n >= from + SIX))) { card(o, n, L[n]); return; } setTimeout(() => { if (o.tk !== tk) return; const a = s.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 120, easing: 'ease-in', fill: 'forwards' }); a.onfinish = () => { if (o.tk === tk) card(o, n, L[n]); a.cancel(); s.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)' }); }; }, (n % SIX) * 34); });
  }
  /* the floor takes the colours of the card one looks at */
  function wash(o, v, now2) { if (!v || o.wv === v) return; o.wv = v; clearTimeout(o.cb); o.cb = setTimeout(() => ready(sqr(v), im => { if (o.wv !== v) return; o.ck = 1 - o.ck; soft(o.cv[o.ck], im); const l = light(v.id, im); o.cv[o.ck].style.setProperty('--o', clamp(.46 - (l[0] + l[1]) * .2, .14, .42).toFixed(2)); o.cv[o.ck].classList.add('on'); o.cv[1 - o.ck].classList.remove('on'); }), now2 ? 0 : 110); }

  /* ---- the list under the wheel */
  let raf = 0, last = 0, wt = 0, wa = 0, wd = 0, gs = 0, moved = false, dead = false, sw = null, slid = 0;
  const far = o => Math.max(0, o.cnt - SIX) * (CW + GAP), leads = (o, dir) => (dir > 0 ? op < FS.length - 1 : op > 0);
  const pose = (o, n, dx) => { const [cx, cy, r, q] = o.P[n]; o.c[n].style.transform = `translate3d(${(cx + dx - CW / 2).toFixed(1)}px,${(cy - CH / 2).toFixed(1)}px,0) rotate(${r.toFixed(2)}deg) scale(${q.toFixed(4)})`; };
  /* the row goes to another offset at once, and the cards make up for it: nothing is seen to jump */
  function carry(o, to) { const dx = to - o.x; o.tx = o.x = to; o.ov = 0; FS.forEach(x => { x.d.style.translate = ''; }); if (PH) { o.hd.style.transform = ''; return; } if (Math.abs(dx) > .5 && o.P.length) { o.hd.classList.add('still'); o.c.forEach((b, n) => pose(o, n, dx)); } paint(o); void o.hd.offsetWidth; o.hd.classList.remove('still'); }
  function paint(o) { const r = Math.sign(o.ov) * 96 * (1 - Math.exp(-Math.abs(o.ov) / 210)), q = FS[1 - op]; o.hd.style.transform = o.x || r ? `translate3d(${(-o.x - r).toFixed(1)}px,0,0)` : ''; stick(o, o.x); if (q && r && leads(o, Math.sign(r))) q.d.style.translate = `0 ${(-r * .5).toFixed(1)}px`; else if (q) q.d.style.translate = ''; }
  function spin() { if (!raf) { last = now(); raf = requestAnimationFrame(tick); } }
  function tick(t) {
    raf = 0; const o = FS[op]; if (!o || PH || o.f) return; const dt = clamp(t - last, 8, 50), idle = now() - wt, s = CW + GAP; last = t; if (idle > 160) o.tx = clamp(Math.round(o.tx / s) * s, 0, far(o));   /* it comes to rest on a card */
    const z = o.tx - o.x; let m = idle < 200; if (Math.abs(z) > .4) { o.x += CALM ? z : z * (1 - Math.exp(-dt / 75)); m = true; } else o.x = o.tx; if (idle > 110) o.ov *= Math.exp(-dt / 110); if (Math.abs(o.ov) > .6) m = true; else o.ov = 0; paint(o); if (m) raf = requestAnimationFrame(tick);
  }
  st.addEventListener('wheel', e => {
    if (PH || op < 0) return; const side = Math.abs(e.deltaX) > Math.abs(e.deltaY), y = (side ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 16 : 1), z = Math.abs(y), dir = Math.sign(y), t = now(), o = FS[op]; if (!z) return; e.preventDefault();
    /* a new gesture: after a silence, the other way, or a fresh push in what a trackpad goes on sending by itself */
    if (t - wt > 170 || dir !== wd || (z > wa * 1.8 + 14 && t - gs > 260)) { if (dir !== wd) o.ov = 0; gs = t; moved = dead = false; } wt = t; wa = z; wd = dir; if (dead) return;
    if (o.f) { o.wa += y; if (Math.abs(o.wa) > 60) { const w = clamp(o.w0 + Math.sign(o.wa), 0, Math.max(0, o.cnt - SIX)); o.wa = 0; if (w !== o.w0) { o.w0 = w; place(); } } return; }
    if ((dir > 0 ? far(o) - o.tx : o.tx) > 1) { o.tx = clamp(o.tx + y, 0, far(o)); o.ov = 0; moved = true; spin(); return; }
    /* the end: the push that led here hardly counts any more, a new one does, and it takes a firm one to leave */
    const on = leads(o, dir) && !side; o.ov += y * (moved || side ? .1 : 1); if (!on) o.ov = clamp(o.ov, -150, 150); else if (Math.abs(o.ov) >= NEED) { dead = true; open(op + dir); return; } spin();
  }, { passive: false });
  /* a finger goes along the list by itself; up or down, it changes floor */
  const other = i => { if (FS.some(x => x.f)) return false; open(op < 0 ? i : 1 - op); return true; };
  st.addEventListener('pointerdown', e => { sw = e.pointerType === 'touch' ? { x: e.clientX, y: e.clientY, i: FS.findIndex(o => o.d.contains(e.target)) } : null; });
  st.addEventListener('pointermove', e => { if (!sw) return; const a = e.clientY - sw.y, b = e.clientX - sw.x; if (Math.abs(a) > 44 && Math.abs(a) > Math.abs(b) * 1.4) { if (other(Math.max(0, sw.i))) slid = now(); sw = null; } });
  for (const k of ['pointerup', 'pointercancel']) st.addEventListener(k, () => { sw = null; }); st.addEventListener('click', e => { if (now() - slid < 400) { e.stopPropagation(); e.preventDefault(); } }, true);

  function open(i) { if (i === op) return; FS.forEach(o => { carry(o, 0); o.hd.scrollLeft = 0; }); op = i; born = now(); FS.forEach((o, j) => { if (j !== i) { deal(o, null); wash(o, o.M[0]); } }); place(); }
  function play(o, v) { const first = !o.f, n = o.V.indexOf(v); if (o.f) o.f.remove(); else carry(o, 0); hush(); o.on = v; o.f = el('div', 'sn-v'); o.v.append(o.f); const f = o.f; setTimeout(() => { if (o.f === f) f.innerHTML = frame(v); }, first && !CALM ? 380 : 0); o.t.textContent = full(v); o.q.innerHTML = line(v); o.c.forEach((b, j) => b.classList.toggle('on', o.V[j] === v)); o.hd.scrollLeft = 0; if (n < o.w0 || n >= o.w0 + SIX || first) o.w0 = clamp(n - 2, 0, Math.max(0, o.cnt - SIX)); place(); }
  function quiet(o) { if (!o.f) return; const n = o.V.indexOf(o.on); o.f.remove(); o.f = null; o.on = null; o.c.forEach(b => b.classList.remove('on')); if (!PH) carry(o, clamp((n - SIX + 1) * (CW + GAP), 0, far(o))); place(); }
  function place() {
    const G = PH ? 8 : 12, band = PH ? 64 : clamp(HT * .15, 78, 118), fh = HT - band - G, H2 = HT - G, big = clamp(Math.min((WD * (PH ? .84 : .47)) / 4.75, HT * .27), 38, 190), sm = PH ? 32 : 74, m = PH ? 12 : 34, gy = PH ? 54 : WD < 1100 ? 104 : 106, gh = PH ? 41 : WD < 1100 ? 54 : 62, top = gy + gh, cap = PH ? 46 : WD < 1100 ? 74 : 84, av = fh - top - (PH ? 10 : 24); let y = 0;
    GAP = WD < 1100 ? 10 : 16; CW = PH ? Math.min(150, WD * .41) : (WD - 2 * m - (SIX - 1) * GAP) / SIX; CH = PH ? av - cap : Math.min(av - cap, CW * (WD < 1100 ? 2.4 : 1.75)); const Z = { '--fh': fh, '--big': big, '--cw': CW, '--ch': CH, '--gh': gh }; for (const k in Z) st.style.setProperty(k, Z[k].toFixed(1) + 'px');
    FS.forEach((o, i) => {
      const isOpen = op === i, live = isOpen && !!o.f, s = op < 0 ? H2 * .5 : isOpen ? fh : band, k = op < 0 ? 1 : sm / big, cp = big * .72 * k, hm = PH ? 16 : 34;
      o.d.style.transform = `translate3d(0,${y}px,0)`; o.d.style.clipPath = `inset(0px 0px ${Math.max(0, fh - s)}px 0px round ${PH ? 20 : 28}px)`;
      o.h.style.transform = `translate3d(${hm}px,${isOpen ? (PH ? 18 : 30) : op < 0 && PH ? 22 : (s - cp) / 2 - (op < 0 ? 26 : 0)}px,0) scale(${k})`;
      o.w.style.transform = `translate3d(${hm}px,${(PH ? 22 + cp + 16 : (op < 0 ? (s + cp) / 2 : s * .6) + 8).toFixed(1)}px,0)`;
      o.d.classList.toggle('open', isOpen); o.d.classList.toggle('band', op >= 0 && !isOpen); o.d.classList.toggle('live', live);
      /* the video and what is left beside it */
      const lt = PH ? 12 : 112, la = fh - lt - 20; let vw = 0, vh = 0; if (live) { if (PH) { vw = WD - 2 * m; vh = vw * 9 / 16; } else { vh = la - 60; vw = Math.min(vh * 16 / 9, WD * .58); vh = vw * 9 / 16; } Object.assign(o.vb.style, { left: m + 'px', top: lt + 'px', width: vw + 'px' }); o.v.style.height = vh + 'px'; }
      o.gy = isOpen && !live ? top + (PH ? 0 : Math.max(0, av - CH - cap) / 2) - gh : gy;
      const rest = H2 * .5, cnt = isOpen ? Math.max(1, Math.min(SIX, o.cnt)) : SIX, w0 = live ? o.w0 : 0;
      o.c.forEach((b, n) => {
        const H = o.hand.indexOf(n), out = live ? n < w0 || n >= w0 + SIX : !isOpen && H < 0, j = live ? clamp(n - w0, 0, SIX - 1) : H < 0 ? Math.min(SIX - 1, o.hand.filter(x => x < n).length) : H; let cx, cy, r = 0, q = 1; const fan = (X, Y, hgt, step, arm) => { q = hgt / CH; const a = (j - (cnt - 1) / 2) * step, t = a * Math.PI / 180, rr = hgt * arm; cx = X + rr * Math.sin(t); cy = Y + rr - rr * Math.cos(t); r = a; };
        if (live && PH) { q = Math.min((fh - vh - 12 - 44 - 14) / CH, (WD - 2 * m - 5 * 6) / 6 / CW); cx = m + j * (CW * q + 6) + CW * q / 2; cy = 12 + vh + 44 + CH * q / 2; }
        else if (live) { const x0 = m + vw + 34, w = WD - m - x0; fan(x0 + w / 2, lt + la * .47, Math.min(CH * .95, CH * w / (CW * 4.2)), 9.5, 1.75); }
        else if (isOpen) { cx = m + n * (CW + GAP) + CW / 2; cy = top + Math.max(0, av - CH - cap) / 2 + CH / 2; }
        else if (PH) fan(WD / 2, rest * .78, rest * .58, 11, 1.7); else fan(WD * .775, rest * .53, Math.min(rest * .65, WD * .168), 10, 1.75);
        b.classList.toggle('out', out); o.P[n] = [cx, cy, r, q]; pose(o, n, 0);
      }); seat(o); y += s + G;
    });
  }
  const stop = () => FS.forEach(quiet);
  return { layout() { WD = root.clientWidth; HT = root.clientHeight; if (!WD) return; PH = phone(root); st.classList.add('still'); FS.forEach(o => { o.tx = o.x = o.ov = 0; o.hd.style.transform = ''; }); place(); void st.offsetWidth; st.classList.remove('still'); }, on() {}, off: stop, stop, open, FS };
};

/* ---------- 4: two halves. The videos on one screen, the tutorials on the left and the type beats on the right. The video
   plays at the top of its half, over the rest of its kind ---------- */
V[4] = root => {
  const hv = el('div', 'hv'), tip = el('div', 'tip', '<div><h3></h3><p class="mt cx-kn"></p><p class="mt cx-dt"></p></div>'), HS = []; root.append(hv, tip); let on = null, WD = 0, HT = 0, PH = false;
  [['tuto', TUTOS], ['beat', BEATS.slice(0, 40)]].forEach(([k, L]) => {
    const d = el('section', 'hv-h ' + k, `<header><h2 class="nmr">${marks(L)}<span>${KIND[k]}</span></h2><p></p></header><div class="hv-v"><div class="hv-p"></div>${XB}</div><div class="hv-g">${L.map(v => `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><img src="${k === 'beat' ? small(v) : pict(v)}" alt="" decoding="async" loading="lazy"><b>${dn(v.by)}</b>${k === 'tuto' ? '' : `<h3>${esc(v.n)}</h3>`}<i>${PLAYI}</i></button>`).join('')}</div>`);
    hv.append(d); const o = { d, p: $('.hv-p', d), t: $('header p', d), r: $('.hv-g', d) }; HS.push(o); $('.xb', d).onclick = stop;
    o.r.addEventListener('click', e => { const b = e.target.closest('button'); if (b) play(o, BY[b.dataset.id]); });
    o.r.addEventListener('pointermove', e => { const b = e.target.closest('button'); if (!b || e.pointerType === 'touch') { tip.classList.remove('on'); return; } const v = BY[b.dataset.id], r = root.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (tip._v !== v) { tip._v = v; $('h3', tip).textContent = full(v); $('.cx-kn', tip).textContent = v.k === 'tuto' ? '' : sub(v); $('.cx-dt', tip).textContent = meta(v); tip._w = tip.firstElementChild.offsetWidth; } tip.classList.add('on'); tip.classList.toggle('u', y > HT - 120); tip.style.transform = `translate3d(${clamp(x > WD / 2 ? x - tip._w - 36 : x, -18, WD - tip._w - 18)}px,${y}px,0)`; });
    o.r.addEventListener('pointerleave', () => tip.classList.remove('on'));
  });
  const flick = o => { o.r.classList.remove('in'); void o.r.offsetWidth; o.r.classList.add('in'); };
  function play(o, v) { const same = on && on.o === o; if (on) { on.f.remove(); if (!same) end(on.o); } hush(); on = { o, f: el('div', 'sn-v', frame(v)) }; o.p.append(on.f); o.t.textContent = v.k === 'tuto' ? full(v) : `${dn(v.by)}, ${v.n}`; $$('button', o.r).forEach(b => b.classList.toggle('on', b.dataset.id === v.id)); if (!same) { o.d.classList.add('live'); flick(o); } tip.classList.remove('on'); if (PH) hv.scrollTo({ top: o.d.offsetTop, behavior: CALM ? 'auto' : 'smooth' }); }
  function end(o) { o.d.classList.remove('live'); o.t.textContent = ''; $$('.on', o.r).forEach(b => b.classList.remove('on')); flick(o); }
  function stop() { if (!on) return; const o = on.o; on.f.remove(); on = null; end(o); }
  return { layout() { WD = root.clientWidth; HT = root.clientHeight; if (!WD) return; PH = phone(root); hv.style.setProperty('--hh', HT - 62 + 'px'); }, on() {}, off: stop, stop };
};

/* ---------- 5: two wheels. The covers on one, the tutorials on the other, each turns under the finger; what stands in the
   middle is named beside it and plays ---------- */
V[5] = root => {
  const st = el('div', 'wh'), HS = [], B = Back(); root.append(st); let PH = false, HT = 0, raf = 0, last = 0, first = true;
  [['tuto', TUTOS.slice(0, 24)], ['beat', BEATS.slice(0, 24)]].forEach(([k, L]) => {
    const d = el('section', 'wh-h ' + k, `<h2 class="nmr">${marks(L)}<span>${KIND[k]}</span></h2><div class="wh-w">${L.map(v => `<button type="button" tabindex="-1" aria-label="${esc(v.t)}"><img src="${pict(v)}" alt="" decoding="async"><i></i></button>`).join('')}</div>
      <div class="wh-i"><h3></h3><p class="wh-k"></p><p></p><div><button type="button" class="btn pri wh-p">${PLAYI}<span>Play</span></button><button type="button" class="ic" data-d="-1" aria-label="Newer"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="st" d="M12 19V5M6 11l6-6 6 6"/></svg></button><button type="button" class="ic" data-d="1" aria-label="Older"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="st" d="M12 5v14M6 13l6 6 6-6"/></svg></button></div></div><div class="wh-v"></div>`);
    st.append(d); const o = { d, k, L, w: $('.wh-w', d), b: $$('.wh-w button', d), h: $('h3', d), q: $$('.wh-i p', d), pb: $('.wh-p', d), v: $('.wh-v', d), pos: 0, to: 0, at: -1, f: null }; HS.push(o);
    const turn = n => { o.to = Math.round(o.to) + n; go(); }; let acc = 0, at = 0, dr = null;
    d.addEventListener('wheel', e => { if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; if (Math.sign(e.deltaY) !== Math.sign(acc)) acc = 0; acc += e.deltaY; if (Math.abs(acc) > 84 && now() - at > 130) { turn(Math.sign(acc)); acc = 0; at = now(); } else acc = clamp(acc, -90, 90); }, { passive: true });
    o.w.addEventListener('pointerdown', e => { dr = { y: e.clientY, p: o.to, m: 0 }; }); W.addEventListener('pointermove', e => { if (!dr) return; const z = dr.y - e.clientY; if (Math.abs(z) > 6) dr.m = 1; if (dr.m) { o.to = dr.p + z / (o.R * .45); go(); } }); const up = () => { if (!dr) return; if (dr.m) { o.to = Math.round(o.to); go(); setTimeout(() => { dr = null; }, 0); } else dr = null; }; W.addEventListener('pointerup', up); W.addEventListener('pointercancel', up);
    o.w.addEventListener('click', e => { if (dr && dr.m) return; const i = o.b.indexOf(e.target.closest('button')); if (i < 0) return; const a = off(o, i, o.to); if (Math.abs(a) < .5) play(o); else { o.to = Math.round(o.to + a); go(); } });
    $$('.ic', d).forEach(b => { b.onclick = () => turn(+b.dataset.d); }); o.pb.onclick = () => (o.f && o.on === L[o.at] ? quiet(o) : play(o));
  });
  /* a wheel has no end: how far item i stands from position p, the short way round */
  function off(o, i, p) { const n = o.L.length; return ((i - p) % n + n * 1.5) % n - n / 2; }
  function name(o) { const n = o.L.length, i = (Math.round(o.to) % n + n) % n; if (i === o.at) return; o.at = i; const v = o.L[i]; o.h.textContent = full(v); o.q[0].textContent = o.k === 'beat' ? sub(v) : ''; o.q[1].innerHTML = line(v); label(o); B.side(o.k === 'tuto' ? 0 : 1, v); }
  const label = o => { const l = o.f && o.on === o.L[o.at]; $('span', o.pb).textContent = l ? 'Close' : 'Play'; o.pb.classList.toggle('x', !!l); };
  function play(o) { const v = o.L[o.at]; if (o.f) o.f.remove(); HS.forEach(x => x !== o && quiet(x)); hush(); o.on = v; o.f = el('div', 'sn-v', frame(v)); o.v.append(o.f); o.d.classList.add('live'); label(o); }
  function quiet(o) { if (!o.f) return; o.f.remove(); o.f = null; o.d.classList.remove('live'); label(o); }
  const go = () => { if (!raf) { last = now(); raf = requestAnimationFrame(step); } };
  function step(t) {
    raf = 0; const e = CALM ? 1 : 1 - Math.exp(-Math.min(50, Math.max(8, t - last)) / 85); last = t; let m = 0;
    for (const o of HS) { const z = o.to - o.pos; if (Math.abs(z) > .002) { o.pos += z * e; m = 1; } else o.pos = o.to; name(o); draw(o); } if (m) raf = requestAnimationFrame(step);
  }
  function draw(o) { o.b.forEach((b, i) => { const a = off(o, i, o.pos), n = Math.abs(a), hid = n > 3.2; if (hid) { if (b._h !== 1) { b.style.visibility = 'hidden'; b._h = 1; } return; } if (b._h !== 0) { b.style.visibility = 'visible'; b._h = 0; } const g = clamp(a * .47, -1.5, 1.5); b.style.transform = `translate3d(0,${(Math.sin(g) * o.R).toFixed(1)}px,0) perspective(1200px) rotateX(${(-a * 23).toFixed(2)}deg) scale(${Math.pow(Math.cos(g), .55).toFixed(3)})`; b.style.zIndex = 50 - Math.round(n * 10); b.lastChild.style.opacity = Math.min(.86, n * .42).toFixed(2); }); }
  const stop = () => HS.forEach(quiet);
  return { layout() { HT = root.clientHeight; if (!HT) return; PH = phone(root); HS.forEach(o => { o.R = HT * (PH ? .4 : .46); draw(o); name(o); }); }, on() { B.on(); HS.forEach(o => { if (o.at >= 0) B.side(o.k === 'tuto' ? 0 : 1, o.L[o.at]); }); if (first && !CALM) { first = false; HS.forEach((o, i) => { o.pos = i ? -5 : 7; draw(o); }); go(); } }, off() { stop(); B.off(); }, stop, HS };
};

/* ---------- 6: the shelf. Above, the tutorials: tapes, with their title written on the label. Below, the type beats: records.
   Two objects, so one never takes one for the other. The pointer pulls one out and shows its cover ---------- */
V[6] = root => {
  const st = el('div', 'vq'), pn = Panel(root, () => $$('.on', st).forEach(b => b.classList.remove('on'))), cd = el('div', 'vq-c', '<img alt=""><div><h3></h3><p class="vq-k"></p><p></p></div>'); let hot = null, WD = 0, HT = 0, PH = false;
  ['tuto', 'beat'].forEach(k => {
    const L = PR.filter(p => p[k].length); st.append(el('section', 'vq-s ' + k, `<div class="vq-r">${L.map(p => `<div class="vq-d"><h3 class="nmr">${markLink(p)}${nm(p.by)}</h3></div>${p[k].slice(0, 5).map(v => `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><span><img src="${sqr(v)}" alt="" decoding="async"><b><em>${esc(full(v))}</em></b></span></button>`).join('')}`).join('')}</div><header><h2 class="nmr">${marks(k === 'beat' ? BEATS : TUTOS)}<span>${KIND[k]}</span></h2></header>`));
  }); st.append(cd); root.append(st);
  const im = $('img', cd), h = $('h3', cd), q = $$('p', cd);
  function look(b) {
    if (b === hot) return; if (hot) hot.classList.remove('up'); hot = b; cd.classList.toggle('on', !!b); if (!b) return; b.classList.add('up'); const v = BY[b.dataset.id], R = st.getBoundingClientRect(), r = b.getBoundingClientRect(), top = v.k === 'tuto';
    cd.className = 'vq-c on ' + v.k; im.src = pict(v); h.textContent = full(v); q[0].textContent = v.k === 'beat' ? sub(v) : ''; q[1].innerHTML = line(v); const w = cd.offsetWidth, H = cd.offsetHeight; cd.style.transform = `translate3d(${clamp(r.left - R.left + r.width / 2 - w / 2, 0, WD - w)}px,${top ? r.bottom - R.top + 12 : r.top - R.top - H - 26}px,0)`;
  }
  st.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') look(pn.v ? null : e.target.closest('.vq-r button')); }); st.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') look(null); });
  st.addEventListener('click', e => { const b = e.target.closest('.vq-r button'); if (!b) { if (PT === 'touch') look(null); return; } if (PT === 'touch' && hot !== b) { look(b); return; } look(null); $$('.on', st).forEach(x => x.classList.remove('on')); pn.open(BY[b.dataset.id], b.getBoundingClientRect()); b.classList.add('on'); });
  /* a long title gets smaller letters, never a cut */
  function fit() {
    $$('.beat button b', st).forEach(b => { b.style.fontSize = ''; const s = parseFloat(getComputedStyle(b).fontSize), H = b.parentNode.clientHeight - 26, w = b.offsetWidth; if (w > H) b.style.fontSize = Math.max(11, s * H / w) + 'px'; });
    $$('.tuto button b', st).forEach(b => { b.style.fontSize = ''; let s = parseFloat(getComputedStyle(b).fontSize); while (s > 9 && (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1)) b.style.fontSize = (s -= 1) + 'px'; });
  }
  return { layout() { WD = root.clientWidth; HT = root.clientHeight; if (!WD) return; PH = phone(root); fit(); }, on() {}, off() { pn.close(); look(null); }, stop() { pn.close(); } };
};

/* ---------- 7: the crates. A crate of records for each producer, with white divider cards that part the tutorials from the
   type beats, as in a shop. One digs in it: the sleeves in front of the one you point at fall towards you, and it stands
   whole right where the pointer is. The ones behind never move, so nothing jumps about. A finger slides up and down ---------- */
V[7] = root => {
  const cr = el('div', 'cxcrate'), CS = [], pn = Panel(root), B = Back(), TILT = 56, DEPTH = 2400, TAB = 1.45; root.append(cr); let PH = phone(root), S = 26, H = 290;
  const rad = TILT * Math.PI / 180; let LEAN = .6;   /* how tall a fallen sleeve looks */
  PR.forEach(p => {
    /* from the back of the crate to the front; in each kind the newest is the nearest */
    const K = ['tuto', 'beat'].filter(k => p[k].length), rows = K.flatMap(k => [k, ...p[k].slice(0, K.length > 1 ? (PH ? 4 : 5) : (PH ? 6 : 8)).reverse()]), d = el('section', 'cr-c');
    d.innerHTML = `<div class="cr-s">${rows.map(v => (typeof v === 'string' ? `<div class="cr-v"><b>${KIND[v]}</b></div>` : `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><img src="${sqr(v)}" alt="" decoding="async"><b>${esc(v.n)}</b><div>${tag(v)}<h3>${esc(v.n)}</h3><p>${esc(sub(v))} · ${day(v.d)}</p></div><i>${PLAYI}</i></button>`)).join('')}</div><div class="cr-p"><h2 class="nmr">${markLink(p)}${nm(p.by)}</h2></div>`;
    cr.append(d); const o = { d, p, rows, b: [...$('.cr-s', d).children], s: $('.cr-s', d), at: -1, Y: [], u: rows.map(v => (typeof v === 'string' ? TAB : 1)), back: 0, hold: null }; CS.push(o);
    const n = rows.length, front = n - 1; o.units = o.u.slice(0, front).reduce((a, b) => a + b, 0);
    const sleeve = k => { k = clamp(k, 0, front); return typeof rows[k] === 'string' ? k + 1 : k; };
    /* y counts from the rim of the crate, upwards is negative */
    o.set = (k, force) => {
      k = sleeve(k); if (k === o.at && !force) return; o.at = k; let y = -o.face - o.units * S; const stand = o.u.map(u => { const r = y; y += u * S; return r; }), low = stand[k] + H * 1.05, fell = o.u.slice(k + 1).reduce((a, b) => a + b, 0), pf = fell ? Math.max(6, (10 - low) / fell) : 0;
      let f = -fell * pf; o.b.forEach((b, j) => {
        const down = j > k, z = 1 - Math.min(.1, (front - j) * .0075), on = j === k; let t = stand[j]; if (down) { t = f; f += o.u[j] * pf; } o.Y[j] = t - (on ? 2 : 0);
        b.style.transform = down ? `translate3d(0,${(t + H * LEAN).toFixed(1)}px,0) perspective(${DEPTH}px) rotateX(-${TILT}deg) scale(1)` : `translate3d(0,${(t + H * (on ? 1.05 : z) - (on ? 2 : 0)).toFixed(1)}px,0) perspective(${DEPTH}px) rotateX(0deg) scale(${on ? 1.05 : z.toFixed(3)})`;
        b.classList.toggle('on', on); b.classList.toggle('down', down);
      }); if (o.live) B.full(rows[k]); const v = rows[k], q = o.b[k]; if (!q._l) { q._l = 1; ready(sqr(v), im => { const l = light(v.id, im); q.classList.toggle('lt', l[1] > .45); }); }
    };
    /* the one whose edge, or whose cover, is under the pointer */
    const pick = y => { let k = 0; for (let j = 0; j < n; j++) if (o.Y[j] <= y) k = j; return k; }, rim = e => e.clientY - o.s.getBoundingClientRect().bottom + o.foot;
    d.addEventListener('pointerenter', e => { clearTimeout(o.back); CS.forEach(x => { x.live = x === o; if (x !== o && e.pointerType === 'touch') x.set(x.b.length - 1); }); B.full(rows[o.at]); });
    d.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') { const g = o.hold; if (!g) return; const z = e.clientY - g.y; if (Math.abs(z) > 7) g.m = 1; if (g.m) o.set(g.k + Math.round(z / Math.max(S, 20))); return; }
      if (o.wh != null) { if (Math.abs(e.clientY - o.wh) < 26) return; o.wh = null; } if (!e.target.closest('.cr-p')) o.set(pick(rim(e)));
    });
    d.addEventListener('pointerleave', e => { o.live = false; if (e.pointerType === 'touch') return; o.wh = null; clearTimeout(o.back); o.back = setTimeout(() => o.set(front), 500); });
    d.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') o.hold = { y: e.clientY, k: o.at, m: 0 }; });
    let acc = 0; d.addEventListener('wheel', e => { if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; acc += e.deltaY; if (Math.abs(acc) < 84) return; const s = Math.sign(acc); acc = 0; let k = o.at - s; if (typeof rows[k] === 'string') k -= s; if (k < 0 || k > front) return; o.wh = e.clientY; o.set(k); }, { passive: true });
    o.s.addEventListener('focusin', e => { const j = o.b.indexOf(e.target.closest('button')); if (j >= 0 && e.target.matches(':focus-visible')) o.set(j); });
    o.s.addEventListener('click', e => { if (PT === 'touch') { const g = o.hold; o.hold = null; if (!g || g.m) return; const k = sleeve(pick(rim(e))); if (k !== g.k) { o.set(k); return; } } pn.open(rows[o.at], o.b[o.at].getBoundingClientRect()); });
  });
  return {
    layout() {
      const HT = root.clientHeight; if (!HT) return; PH = phone(root); const w = CS[0].d.clientWidth, pan = PH ? 66 : clamp(HT * .135, 80, 108), up = HT - pan - 16, most = Math.max(...CS.map(o => o.units)); H = Math.min(w, up * .5); const face = H * (PH ? .8 : .95);
      S = clamp((up - face) / most, 13, 42); LEAN = Math.cos(rad) * DEPTH / (DEPTH - H * Math.sin(rad)); const Z = { '--pan': pan, '--h': H, '--s': S, '--fs': Math.min(88, pan * .74, (w - 34) / 3.15), '--ft': H - face };
      for (const k in Z) cr.style.setProperty(k, Z[k].toFixed(1) + 'px'); cr.classList.add('still'); CS.forEach(o => { o.face = face; o.foot = 20; const k = o.at; o.at = -1; o.set(k < 0 ? o.b.length - 1 : k, true); }); void cr.offsetWidth; cr.classList.remove('still');
    },
    on() { B.on(); B.full(CS[0].rows[CS[0].at]); }, off() { pn.close(); B.off(); }, stop() { pn.close(); }, CS
  };
};

/* ---------- mounting, and the switch ---------- */
plate.classList.add('cxon');
let cur = null, n = 0;
const sw = el('div'); sw.id = 'cxs'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Sketch');
sw.innerHTML = Object.keys(V).map(Number).sort((a, b) => a - b).map(i => `<button type="button" data-n="${i}" aria-pressed="false">${i}</button>`).join(''); $('#logo').after(sw);
function mount(i) {
  if (i === n || !V[i]) return; if (cur) { cur.api.off(); cur.root.remove(); }
  n = i; const root = el('div', 'cx v' + i); plate.append(root); cur = { root, api: V[i](root) }; cur.api.layout(); if (isOn()) cur.api.on();
  $$('button', sw).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.n === i))); try { history.replaceState(null, '', location.pathname + '#' + i); } catch (e) {}
}
sw.addEventListener('click', e => { const b = e.target.closest('button'); if (b) mount(+b.dataset.n); });
D.addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (isOn() && /^[0-9]$/.test(e.key)) mount(+e.key || 10); if (e.key === 'Escape' && cur) cur.api.stop(); });
let was = null; const see = () => { const o = isOn(); if (o === was) return; was = o; sw.classList.toggle('on', o); if (cur) { if (o) { cur.api.layout(); cur.api.on(); } else cur.api.off(); } };
new MutationObserver(see).observe(plate, { attributes: true, attributeFilter: ['class', 'aria-hidden'] });
aw.addEventListener('scroll', () => { if (aw.scrollTop) aw.scrollTop = 0; if (aw.scrollLeft) aw.scrollLeft = 0; });   /* the page itself never moves */
W.addEventListener('resize', () => { clearTimeout(mount.t); mount.t = setTimeout(() => cur && cur.api.layout(), 120); });
AW.A.addEventListener('play', () => { if (cur) cur.api.stop(); });
PR.forEach(p => has(p).forEach(k => p[k].slice(0, 3).forEach(v => pic(pict(v)))));   /* the rest comes when it is looked at */
{ const k = +location.hash.slice(1); mount(V[k] ? k : 1); }
if (D.fonts) D.fonts.ready.then(() => { if (cur) cur.api.layout(); });
W.__cx = { mount, get api() { return cur.api; }, get root() { return cur.root; }, ALL, PR };
AW.go(AW.CONTI, { fast: true }); see();
})();
