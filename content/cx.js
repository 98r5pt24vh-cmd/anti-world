/* Content: sketches of the section, mounted in the real page in place of the current plate. Five producers, two kinds of
   videos (type beats, tutorials) that are never mixed. Each sketch is a function (root) -> { layout(), on(), off(), stop() }.
   The switch (1 to 10) is a tool, not part of the design. This file is made by build.mjs from the parts in src/. */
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
const has = p => ['beat', 'tuto'].filter(k => p[k].length);
/* the title of a tutorial in full, without what YouTube titles carry around it */
const full = v => (v.k === 'beat' ? v.n : v.t.replace(/\s+/g, ' ').replace(/\[[^\]]*\]|\([^)]*\)|[‡!]+/g, '').replace(/\s*\|.*$/, '').replace(/(\btutorial)\b.*$/i, '$1').replace(/[“”"‘’]+/g, '').replace(/\s+/g, ' ').trim());
/* what the video is, worked out the same way for everyone: "slayr + vax type beat", "destroy lonely remake", "melodic beats tutorial" */
const sub = v => {
  const t = v.t.replace(/\s+/g, ' ').replace(/^\s*((\[[^\]]*\]|\([^)]*\))\s*)+/, '').replace(/[‡!]+/g, '').trim().replace(/^HARD /i, ''), by = /[”"’']{1,2} by (.+?) was made/i.exec(t), to = /^how to make (.+?) for /i.exec(t);
  return (by ? by[1] + ' remake' : to ? to[1] + ' tutorial' : v.k === 'tuto' ? 'tutorial' : t.replace(/\s*-?\s*["“].*$/, '')).toLowerCase();
};
const meta = v => `${dn(v.by)} · ${day(v.d)}`;
const AT = W.CXP || '', src = v => `${AT}img/${v.id}.jpg`, sqr = v => (v.sq ? `${AT}sq/${v.id}.jpg` : src(v)), pict = v => (v.k === 'tuto' ? src(v) : sqr(v));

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
  const draw = (s, v, w, h, n) => { ready(sqr(v), im => { if (s.v !== v) return; s.k = 1 - s.k; const a = s.c[s.k]; blur(a, im, w, h, n, .26); const l = light(v.id + '/b', im); a.style.setProperty('--o', clamp(.7 - (l[0] + l[1]) * .24, .24, .68).toFixed(2)); a.classList.add('on'); s.c[1 - s.k].classList.remove('on'); }); };
  return { full(v) { BK.classList.remove('two'); put(0, v, 320, 190, 4); }, side(i, v) { BK.classList.add('two'); put(i, v, 240, 240, 3); }, on() { BK.classList.add('on'); }, off() { BK.classList.remove('on'); S.forEach(s => { s.v = null; clearTimeout(s.t); s.c.forEach(c => c.classList.remove('on')); }); } };
}

/* ---------- playing ---------- */
const frame = v => `<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1" title="${esc(v.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
/* a video and a beat never sound together */
function hush() { if (AW.SP && AW.SP.open) AW.spClose(true); if (AW.S.show) AW.stopShow(); if (AW.playing) $('#pl').click(); }
/* a 16:9 screen: a type beat's cover as a square on its own colours, a tutorial's picture over all of it; the video plays in it */
function Screen(host, o = {}) {
  host.classList.add('sn'); host.innerHTML = `<canvas></canvas><img alt="" decoding="async"><button type="button" class="sn-p" aria-label="Play">${PLAYI}</button>`;
  const cv = $('canvas', host), im = $('img', host), b = $('.sn-p', host); let cur = null, live = null, box = null;
  const A = {
    get live() { return live; }, get cur() { return cur; },
    show(v) { if (live || v === cur) return; cur = v; im.className = v.k === 'tuto' ? 'wide' : ''; im.src = pict(v); b.setAttribute('aria-label', 'Play: ' + v.t); ready(pict(v), p => { if (cur === v) soft(cv, p); }); if (o.change) o.change(); },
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
      e = el('div', 'pn' + (first ? ' in' : ''), `<header>${tag(x)}<h3>${esc(full(x))}</h3>${line(x)}<button type="button" class="btn sm pri">Close</button></header><div>${frame(x)}</div>`);
      const L = at ? at.left - R.left + at.width / 2 : R.width / 2, T = at ? at.top - R.top + at.height / 2 : R.height / 2; e.style.width = w + 'px';
      e.style.left = clamp(L - w / 2, PH ? 8 : 20, R.width - w - (PH ? 8 : 20)) + 'px'; e.style.top = clamp(T - h / 2, 12, Math.max(12, R.height - h - 14)) + 'px'; root.append(e); $('.btn', e).onclick = () => A.close();
    },
    close() { if (!e) return; e.remove(); e = null; v = null; if (done) done(); }
  };
  return A;
}

let PT = 'mouse'; D.addEventListener('pointerdown', e => { PT = e.pointerType || 'mouse'; }, true);   /* a finger has no hover: its first tap looks, its second plays */
const phone = root => { const p = root.clientWidth < 700; root.classList.toggle('ph', p); return p; };
const isOn = () => AW.S.i === AW.CONTI;
const V = {};

/* ---------- 1: a screen for each producer, filled by his cover. The menu above chooses the kind; a producer who has none of it
   leaves, and the lines between the screens move to give his room to the others. An odd number is not a hole: the first one is
   a tall screen and the rest pair up beside it. (Mike Figgis, Timecode, 2000) ---------- */
V[1] = root => {
  const G = 10, bar = el('div', 'km', `<button type="button" data-k="all" aria-pressed="true"><span>All</span></button>${['beat', 'tuto'].map(k => `<button type="button" data-k="${k}" aria-pressed="false">${marks(k === 'beat' ? BEATS : TUTOS)}<span>${KIND[k]}</span></button>`).join('')}`), st = el('div', 'q4'), QS = [], N = PR.length;
  let act = -1, play = false, mode = 'all', tick = 0, turn = 0, WD = 0, HT = 0, PH = false, kk = 1; root.append(bar, st);
  /* a tutorial shows the picture of its thumbnail, without the writing: the title is already on the screen */
  const size = v => (v.sq ? [800, 800] : [v.w, v.h]), list = p => (mode === 'all' ? p.v : p[mode]), FY = .24;
  PR.forEach((p, i) => {
    const q = el('section', 'q', `${p.v.map(v => `<img src="${sqr(v)}" alt="" decoding="async" style="width:${size(v)[0]}px;height:${size(v)[1]}px">`).join('')}<div class="q-sh"></div><h2 class="nmr">${markLink(p)}${nm(p.by)}</h2>
      <div class="q-d"><div class="q-c"><u></u><h3></h3><p class="mt q-kd"></p><p class="mt q-dt"></p></div><div class="q-x">${['tuto', 'beat'].filter(k => p[k].length).map(k => `<div class="q-g ${k}"><small>${KIND[k]}</small><div>${p[k].map(v => `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><img src="${sqr(v)}" alt=""></button>`).join('')}</div></div>`).join('')}</div></div>`);
    st.append(q); const o = { q, p, v: null, r: null, im: $$('.q>img', q.parentNode).length ? [...q.children].filter(e => e.tagName === 'IMG') : [], sh: $('.q-sh', q), n: $('h2', q), b: $('.q-d', q), u: $('u', q), h: $('h3', q), kd: $('.q-kd', q), dt: $('.q-dt', q), th: $$('.q-x button', q) }; QS.push(o);
    /* the cover fills the screen whatever its shape: only moved and scaled, never laid out again */
    o.fit = still => { const v = o.v, e = o.im[p.v.indexOf(v)], r = o.r; if (!r || !e) return; const [vw, vh] = size(v), s = Math.max(r.w / vw, r.h / vh, .001); if (still) e.style.transition = 'none'; e.style.transform = `translate3d(${(r.x + (r.w - vw * s) / 2).toFixed(1)}px,${(r.y + (r.h - vh * s) * FY).toFixed(1)}px,0) scale(${s.toFixed(4)})`; if (still) { void e.offsetWidth; e.style.transition = ''; } };
    o.show = v => { if (v === o.v) return; if (o.v) o.im[p.v.indexOf(o.v)].classList.remove('on'); o.v = v; o.fit(true); o.im[p.v.indexOf(v)].classList.add('on'); ready(sqr(v), im => { if (o.v !== v) return; const [a, b] = light(v.id, im); o.sh.style.setProperty('--a', (.5 + a * .42).toFixed(2)); o.sh.style.setProperty('--b', (.8 + b * .2).toFixed(2)); }); o.th.forEach(b => b.classList.toggle('on', b.dataset.id === v.id)); o.u.innerHTML = tag(v); o.h.textContent = v.n; o.kd.textContent = sub(v); o.dt.textContent = day(v.d); };
    o.next = () => { const L = list(p), k = L.indexOf(o.v); if (mode === 'all' && p.beat.length && p.tuto.length) { const z = p[o.v.k === 'beat' ? 'tuto' : 'beat']; o.c = (o.c || 0) + 1; o.show(z[(o.c >> 1) % z.length]); } else if (L.length) o.show(L[(k + 1) % L.length]); };
    o.show(p.v[0]);
    q.addEventListener('pointerenter', e => { if (!play && e.pointerType !== 'touch') set(i); });
    let acc = 0; q.addEventListener('wheel', e => { const L = list(p); if (play || !L.length || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; acc += e.deltaY; if (Math.abs(acc) > 50) { o.show(L[(L.indexOf(o.v) + Math.sign(acc) + L.length) % L.length]); acc = 0; } }, { passive: true });
    o.th.forEach(b => { b.addEventListener('pointerenter', () => { if (!play) o.show(BY[b.dataset.id]); }); b.addEventListener('click', e => { if (PT === 'touch') { e.stopPropagation(); o.show(BY[b.dataset.id]); } }); });
    q.addEventListener('click', e => { if (e.target.closest('a')) return; if (play) { if (i === act) return; cut(); start(i); return; } if (act !== i) { set(i); return; } start(i); });
  });
  bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; stop(); mode = b.dataset.k; act = -1; QS.forEach(o => { const L = list(o.p); if (L.length && !L.includes(o.v)) o.show(L[0]); }); $$('button', bar).forEach(x => x.setAttribute('aria-pressed', String(x === b))); place(); });
  st.addEventListener('pointerleave', e => { if (!play && e.pointerType !== 'touch') set(-1); });
  const x = el('button', 'rx', XI); x.type = 'button'; x.setAttribute('aria-label', 'Close the video'); x.onclick = e => { e.stopPropagation(); stop(); }; st.append(x);
  const split = (L, w, g) => { const s = w.reduce((a, b) => a + b, 0), room = L - g * (w.length - 1); let p = 0; return w.map(v => { const z = room * v / s, r = [p, z]; p += z + g; return r; }); };
  /* where each screen goes: an odd one out stands alone, the others are in two rows */
  function rects(L, a, p) {
    const n = L.length, odd = n % 2, out = {}, rest = odd ? L.slice(1) : L, C = rest.length / 2, at = rest.indexOf(a), lead = odd && a === L[0], pw = WD * .68, ph = Math.min(HT * .82, pw * 9 / 16);
    if (PH) { /* on a phone the odd one lies across the top */
      const R = C ? (odd ? 3 : 2) : 1, rows = odd ? [[L[0]]] : []; for (let i = 0; i < rest.length; i += 2) rows.push(rest.slice(i, i + 2)); const hs = split(HT, rows.map(r => (a >= 0 && r.includes(a) ? (p ? 1.6 : 2.6) : 1)), G); void R;
      rows.forEach((r, i) => split(WD, r.map(v => (v === a ? 4.4 : 1)), G).forEach(([X, w], j) => { out[r[j]] = { x: X, y: hs[i][0], w, h: hs[i][1] }; })); return out;
    }
    if (n === 1) return { [L[0]]: { x: 0, y: 0, w: WD, h: HT } };
    let X0 = 0, W0 = WD; if (odd) { const f = p && lead ? pw / WD : lead ? .47 : a >= 0 ? .2 : n === 3 ? .58 : .37; out[L[0]] = { x: 0, y: 0, w: WD * f - G / 2, h: HT }; X0 = WD * f + G / 2; W0 = WD - X0; }
    const r = at < 0 ? -1 : Math.floor(at / C), c = at < 0 ? -1 : at % C, hh = p && r >= 0 ? split(HT, r ? [HT - ph, ph] : [ph, HT - ph], G) : split(HT, [r === 0 ? 2.1 : 1, r === 1 ? 2.1 : 1], G);
    for (let j = 0; j < 2; j++) split(W0, Array.from({ length: C }, (_, k) => (k === c && C > 1 ? (j === r ? (p ? 3.4 : 2.3) : 1) : 1)), G).forEach(([X, w], k) => { out[rest[j * C + k]] = { x: X0 + X, y: hh[j][0], w, h: hh[j][1] }; });
    return out;
  }
  function place() {
    const L = PR.map((p, i) => i).filter(i => list(PR[i]).length), R = rects(L, act, play), rad = PH ? 18 : 26; kk = PH ? .56 : Math.min(1, HT / 720, WD / 1480); st.style.setProperty('--k', kk.toFixed(3));
    QS.forEach((o, i) => {
      const r = R[i], m = PH ? 13 : 26; o.q.classList.toggle('off', !r); if (!r) { if (o.r) { const z = o.r; o.q.style.clipPath = `inset(${z.y + z.h / 2}px ${WD - z.x - z.w / 2}px ${HT - z.y - z.h / 2}px ${z.x + z.w / 2}px round ${rad}px)`; } o.q.classList.remove('act'); return; }
      const was = o.r; o.r = r; o.q.style.clipPath = `inset(${r.y.toFixed(1)}px ${(WD - r.x - r.w).toFixed(1)}px ${(HT - r.y - r.h).toFixed(1)}px ${r.x.toFixed(1)}px round ${rad}px)`; o.fit(!was); o.sh.style.transform = `translate3d(${r.x}px,${r.y}px,0) scale(${r.w / WD},${r.h / HT})`;
      const nk = Math.min(kk, (r.w - 2 * m) / Math.max(1, o.n.offsetWidth)); o.n.style.transform = `translate3d(${r.x + m}px,${r.y + m - 2}px,0) scale(${nk.toFixed(3)})`; o.b.style.transform = `translate3d(${r.x + m}px,${r.y + r.h - m + 2}px,0) translateY(-100%)`; o.b.style.width = r.w - 2 * m + 'px';
      o.q.classList.toggle('act', i === act); o.q.classList.toggle('slim', r.w < 700); { const room = r.h - 2 * m - o.n.offsetHeight * nk, need = o.b.offsetHeight; o.q.classList.toggle('mid', room < need + 14); o.q.classList.toggle('low', room < need - 30 || r.w < (PH ? 120 : 190)); }
    });
    if (act >= 0 && R[act]) { const r = R[act]; x.style.transform = `translate3d(${(r.x + r.w > WD - 30 ? r.x - G / 2 : r.x + r.w + G / 2) - 26}px,${(r.h > HT - 30 ? HT * .5 : r.y + r.h > HT - 30 ? r.y - G / 2 : r.y + r.h + G / 2) - 26}px,0)`; }
  }
  function set(a) { if (a >= 0 && !list(PR[a]).length) a = -1; if (a === act) return; act = a; place(); }
  let vf = null, vt = 0; const cut = () => { clearTimeout(vt); if (vf) { vf.remove(); vf = null; } };
  function start(i) { hush(); play = true; act = i; st.classList.add('play'); place(); const r = QS[i].r, v = QS[i].v; cut(); vt = setTimeout(() => { vf = el('div', 'q-v', frame(v)); Object.assign(vf.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); st.append(vf); }, CALM ? 0 : 560); }
  function stop() { cut(); if (play) { play = false; st.classList.remove('play'); act = -1; place(); } }
  return {
    layout() { PH = phone(root); WD = st.clientWidth; HT = st.clientHeight; if (!WD) return; st.classList.add('still'); stop(); place(); void st.offsetWidth; st.classList.remove('still'); },
    on() { clearInterval(tick); if (!CALM) tick = setInterval(() => { if (act >= 0 || play || D.hidden) return; for (let k = 0; k < N; k++) { const o = QS[turn++ % N]; if (list(o.p).length) { o.next(); break; } } }, 1500); },
    off() { clearInterval(tick); stop(); set(-1); }, stop, set, start, QS
  };
};

/* ---------- 2: two floors. Type beats above, tutorials below, nothing else. The floor the pointer is on
   takes the height by itself and shows who made what; the other stays in sight ---------- */
V[2] = root => {
  const st = el('div', 'fl'), FS = []; root.append(st); let op = -1, away = 0, WD = 0, HT = 0, PH = false;
  [['beat', BEATS], ['tuto', TUTOS]].forEach(([k, L], i) => {
    const W2 = PR.filter(p => p[k].length), d = el('section', 'fl-s ' + k, `<canvas></canvas><div class="fl-p">${L.slice(0, 5).map((v, n) => `<img src="${sqr(v)}" alt="" decoding="async" style="--n:${n}">`).join('')}</div>
      <button type="button" class="fl-o" aria-label="${KIND[k]}"></button><h2 class="nmr">${marks(L)}<span>${KIND[k]}</span></h2><div class="fl-w">${W2.map(p => `<span class="nmr">${mark(p.by)}${nm(p.by)}</span>`).join('')}</div>
      <div class="fl-b"><div class="fl-v"><div></div><footer><h3></h3><p></p><button type="button" class="btn sm pri">Close</button></footer></div><div class="fl-r">${W2.map(p => `<div class="fl-l"><h3 class="nmr">${mark(p.by)}${nm(p.by)}</h3><div>${p[k].map((v, n) => `<button type="button" data-id="${v.id}" style="--n:${n}" aria-label="${esc(v.t)}"><i><img src="${pict(v)}" alt="" decoding="async"></i><b>${esc(k === 'beat' ? v.n : full(v))}</b></button>`).join('')}</div></div>`).join('')}</div></div>`);
    st.append(d); const o = { d, k, L, h: $('h2', d), w: $('.fl-w', d), v: $('.fl-v>div', d), t: $('.fl-v h3', d), q: $('.fl-v p', d), f: null }; FS.push(o); pic(sqr(L[0]), im => soft($('canvas', d), im));
    /* nothing to click: where the pointer goes, the floor opens. While a video plays, the other floor waits for a click */
    d.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; clearTimeout(away); if (!FS.some(x => x.f)) open(i); }); $('.fl-o', d).onclick = () => { if (op !== i) { FS.forEach(quiet); open(i); } else if (PT === 'touch') { quiet(o); open(-1); } };
    $('.fl-r', d).addEventListener('click', e => { const b = e.target.closest('button'); if (b) play(o, BY[b.dataset.id]); }); $('.fl-v .btn', d).onclick = () => quiet(o);
  });
  st.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; clearTimeout(away); away = setTimeout(() => { if (!FS.some(x => x.f)) open(-1); }, 320); });
  const open = i => { if (i !== op) { op = i; place(); } };
  function play(o, v) { if (o.f) o.f.remove(); hush(); o.f = el('div', 'sn-v', frame(v)); o.v.append(o.f); o.t.textContent = full(v); o.q.innerHTML = line(v); o.d.classList.add('live'); $$('.fl-r button', o.d).forEach(b => b.classList.toggle('on', b.dataset.id === v.id)); }
  function quiet(o) { if (!o.f) return; o.f.remove(); o.f = null; o.d.classList.remove('live'); $$('.fl-r .on', o.d).forEach(b => b.classList.remove('on')); }
  function place() {
    const G = PH ? 8 : 12, band = PH ? 64 : clamp(HT * .15, 78, 118), full1 = HT - band - G, H2 = HT - G, big = clamp(Math.min((WD * (PH ? .84 : .47)) / 4.75, HT * .27), 38, 190), sm = PH ? 32 : 74; let y = 0;
    st.style.setProperty('--fh', full1 + 'px'); st.style.setProperty('--big', big + 'px');
    FS.forEach((o, i) => {
      const s = op < 0 ? H2 * .5 : op === i ? full1 : band, k = op < 0 ? 1 : sm / big, cap = big * .72 * k, m = PH ? 16 : 34;
      o.d.style.transform = `translate3d(0,${y}px,0)`; o.d.style.clipPath = `inset(0px 0px ${Math.max(0, full1 - s)}px 0px round ${PH ? 20 : 28}px)`;
      o.h.style.transform = `translate3d(${m}px,${op === i ? (PH ? 20 : 30) : op < 0 && PH ? 22 : (s - cap) / 2 - (op < 0 ? 26 : 0)}px,0) scale(${k})`; o.w.style.transform = `translate3d(${op < 0 ? m : WD - m}px,${op < 0 ? (PH ? 22 + cap + 16 : (s + cap) / 2 + 8) : op === i ? (PH ? 20 : 34) : s / 2 - 16}px,0) translateX(${op < 0 ? 0 : -100}%)`;
      o.d.classList.toggle('open', op === i); o.d.classList.toggle('band', op >= 0 && op !== i); y += s + G;
    });
  }
  const stop = () => FS.forEach(quiet);
  return { layout() { WD = root.clientWidth; HT = root.clientHeight; if (!WD) return; PH = phone(root); st.classList.add('still'); place(); void st.offsetWidth; st.classList.remove('still'); }, on() {}, off: stop, stop, open };
};

/* ---------- 4: the crates. A crate for each producer. His sleeves stand in it with their name on the edge, behind white divider
   cards that part the tutorials from the type beats, as in a shop. Nothing tumbles: the sleeve under the pointer only lifts a
   little, and the one in front shows it whole ---------- */
V[4] = root => {
  const cr = el('div', 'cr'), CS = [], pn = Panel(root), B = Back(); root.append(cr); let PH = false;
  PR.forEach(p => {
    /* from the back of the crate to the front: the tutorials under their card, then the type beats under theirs */
    const K = ['tuto', 'beat'].filter(k => p[k].length), two = K.length > 1, rows = K.flatMap(k => [k, ...p[k].slice(0, two ? 6 : 8)]), at = []; let n = 0; rows.forEach(v => { at.push(n); n += typeof v === 'string' ? 1.45 : 1; }); const d = el('section', 'cr-c');
    d.innerHTML = `<div class="cr-s">${rows.map((v, i) => (typeof v === 'string' ? `<div class="cr-v" style="--i:${at[i]}"><b>${KIND[v]}</b></div>` : `<button type="button" class="cr-i" style="--i:${at[i]}" data-id="${v.id}" aria-label="${esc(v.t)}"><img src="${sqr(v)}" alt="" decoding="async"><b>${esc(v.n)}</b></button>`)).join('')}
      <div class="cr-f" style="--i:${n}"><img alt="" decoding="async"><img alt="" decoding="async"><div><u></u><h3></h3><p></p></div><i>${PLAYI}</i></div></div><div class="cr-p"><h2 class="nmr">${markLink(p)}${nm(p.by)}</h2></div>`;
    cr.append(d); const o = { d, p, n, v: null, k: 0, s: $('.cr-s', d), f: $('.cr-f', d), im: $$('.cr-f>img', d), u: $('u', d), h: $('.cr-f h3', d), q: $('.cr-f p', d), b: $$('.cr-i', d), rows }; CS.push(o);
    o.show = (v, quiet) => { if (v === o.v) return; o.v = v; o.k = 1 - o.k; const a = o.im[o.k]; a.src = sqr(v); a.classList.add('on'); o.im[1 - o.k].classList.remove('on'); o.u.innerHTML = tag(v); o.h.textContent = v.n; o.q.textContent = `${sub(v)} · ${day(v.d)}`; o.b.forEach(b => b.classList.toggle('on', b.dataset.id === v.id)); if (!quiet) B.full(v); };
    o.show(p.v[0], true);
    o.s.addEventListener('pointerover', e => { const b = e.target.closest('.cr-i'); if (b && e.pointerType !== 'touch') o.show(BY[b.dataset.id]); });
    d.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') B.full(o.v); });
    o.s.addEventListener('click', e => { const b = e.target.closest('.cr-i'); if (b && PT === 'touch' && o.v.id !== b.dataset.id) { o.show(BY[b.dataset.id]); return; } if (b) o.show(BY[b.dataset.id]); if (b || e.target.closest('.cr-f')) pn.open(o.v, o.f.getBoundingClientRect()); });
  });
  return {
    layout() {
      const HT = root.clientHeight; if (!HT) return; PH = phone(root); const w = CS[0].d.clientWidth, pan = PH ? 74 : clamp(HT * .145, 84, 116), most = Math.max(...CS.map(o => o.n));
      /* the edge of a sleeve: as tall as the fullest crate allows */
      const face = Math.min(w, HT * (PH ? .34 : .37)), S = clamp((HT - pan + 18 - face - 8) / most, 16, 34); cr.style.setProperty('--pan', pan + 'px'); cr.style.setProperty('--w', w + 'px'); cr.style.setProperty('--s', S + 'px'); cr.style.setProperty('--fs', Math.min(88, pan * .74, (w - 34) / 3.15) + 'px');
      CS.forEach(o => { const roomy = Math.min(w * 1.12, HT - pan + 18 - o.n * S - 8); o.s.style.setProperty('--f', Math.max(face, Math.min(roomy, w * 1.12)) + 'px'); o.s.style.setProperty('--n', o.n); });
    },
    on() { B.on(); B.full(CS[0].v); }, off() { pn.close(); B.off(); }, stop() { pn.close(); }, CS
  };
};

/* ---------- 5: the choice of the player. Five producers along the bottom, as on the selection screen of a fighting game; over
   them, the two sides of the one picked: his type beats on the left, his tutorials on the right ---------- */
V[5] = root => {
  const st = el('div', 'se'), up = el('div', 'se-t'), lo = el('div', 'se-p'), SS = {}, B = Back(); st.append(up, lo); root.append(st); let who = -1, hold = 0;
  for (const k of ['beat', 'tuto']) {
    const d = el('section', 'se-s ' + k, `<header><h2 class="nmr">${marks(k === 'beat' ? BEATS : TUTOS)}<span>${KIND[k]}</span></h2><button type="button" class="btn sm pri">Close</button></header><div class="se-v"></div><div class="se-n"><h3></h3><p></p></div><div class="se-g"></div>`); up.append(d);
    const o = SS[k] = { d, h: $('h3', d), q: $('.se-n p', d), g: $('.se-g', d), L: [] };
    o.sc = Screen($('.se-v', d), { change: () => { const v = o.sc.live || o.sc.cur; if (!v) return; o.h.textContent = full(v); o.q.innerHTML = (v.k === 'beat' ? `<span class="se-k">${esc(sub(v))}</span>` : '') + `<em>${day(v.d)}</em>`; d.classList.toggle('live', !!o.sc.live); if (who >= 0 && !o.quiet) B.full(v); $$('button', o.g).forEach(b => b.classList.toggle('on', b.dataset.id === v.id)); } });
    const of = e => { const b = e.target.closest('button'); return b && BY[b.dataset.id]; };
    o.g.addEventListener('pointerover', e => { const v = of(e); if (v && e.pointerType !== 'touch' && !o.sc.live) o.sc.show(v); }); o.g.addEventListener('click', e => { const v = of(e); if (v) { SS[k === 'beat' ? 'tuto' : 'beat'].sc.stop(); o.sc.play(v); } }); $('.btn', d).onclick = () => o.sc.stop();
  }
  lo.innerHTML = PR.map((p, i) => `<button type="button" data-i="${i}" aria-label="${dn(p.by)}"><img src="${sqr(p.v[0])}" alt="" decoding="async"><h3 class="nmr">${mark(p.by)}${nm(p.by)}</h3><span>${has(p).map(k => `<u class="tg ${k}">${KIND[k]}</u>`).join('')}</span></button>`).join('');
  function pick(i) {
    if (i === who) return; who = i; const p = PR[i], K = has(p); B.full(p.v[0]); SS.beat.quiet = SS.tuto.quiet = true; $$('button', lo).forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); up.classList.toggle('solo', K.length < 2);
    for (const k of ['beat', 'tuto']) { const o = SS[k]; o.sc.stop(true); o.d.classList.remove('live'); o.d.hidden = !p[k].length; if (!p[k].length) continue; o.g.innerHTML = p[k].map(v => `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><img src="${pict(v)}" alt="" decoding="async"></button>`).join(''); o.sc.show(p[k][0]); $$('button', o.g)[0].classList.add('on'); }
    SS.beat.quiet = SS.tuto.quiet = false; up.classList.remove('in'); void up.offsetWidth; up.classList.add('in');
  }
  const live = () => SS.beat.sc.live || SS.tuto.sc.live;
  lo.addEventListener('pointerover', e => { const b = e.target.closest('button'); clearTimeout(hold); if (b && e.pointerType !== 'touch' && !live()) hold = setTimeout(() => pick(+b.dataset.i), 70); }); lo.addEventListener('pointerleave', () => clearTimeout(hold));
  lo.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { clearTimeout(hold); pick(+b.dataset.i); } });
  const stop = () => { SS.beat.sc.stop(); SS.tuto.sc.stop(); };
  return { layout() { if (!root.clientWidth) return; phone(root); st.style.setProperty('--u', Math.min(1, root.clientHeight / 790, Math.max(.6, root.clientWidth / 1480)) + 'px'); if (who < 0) pick(0); }, on() { B.on(); B.full(PR[who].v[0]); }, off() { stop(); B.off(); }, stop, pick };
};

/* ---------- 6: two wheels. The covers on one, the tutorials on the other, each turns under the finger; what stands in the
   middle is named beside it and plays ---------- */
V[6] = root => {
  const st = el('div', 'wh'), HS = [], B = Back(); root.append(st); let PH = false, HT = 0, raf = 0, last = 0, first = true;
  [['beat', BEATS], ['tuto', TUTOS]].forEach(([k, L]) => {
    const d = el('section', 'wh-h ' + k, `<h2 class="nmr">${marks(L)}<span>${KIND[k]}</span></h2><div class="wh-w">${L.map(v => `<button type="button" tabindex="-1" aria-label="${esc(v.t)}"><img src="${pict(v)}" alt="" decoding="async"><i></i></button>`).join('')}</div>
      <div class="wh-i"><h3></h3><p class="wh-k"></p><p></p><div><button type="button" class="btn pri wh-p">${PLAYI}<span>Play</span></button><button type="button" class="ic" data-d="-1" aria-label="Newer"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="st" d="M12 19V5M6 11l6-6 6 6"/></svg></button><button type="button" class="ic" data-d="1" aria-label="Older"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="st" d="M12 5v14M6 13l6 6 6-6"/></svg></button></div></div><div class="wh-v"></div>`);
    st.append(d); const o = { d, k, L, w: $('.wh-w', d), b: $$('.wh-w button', d), h: $('h3', d), q: $$('.wh-i p', d), pb: $('.wh-p', d), v: $('.wh-v', d), pos: 0, to: 0, at: -1, f: null }; HS.push(o);
    const turn = n => { o.to = Math.round(o.to) + n; go(); }; let acc = 0, dr = null;
    d.addEventListener('wheel', e => { if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; acc += e.deltaY; if (Math.abs(acc) > 42) { turn(Math.sign(acc)); acc = 0; } }, { passive: true });
    o.w.addEventListener('pointerdown', e => { dr = { y: e.clientY, p: o.to, m: 0 }; }); W.addEventListener('pointermove', e => { if (!dr) return; const z = dr.y - e.clientY; if (Math.abs(z) > 6) dr.m = 1; if (dr.m) { o.to = dr.p + z / (o.R * .45); go(); } }); const up = () => { if (!dr) return; if (dr.m) { o.to = Math.round(o.to); go(); setTimeout(() => { dr = null; }, 0); } else dr = null; }; W.addEventListener('pointerup', up); W.addEventListener('pointercancel', up);
    o.w.addEventListener('click', e => { if (dr && dr.m) return; const i = o.b.indexOf(e.target.closest('button')); if (i < 0) return; const a = off(o, i, o.to); if (Math.abs(a) < .5) play(o); else { o.to = Math.round(o.to + a); go(); } });
    $$('.ic', d).forEach(b => { b.onclick = () => turn(+b.dataset.d); }); o.pb.onclick = () => (o.f && o.on === L[o.at] ? quiet(o) : play(o));
  });
  /* a wheel has no end: how far item i stands from position p, the short way round */
  function off(o, i, p) { const n = o.L.length; return ((i - p) % n + n * 1.5) % n - n / 2; }
  function name(o) { const n = o.L.length, i = (Math.round(o.to) % n + n) % n; if (i === o.at) return; o.at = i; const v = o.L[i]; o.h.textContent = full(v); o.q[0].textContent = o.k === 'beat' ? sub(v) : ''; o.q[1].innerHTML = line(v); label(o); B.side(o.k === 'beat' ? 0 : 1, v); }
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
  return { layout() { HT = root.clientHeight; if (!HT) return; PH = phone(root); HS.forEach(o => { o.R = HT * (PH ? .4 : .46); draw(o); name(o); }); }, on() { B.on(); HS.forEach(o => { if (o.at >= 0) B.side(o.k === 'beat' ? 0 : 1, o.L[o.at]); }); if (first && !CALM) { first = false; HS.forEach((o, i) => { o.pos = i ? -5 : 7; draw(o); }); go(); } }, off() { stop(); B.off(); }, stop, HS };
};

/* ---------- 7: two halves. The videos on one screen, the type beats on the left and the tutorials on the right. The video
   plays at the top of its half, over the rest of its kind ---------- */
V[7] = root => {
  const hv = el('div', 'hv'), tip = el('div', 'tip', '<div><h3></h3><p class="mt cx-kn"></p><p class="mt cx-dt"></p></div>'), HS = []; root.append(hv, tip); let on = null, WD = 0, HT = 0, PH = false;
  [['beat', BEATS], ['tuto', TUTOS]].forEach(([k, L]) => {
    const d = el('section', 'hv-h ' + k, `<header><h2 class="nmr">${marks(L)}<span>${KIND[k]}</span></h2><p></p><button type="button" class="btn sm pri">Close</button></header><div class="hv-p"></div><div class="hv-g">${L.map(v => `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><img src="${pict(v)}" alt="" decoding="async"><b>${dn(v.by)}</b>${k === 'tuto' ? '' : `<h3>${esc(v.n)}</h3>`}<i>${PLAYI}</i></button>`).join('')}</div>`);
    hv.append(d); const o = { d, p: $('.hv-p', d), t: $('header p', d), r: $('.hv-g', d) }; HS.push(o); $('header .btn', d).onclick = stop;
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

/* ---------- 9: a line for each producer, and in two columns what he makes: a card for his type beats, a card for his
   tutorials, with their pictures, seen before anything is opened. A card opens his line on that kind; the other card stays
   beside it ---------- */
V[9] = root => {
  const ac = el('div', 'ac'), RS = []; root.append(ac); let at = 0, WD = 0, HT = 0, PH = false;
  PR.forEach((p, i) => {
    const K = has(p), card = k => (p[k].length ? `<button type="button" class="ac-c ${k}" data-k="${k}"><b>${KIND[k]}</b><span>${p[k].slice(0, k === 'beat' ? 4 : 3).map(v => `<img src="${pict(v)}" alt="" decoding="async">`).join('')}</span></button>` : '<s></s>');
    const d = el('section', 'ac-r', `<div class="ac-h"><button type="button" class="ac-o" aria-label="${dn(p.by)}"></button><h2 class="nmr">${mark(p.by)}${nm(p.by)}</h2>${card('beat')}${card('tuto')}</div>
      <div class="ac-b"><div class="ac-s"></div><div class="ac-w"><div class="ac-n"><h3></h3><p class="mt"></p><button type="button" class="btn sm pri">Close</button></div><div class="ac-g"></div></div></div>`);
    ac.append(d); const o = { d, p, k: null, h: $('.ac-n h3', d), q: $('.ac-n p', d), g: $('.ac-g', d) }; RS.push(o);
    o.sc = Screen($('.ac-s', d), { change: () => tell(o) });
    o.kind = k => { if (o.k === k) return; o.k = k; o.sc.stop(true); o.g.className = 'ac-g ' + k;
      o.g.innerHTML = p[k].map(v => `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><img src="${pict(v)}" alt="" decoding="async">${k === 'beat' ? `<h3>${esc(v.n)}</h3>` : ''}</button>`).join('');
      $$('.ac-c', d).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k))); o.sc.show(p[k][0]); tell(o); o.d.classList.remove('sw'); void o.d.offsetWidth; o.d.classList.add('sw'); };
    o.kind(K[0]);
    const open = () => { if (at === i) return false; RS[at].sc.stop(); at = i; place(); return true; };
    $('.ac-o', d).onclick = () => { if (!open()) o.sc.stop(); }; $$('.ac-c', d).forEach(b => { b.onclick = () => { open(); o.kind(b.dataset.k); }; });
    $('.ac-n .btn', d).onclick = () => o.sc.stop();
    const of = e => { const b = e.target.closest('button'); return b && BY[b.dataset.id]; };
    o.g.addEventListener('pointerover', e => { const v = of(e); if (v && e.pointerType !== 'touch' && !o.sc.live) o.sc.show(v); }); o.g.addEventListener('click', e => { const v = of(e); if (v) o.sc.play(v); });
  });
  function tell(o) { const v = o.sc.live || o.sc.cur; if (!v) return; o.d.classList.toggle('live', !!o.sc.live); o.h.textContent = full(v); o.q.textContent = `${v.k === 'tuto' ? 'Tutorial' : sub(v)} · ${day(v.d)}`; $$('button', o.g).forEach(b => b.classList.toggle('on', b.dataset.id === v.id)); }
  function place() {
    const n = RS.length, G = PH ? 7 : 9, ch = PH ? 54 : Math.round(clamp(HT * .118, 58, 96)), fh = HT - (n - 1) * (ch + G); let y = 0; ac.style.setProperty('--ch', ch + 'px'); ac.style.setProperty('--fh', fh + 'px');
    RS.forEach((o, i) => { const s = i === at ? fh : ch; o.d.style.transform = `translate3d(0,${y}px,0)`; o.d.style.clipPath = `inset(0px 0px ${fh - s}px 0px round ${PH ? 17 : 24}px)`; o.d.classList.toggle('open', i === at); y += s + G; });
  }
  const stop = () => RS.forEach(o => o.sc.stop());
  return { layout() { WD = root.clientWidth; HT = root.clientHeight; if (!WD) return; PH = phone(root); ac.classList.add('still'); place(); void ac.offsetWidth; ac.classList.remove('still'); }, on() {}, off: stop, stop };
};

/* ---------- 10: the shelf. Above, the tutorials: tapes, with their title written on the label. Below, the type beats: records.
   Two objects, so one never takes one for the other. The pointer pulls one out and shows its cover ---------- */
V[10] = root => {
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
ALL.forEach(v => { pic(pict(v)); });
{ const k = +location.hash.slice(1); mount(V[k] ? k : 1); }
if (D.fonts) D.fonts.ready.then(() => { if (cur) cur.api.layout(); });
W.__cx = { mount, get api() { return cur.api; }, get root() { return cur.root; }, ALL, PR };
AW.go(AW.CONTI, { fast: true }); see();
})();
