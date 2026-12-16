/* Content: ten sketches of the section, mounted in the real page in place of the current plate. Five producers, two kinds of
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
const PR = CX.channels.filter((c, i, L) => L.findIndex(x => x.by === c.by) === i).map(c => { const v = ALL.filter(x => x.by === c.by); return { by: c.by, url: c.url, v, beat: v.filter(x => x.k === 'beat'), tuto: v.filter(x => x.k === 'tuto') }; });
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
    show(v) { if (live || v === cur) return; cur = v; im.className = v.k === 'tuto' ? 'wide' : ''; im.src = pict(v); b.setAttribute('aria-label', 'Play: ' + v.t); pic(pict(v), p => { if (cur === v) soft(cv, p); }); if (o.change) o.change(); },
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

/* ---------- 1: a screen for each producer. All on at once; the lines that part them move and give their room to the one you are
   on. An odd number of producers leaves a screen free: it holds the choice between type beats and tutorials. A producer who has
   none of what is chosen goes dark and the others take his room. (Mike Figgis, Timecode, 2000) ---------- */
V[1] = root => {
  const G = 10, st = el('div', 'q4'), QS = [], N = PR.length; let act = -1, play = false, mode = 'all', tick = 0, turn = 0, WD = 0, HT = 0, PH = false, kk = 1; root.append(st);
  const list = p => (mode === 'all' ? p.v : p[mode]);
  PR.forEach((p, i) => {
    const q = el('section', 'q');
    q.innerHTML = `<canvas class="q-bg"></canvas><div class="q-b">${p.v.map(v => `<img src="${sqr(v)}" alt="" decoding="async">`).join('')}</div>
      <div class="q-t"><h2 class="nmr">${nm(p.by)}${markLink(p)}</h2><div class="q-c"><u></u><h3></h3><p class="mt q-kd"></p><p class="mt q-dt"></p></div>
      <div class="q-x">${has(p).map(k => `<div class="q-g ${k}"><small>${KIND[k]}</small><div class="q-th">${p[k].map(v => `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><img src="${sqr(v)}" alt=""></button>`).join('')}</div></div>`).join('')}</div></div>`;
    st.append(q); const o = { q, p, v: null, box: $('.q-b', q), im: $$('.q-b img', q), bg: $('.q-bg', q), t: $('.q-t', q), u: $('u', q), h: $('h3', q), kd: $('.q-kd', q), dt: $('.q-dt', q), th: $$('.q-th button', q) }; QS.push(o);
    o.show = v => { if (v === o.v) return; if (o.v) o.im[p.v.indexOf(o.v)].classList.remove('on'); o.v = v; o.im[p.v.indexOf(v)].classList.add('on'); o.th.forEach(b => b.classList.toggle('on', b.dataset.id === v.id)); o.u.innerHTML = tag(v); o.h.textContent = v.n; o.kd.textContent = sub(v); o.dt.textContent = day(v.d); pic(sqr(v), im => { if (o.v === v) soft(o.bg, im); }); };
    /* changing channel: his two kinds in turn */
    o.next = () => { const L = list(p), k = L.indexOf(o.v); if (mode === 'all' && p.beat.length && p.tuto.length) { const z = p[o.v.k === 'beat' ? 'tuto' : 'beat']; o.n = (o.n || 0) + 1; o.show(z[(o.n >> 1) % z.length]); } else if (L.length) o.show(L[(k + 1) % L.length]); };
    o.show(p.v[0]);
    q.addEventListener('pointerenter', e => { if (!play && e.pointerType !== 'touch') set(i); });
    let acc = 0; q.addEventListener('wheel', e => { const L = list(p); if (play || !L.length || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; acc += e.deltaY; if (Math.abs(acc) > 50) { o.show(L[(L.indexOf(o.v) + Math.sign(acc) + L.length) % L.length]); acc = 0; } }, { passive: true });
    o.th.forEach(b => { b.addEventListener('pointerenter', () => { if (!play) o.show(BY[b.dataset.id]); }); b.addEventListener('click', e => { if (PT === 'touch') { e.stopPropagation(); o.show(BY[b.dataset.id]); } }); });
    q.addEventListener('click', e => { if (e.target.closest('a') || !list(p).length) return; if (play) { if (i === act) return; cut(); start(i); return; } if (act !== i) { set(i); return; } start(i); });
  });
  const ch = el('div', 'q-m', `<button type="button" data-k="beat"><span>Type beats</span><i></i></button><button type="button" data-k="tuto"><span>Tutorials</span><i></i></button>`); st.append(ch);
  ch.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; stop(); mode = mode === b.dataset.k ? 'all' : b.dataset.k; act = -1; QS.forEach(o => { const L = list(o.p); if (L.length && !L.includes(o.v)) o.show(L[0]); }); mark1(); });
  ch.addEventListener('pointerenter', e => { if (!play && e.pointerType !== 'touch') set(-1); });
  st.addEventListener('pointerleave', e => { if (!play && e.pointerType !== 'touch') set(-1); });
  const x = el('button', 'rx', XI); x.type = 'button'; x.setAttribute('aria-label', 'Close the video'); x.onclick = e => { e.stopPropagation(); stop(); }; st.append(x);
  /* the lines: each row has its own */
  function rects(a, p) {
    const C = PH ? 2 : N <= 4 ? 2 : 3, R = Math.ceil((N + (N % 2 ? 1 : 0)) / C), A = a >= 0 ? [a % C, Math.floor(a / C)] : null, w = c => (c === a ? (PH ? 4.2 : 2.15) : c >= N ? (a >= 0 ? .8 : 1) : list(PR[c]).length ? 1 : .3), out = [];
    let pw = 0, ph = 0; if (p) { pw = WD * (PH ? .9 : .68); ph = pw * 9 / 16; if (ph > HT * .8) { ph = HT * .8; pw = ph * 16 / 9; } }
    const H0 = HT - G * (R - 1), rw = r => (A && A[1] === r ? (PH ? 3.4 : 1.8) : 1), sr = Array.from({ length: R }, (_, r) => rw(r)).reduce((x, y) => x + y, 0); let y = 0;
    for (let r = 0; r < R; r++) {
      const me = A && A[1] === r, h = p ? (me ? ph : (H0 - ph) / (R - 1)) : H0 * rw(r) / sr, W0 = WD - G * (C - 1), cs = Array.from({ length: C }, (_, c) => r * C + c), sw1 = cs.reduce((s, c) => s + (p && c === a ? 0 : w(c)), 0); let x1 = 0;
      for (const c of cs) { const cw = p && me ? (c === a ? pw : (W0 - pw) * w(c) / sw1) : W0 * w(c) / sw1; out[c] = { x: x1, y, w: cw, h }; x1 += cw + G; } y += h + G;
    }
    return out;
  }
  function place() {
    const R = rects(act, play), B = Math.round(HT * (PH ? .5 : .62)); kk = PH ? .5 : Math.min(1, HT / 780, WD / 1480); st.style.setProperty('--k', kk.toFixed(3));
    QS.forEach(o => { o.nw = $('h2', o.q).offsetWidth; }); const NW = Math.max(...QS.map(o => o.nw));
    QS.forEach((o, i) => {
      const r = R[i], off = !list(o.p).length, nw = (i === act || off ? o.nw : NW) * kk + 44, top = (PH ? 58 : 98) * kk + (PH ? 14 : 0); o.r = r;
      o.q.style.clipPath = `inset(${r.y}px ${WD - r.x - r.w}px ${HT - r.y - r.h}px ${r.x}px round ${PH ? 18 : 26}px)`; o.bg.style.transform = `translate3d(${r.x}px,${r.y}px,0) scale(${r.w / WD},${r.h / HT})`;
      /* one rule for every picture: a square in the corner, as tall as its screen allows */
      let z = PH ? Math.min(r.w, r.h - (i === act ? 190 : 46)) : Math.min(r.h, r.w * (i === act ? .6 : .62)); if (!PH && r.w - z < nw) z = Math.min(z, r.h - top); z = Math.max(1, z);
      o.box.style.width = o.box.style.height = B + 'px'; o.box.style.transform = `translate3d(${r.x + r.w - B}px,${r.y + r.h - B}px,0) scale(${z / B})`;
      const m = PH ? 13 : 26; o.t.style.transform = `translate3d(${r.x + m}px,${r.y + m}px,0) scale(${kk})`; o.t.style.setProperty('--tw', Math.max(110, (PH ? r.w - 2 * m : r.w - z - m - 18) / kk) + 'px');
      o.q.classList.toggle('off', off); o.q.classList.toggle('act', i === act); o.q.classList.toggle('low', r.h < 230 * kk || r.w < o.nw * kk + 30 || (i !== act && r.w - z < 120 * kk)); o.q.classList.toggle('tiny', r.w < o.nw * kk + 30);
    });
    { const r = R[N] || { x: WD * .5 - 170, y: HT * .5 - 60, w: 340, h: 120 }, s = Math.min((r.w - (PH ? 20 : 48)) / ch.offsetWidth, (r.h - 24) / 250, 1); ch.style.transform = `translate3d(${r.x + r.w / 2}px,${r.y + r.h / 2}px,0) translate(-50%,-50%) scale(${Math.max(.1, s).toFixed(3)})`; }
    if (act >= 0) { const r = R[act]; x.style.transform = `translate3d(${(r.x + r.w > WD - 30 ? r.x - G / 2 : r.x + r.w + G / 2) - 26}px,${(r.y + r.h > HT - 30 ? r.y - G / 2 : r.y + r.h + G / 2) - 26}px,0)`; }
  }
  function mark1() { $$('button', ch).forEach(b => b.setAttribute('aria-pressed', String(mode === b.dataset.k))); ch.classList.toggle('sel', mode !== 'all'); place(); }
  function set(a) { if (a >= 0 && !list(PR[a]).length) a = -1; if (a === act) return; act = a; place(); }
  let vf = null, vt = 0; const cut = () => { clearTimeout(vt); if (vf) { vf.remove(); vf = null; } };
  function start(i) { hush(); play = true; act = i; st.classList.add('play'); place(); const r = QS[i].r, v = QS[i].v; cut(); vt = setTimeout(() => { vf = el('div', 'q-v', frame(v)); Object.assign(vf.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); st.append(vf); }, CALM ? 0 : 560); }
  function stop() { cut(); if (play) { play = false; st.classList.remove('play'); act = -1; place(); } }
  return {
    layout() { WD = root.clientWidth; HT = root.clientHeight; if (!WD) return; PH = phone(root); st.classList.add('still'); stop(); mark1(); void st.offsetWidth; st.classList.remove('still'); },
    on() { clearInterval(tick); if (!CALM) tick = setInterval(() => { if (act >= 0 || play || D.hidden) return; for (let k = 0; k < N; k++) { const o = QS[turn++ % N]; if (list(o.p).length) { o.next(); break; } } }, 1300); },
    off() { clearInterval(tick); stop(); set(-1); }, stop, set, start, QS
  };
};

/* ---------- 2: two floors. Type beats above, tutorials below, nothing else: one chooses. The floor one opens takes the height
   and shows who made what; the other stays in sight, one click away ---------- */
V[2] = root => {
  const st = el('div', 'fl'), FS = []; root.append(st); let op = -1, hv = -1, WD = 0, HT = 0, PH = false;
  [['beat', BEATS], ['tuto', TUTOS]].forEach(([k, L], i) => {
    const W2 = PR.filter(p => p[k].length), d = el('section', 'fl-s ' + k, `<canvas></canvas><div class="fl-p">${L.slice(0, 5).map((v, n) => `<img src="${pict(v)}" alt="" decoding="async" style="--n:${n}">`).join('')}</div>
      <button type="button" class="fl-o" aria-label="${KIND[k]}"></button><h2>${KIND[k]}</h2><div class="fl-w">${W2.map(p => `<span class="nmr">${nm(p.by)}${mark(p.by)}</span>`).join('')}</div>
      <div class="fl-b"><div class="fl-v"><div></div><footer><h3></h3><p></p><button type="button" class="btn sm pri">Close</button></footer></div><div class="fl-r">${W2.map(p => `<div class="fl-l"><h3 class="nmr">${nm(p.by)}${mark(p.by)}</h3><div>${p[k].map(v => `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><i><img src="${pict(v)}" alt="" decoding="async"></i><b>${esc(k === 'beat' ? v.n : full(v))}</b></button>`).join('')}</div></div>`).join('')}</div></div>`);
    st.append(d); const o = { d, k, L, h: $('h2', d), w: $('.fl-w', d), v: $('.fl-v>div', d), t: $('.fl-v h3', d), q: $('.fl-v p', d), f: null }; FS.push(o); pic(sqr(L[0]), im => soft($('canvas', d), im));
    $('.fl-o', d).onclick = () => { if (op === i) { quiet(o); op = -1; } else { if (op >= 0) quiet(FS[op]); op = i; } place(); };
    d.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { hv = i; if (op < 0) place(); } }); d.addEventListener('pointerleave', () => { hv = -1; if (op < 0) place(); });
    $('.fl-r', d).addEventListener('click', e => { const b = e.target.closest('button'); if (b) play(o, BY[b.dataset.id]); }); $('.fl-v .btn', d).onclick = () => quiet(o);
  });
  function play(o, v) { if (o.f) o.f.remove(); hush(); o.f = el('div', 'sn-v', frame(v)); o.v.append(o.f); o.t.textContent = full(v); o.q.innerHTML = line(v); o.d.classList.add('live'); $$('.fl-r button', o.d).forEach(b => b.classList.toggle('on', b.dataset.id === v.id)); }
  function quiet(o) { if (!o.f) return; o.f.remove(); o.f = null; o.d.classList.remove('live'); $$('.fl-r .on', o.d).forEach(b => b.classList.remove('on')); }
  function place() {
    const G = PH ? 8 : 12, band = PH ? 64 : clamp(HT * .15, 78, 118), full1 = HT - band - G, H2 = HT - G, big = clamp(Math.min((WD * (PH ? .86 : .54)) / 4.35, HT * .31), 40, 230), sm = PH ? 34 : 78; let y = 0;
    st.style.setProperty('--fh', full1 + 'px'); st.style.setProperty('--big', big + 'px');
    FS.forEach((o, i) => {
      const s = op < 0 ? H2 * (hv < 0 || PH ? .5 : hv === i ? .57 : .43) : op === i ? full1 : band, k = op < 0 ? 1 : sm / big, cap = big * .72 * k, m = PH ? 16 : 34;
      o.d.style.transform = `translate3d(0,${y}px,0)`; o.d.style.clipPath = `inset(0px 0px ${Math.max(0, full1 - s)}px 0px round ${PH ? 20 : 28}px)`;
      o.h.style.transform = `translate3d(${m}px,${op === i ? (PH ? 20 : 30) : (s - cap) / 2 - (op < 0 ? (PH ? 16 : 26) : 0)}px,0) scale(${k})`; o.w.style.transform = `translate3d(${op < 0 ? m : WD - m}px,${op < 0 ? (s + cap) / 2 + (PH ? 2 : 8) : op === i ? (PH ? 20 : 34) : s / 2 - 16}px,0) translateX(${op < 0 ? 0 : -100}%)`;
      o.d.classList.toggle('open', op === i); o.d.classList.toggle('band', op >= 0 && op !== i); o.d.classList.toggle('hot', op < 0 && hv === i); y += s + G;
    });
  }
  const stop = () => FS.forEach(quiet);
  return { layout() { WD = root.clientWidth; HT = root.clientHeight; if (!WD) return; PH = phone(root); st.classList.add('still'); place(); void st.offsetWidth; st.classList.remove('still'); }, on() {}, off: stop, stop, open(i) { op = i; place(); } };
};

/* ---------- 3: both sides. One wall of tiles that turn over. One big switch: on both, the type beats hold the left half and the
   tutorials the right; on one kind, every tile turns and the wall is his, always from the newest to the oldest ---------- */
V[3] = root => {
  const st = el('div', 'fp'), N = 24, pn = Panel(root, () => $$('.on', gr).forEach(b => b.classList.remove('on'))); let C = 6, mode = 'both', PH = false, TS = [], c0 = 0;
  const sw = el('div', 'fp-s', `<i></i><button type="button" data-k="beat"><span>${KIND.beat}</span>${marks(BEATS)}</button><em>${CROSS}</em><button type="button" data-k="tuto"><span>${KIND.tuto}</span>${marks(TUTOS)}</button>`), gr = el('div', 'fp-g'); st.append(sw, gr); root.append(st);
  /* what a tile holds in each position of the switch */
  const want = i => { const c = i % C, r = Math.floor(i / C), h = C / 2; return mode === 'beat' ? BEATS[i] : mode === 'tuto' ? TUTOS[i] : c < h ? BEATS[r * h + c] : TUTOS[r * h + c - h]; };
  const face = v => (v ? `<button type="button" class="${v.k}" data-id="${v.id}" aria-label="${esc(v.t)}"><img src="${pict(v)}" alt="" decoding="async">${v.k === 'beat' ? `<h3>${esc(v.n)}</h3>` : ''}<b>${dn(v.by)}</b><u>${PLAYI}</u></button>` : `<span>${CROSS}</span>`);
  const tabs = () => { sw.className = 'fp-s ' + mode; $$('button', sw).forEach(b => b.setAttribute('aria-pressed', String(mode === 'both' || mode === b.dataset.k))); };
  function build() {
    gr.style.gridTemplateColumns = `repeat(${C},1fr)`; gr.style.gridTemplateRows = `repeat(${N / C},1fr)`; gr.innerHTML = Array(N).fill('<div class="fp-t"><div><div class="fp-f"></div><div class="fp-f fp-k"></div></div></div>').join('');
    TS = [...gr.children].map((t, i) => { const o = { i, w: t.firstChild, f: [...t.firstChild.children], n: 0, v: want(i) }; o.f[0].innerHTML = face(o.v); o.f[1].classList.add('hid'); return o; }); tabs();
  }
  function turn(from) {
    tabs(); TS.forEach(o => {
      const v = want(o.i); if (v === o.v) return; o.v = v; o.n++; const s = o.n % 2, c = o.i % C, r = Math.floor(o.i / C); o.f[s].innerHTML = face(v); o.f[s].classList.remove('hid'); o.f[1 - s].classList.add('hid');
      o.w.style.transitionDelay = CALM ? '0s' : (Math.abs(c - (from === 'tuto' ? C - 1 : 0)) * 48 + r * 32) + 'ms'; o.w.style.transform = `rotateY(${o.n * 180}deg)`;
    });
  }
  sw.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; mode = mode === b.dataset.k ? 'both' : b.dataset.k; turn(b.dataset.k); });
  gr.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('.on', gr).forEach(x => x.classList.remove('on')); if (pn.v && pn.v.id === b.dataset.id) { pn.close(); return; } pn.open(BY[b.dataset.id], b.getBoundingClientRect()); b.classList.add('on'); });
  return { layout() { const w = root.clientWidth; if (!w) return; PH = phone(root); C = PH ? 4 : 6; if (C !== c0) { c0 = C; build(); } }, on() {}, off() { pn.close(); }, stop() { pn.close(); }, set(m) { mode = m; turn(m); } };
};

/* ---------- 4: the crates. A crate for each producer, his uploads standing in it like records, the newest in front. The
   pointer digs: the sleeves in front fall towards you, the one you reach stands up. Type beats and tutorials are parted by a
   divider card with its tab up, as in a shop; the two names on the crate go straight to one or the other ---------- */
V[4] = root => {
  const cr = el('div', 'cr'), CS = [], pn = Panel(root), TAB = 24; root.append(cr);
  PR.forEach(p => {
    const K = has(p), two = K.length > 1, m = two ? 6 : 8, A = p[K[0]].slice(0, m), B = two ? p[K[1]].slice(0, m) : [], d = el('section', 'cr-c'), cutAt = two ? A.length : -1, SQ = two ? [...A, null, ...B] : A;
    d.innerHTML = `<div class="cr-t"><h3></h3><p class="mt cr-kd"></p><p class="mt cr-dt"></p></div><div class="cr-s">${SQ.map(v => (v ? `<button type="button" tabindex="-1" aria-label="${esc(v.t)}"><img src="${sqr(v)}" alt="" decoding="async"><i></i></button>` : `<div class="cr-v"><b>${KIND[K[1]]}</b></div>`)).join('')}</div>
      <div class="cr-p">${markLink(p)}<h2>${nm(p.by)}</h2><div class="cr-k${two ? ' two' : ''}">${K.map(k => `<button type="button" data-k="${k}"${two ? '' : ' tabindex="-1"'}>${KIND[k]}</button>`).join('')}</div></div>`;
    cr.append(d); const o = { d, p, at: -1, pin: 0, b: [...$('.cr-s', d).children], s: $('.cr-s', d), h: $('h3', d), kd: $('.cr-kd', d), dt: $('.cr-dt', d), kb: $$('.cr-k button', d), Z: 0, S: 20, H: 0, back: 0 }; CS.push(o);
    const off = j => j * o.S + (two && j > cutAt ? TAB : 0);
    o.set = k => {
      k = clamp(k, 0, SQ.length - 1); if (SQ[k] === null) k++; if (k === o.at) return; o.at = k; const v = SQ[k]; o.h.textContent = v.n; o.kd.textContent = sub(v); o.dt.textContent = day(v.d); o.kb.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === v.k)));
      o.b.forEach((b, j) => {
        const sh = $('i', b), dv = SQ[j] === null; b.style.zIndex = 40 - j;
        if (j < k) { const a = k - 1 - j; b.style.transform = `translate3d(0,${26 + Math.min(a, 8) * 7}px,0) perspective(1300px) rotateX(${-62 - Math.min(a, 9) * 2.4}deg) scale(1)`; if (sh) sh.style.opacity = .34 + Math.min(a, 8) * .05; b.classList.toggle('down', dv); }
        else { const a = j - k, up = j === k ? 12 : 0, z = 1 - a * .009 - k * .003, lift = off(j) - off(k) + off(k) * (o.ph ? .22 : .7) + up; b.style.transform = `translate3d(0,${-(lift + (1 - z) * o.Z)}px,0) perspective(1300px) rotateX(${j === k ? 0 : 3}deg) scale(${z.toFixed(3)})`; if (sh) sh.style.opacity = a ? .14 + Math.min(.28, a * .03) : 0; b.classList.remove('down'); }
      });
    };
    const pick = e => { const r = o.s.getBoundingClientRect(), y = e.clientY - r.top; clearTimeout(o.back); if (e.target.closest('.cr-p')) return; let j = 0; while (j < SQ.length - 1 && y < o.H - o.Z - off(j)) j++; o.set(j); };
    d.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' || e.buttons) pick(e); }); let was = 0; d.addEventListener('pointerdown', e => { was = o.at; if (e.pointerType === 'touch') pick(e); });
    d.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; clearTimeout(o.back); o.back = setTimeout(() => o.set(o.pin), 260); });
    let acc = 0; d.addEventListener('wheel', e => { if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; acc += e.deltaY; if (Math.abs(acc) > 44) { const s = Math.sign(acc); o.set(o.at + s + (SQ[o.at + s] === null && s < 0 ? -1 : 0)); acc = 0; } }, { passive: true });
    if (two) o.kb.forEach(b => b.addEventListener('click', e => { e.stopPropagation(); clearTimeout(o.back); o.pin = b.dataset.k === K[0] ? 0 : cutAt + 1; o.set(o.pin); }));
    d.addEventListener('click', e => { if (e.target.closest('a,.cr-k') || (PT === 'touch' && was !== o.at)) return; pn.open(SQ[o.at], o.b[o.at].getBoundingClientRect()); });
  });
  return {
    layout() {
      const HT = root.clientHeight; if (!HT) return; const PH = phone(root), cw = CS[0].d.clientWidth, pan = PH ? 104 : clamp(HT * .24, 120, 192);
      cr.style.setProperty('--ph', pan + 'px'); cr.style.setProperty('--ts', (PH ? 13 : Math.min(42, (cw - 8) / 7.4)) + 'px'); cr.style.setProperty('--fs', Math.min(118, pan * .56, (cw - (PH ? 8 : 34)) / 2.62) + 'px'); cr.classList.toggle('nar', cw < 250);
      CS.forEach(o => { o.ph = PH; const w = o.d.clientWidth, top = PH ? 50 : w < 250 ? 124 : 116, foot = pan - 34, n = o.b.length - 1, x = o.b.some(b => b.classList.contains('cr-v')) ? TAB : 0; o.H = HT - top - foot; o.s.style.top = top + 'px'; o.s.style.height = o.H + 'px'; o.S = clamp((o.H - x - w * .92) / (n + .5), 11, 40); o.Z = Math.min(w, o.H - x - o.S * (n + .5)); o.b.forEach(b => { b.style.width = b.style.height = o.Z + 'px'; b.style.left = (w - o.Z) / 2 + 'px'; }); const k = Math.max(0, o.at); o.at = -1; o.set(k); });
    },
    on() {}, off() { pn.close(); }, stop() { pn.close(); }, CS
  };
};

/* ---------- 5: the choice of the player. Five producers along the bottom, as on the selection screen of a fighting game; over
   them, the two sides of the one picked: his type beats on the left, his tutorials on the right ---------- */
V[5] = root => {
  const st = el('div', 'se'), up = el('div', 'se-t'), lo = el('div', 'se-p'), SS = {}; st.append(up, lo); root.append(st); let who = -1, hold = 0;
  for (const k of ['beat', 'tuto']) {
    const d = el('section', 'se-s ' + k, `<header><h2>${KIND[k]}</h2><button type="button" class="btn sm pri">Close</button></header><div class="se-v"></div><div class="se-n"><h3></h3><p></p></div><div class="se-g"></div>`); up.append(d);
    const o = SS[k] = { d, h: $('h3', d), q: $('.se-n p', d), g: $('.se-g', d), L: [] };
    o.sc = Screen($('.se-v', d), { change: () => { const v = o.sc.live || o.sc.cur; if (!v) return; o.h.textContent = full(v); o.q.innerHTML = (v.k === 'beat' ? `<span class="se-k">${esc(sub(v))}</span>` : '') + `<em>${day(v.d)}</em>`; d.classList.toggle('live', !!o.sc.live); $$('button', o.g).forEach(b => b.classList.toggle('on', b.dataset.id === v.id)); } });
    const of = e => { const b = e.target.closest('button'); return b && BY[b.dataset.id]; };
    o.g.addEventListener('pointerover', e => { const v = of(e); if (v && e.pointerType !== 'touch' && !o.sc.live) o.sc.show(v); }); o.g.addEventListener('click', e => { const v = of(e); if (v) { SS[k === 'beat' ? 'tuto' : 'beat'].sc.stop(); o.sc.play(v); } }); $('.btn', d).onclick = () => o.sc.stop();
  }
  lo.innerHTML = PR.map((p, i) => `<button type="button" data-i="${i}" aria-label="${dn(p.by)}"><img src="${sqr(p.v[0])}" alt="" decoding="async"><h3 class="nmr">${nm(p.by)}${mark(p.by)}</h3><span>${has(p).map(k => `<u class="tg ${k}">${KIND[k]}</u>`).join('')}</span></button>`).join('');
  function pick(i) {
    if (i === who) return; who = i; const p = PR[i], K = has(p); $$('button', lo).forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); up.classList.toggle('solo', K.length < 2);
    for (const k of ['beat', 'tuto']) { const o = SS[k]; o.sc.stop(true); o.d.classList.remove('live'); o.d.hidden = !p[k].length; if (!p[k].length) continue; o.g.innerHTML = p[k].map(v => `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><img src="${pict(v)}" alt="" decoding="async"></button>`).join(''); o.sc.show(p[k][0]); $$('button', o.g)[0].classList.add('on'); }
    up.classList.remove('in'); void up.offsetWidth; up.classList.add('in');
  }
  const live = () => SS.beat.sc.live || SS.tuto.sc.live;
  lo.addEventListener('pointerover', e => { const b = e.target.closest('button'); clearTimeout(hold); if (b && e.pointerType !== 'touch' && !live()) hold = setTimeout(() => pick(+b.dataset.i), 70); }); lo.addEventListener('pointerleave', () => clearTimeout(hold));
  lo.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { clearTimeout(hold); pick(+b.dataset.i); } });
  const stop = () => { SS.beat.sc.stop(); SS.tuto.sc.stop(); };
  return { layout() { if (!root.clientWidth) return; phone(root); st.style.setProperty('--u', Math.min(1, root.clientHeight / 790, Math.max(.6, root.clientWidth / 1480)) + 'px'); if (who < 0) pick(Math.max(0, PR.findIndex(p => has(p).length > 1))); }, on() {}, off: stop, stop, pick };
};

/* ---------- 6: two wheels. The covers on one, the tutorials on the other, each turns under the finger; what stands in the
   middle is named beside it and plays ---------- */
V[6] = root => {
  const st = el('div', 'wh'), HS = []; root.append(st); let PH = false, HT = 0, raf = 0, last = 0, first = true;
  [['beat', BEATS], ['tuto', TUTOS]].forEach(([k, L]) => {
    const d = el('section', 'wh-h ' + k, `<h2 class="nmr"><span>${KIND[k]}</span>${marks(L)}</h2><div class="wh-w">${L.map(v => `<button type="button" tabindex="-1" aria-label="${esc(v.t)}"><img src="${pict(v)}" alt="" decoding="async"><i></i></button>`).join('')}</div>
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
  function name(o) { const n = o.L.length, i = (Math.round(o.to) % n + n) % n; if (i === o.at) return; o.at = i; const v = o.L[i]; o.h.textContent = full(v); o.q[0].textContent = o.k === 'beat' ? sub(v) : ''; o.q[1].innerHTML = line(v); label(o); }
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
  return { layout() { HT = root.clientHeight; if (!HT) return; PH = phone(root); HS.forEach(o => { o.R = HT * (PH ? .4 : .46); draw(o); name(o); }); }, on() { if (first && !CALM) { first = false; HS.forEach((o, i) => { o.pos = i ? -5 : 7; draw(o); }); go(); } }, off: stop, stop, HS };
};

/* ---------- 7: two halves. The videos on one screen, the type beats on the left and the tutorials on the right. The video
   plays at the top of its half, over the rest of its kind ---------- */
V[7] = root => {
  const hv = el('div', 'hv'), tip = el('div', 'tip', '<div><h3></h3><p class="mt cx-kn"></p><p class="mt cx-dt"></p></div>'), HS = []; root.append(hv, tip); let on = null, WD = 0, HT = 0, PH = false;
  [['beat', BEATS.slice(0, 30)], ['tuto', TUTOS.slice(0, 15)]].forEach(([k, L]) => {
    const d = el('section', 'hv-h ' + k, `<header><h2 class="nmr"><span>${KIND[k]}</span>${marks(L)}</h2><p></p><button type="button" class="btn sm pri">Close</button></header><div class="hv-p"></div><div class="hv-g">${L.map(v => `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><img src="${pict(v)}" alt="" decoding="async"><b>${dn(v.by)}</b>${k === 'tuto' ? '' : `<h3>${esc(v.n)}</h3>`}<i>${PLAYI}</i></button>`).join('')}</div>`);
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
  return { layout() { WD = root.clientWidth; HT = root.clientHeight; if (!WD) return; PH = phone(root); }, on() {}, off: stop, stop };
};

/* ---------- 8: the crossfader. Two walls in the same place, the type beats and the tutorials, and one line between them: pull it
   to one side or the other, as from one deck to the other ---------- */
V[8] = root => {
  const st = el('div', 'xf'), pn = Panel(root), tile = v => `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><img src="${pict(v)}" alt="" decoding="async">${v.k === 'beat' ? `<h3>${esc(v.n)}</h3>` : ''}<b>${dn(v.by)}</b><u>${PLAYI}</u></button>`; let X = .5, to = .5, raf = 0, last = 0, WD = 0, PH = false, first = true, dr = null;
  st.innerHTML = `<div class="xf-w"><div class="xf-g tuto">${TUTOS.map(tile).join('')}<span>${CROSS}</span></div><div class="xf-a"><div class="xf-g beat">${BEATS.slice(0, 32).map(tile).join('')}</div></div><div class="xf-l"></div></div>
    <div class="xf-b"><button type="button" data-x="1"><h2 class="nmr"><span>${KIND.beat}</span>${marks(BEATS)}</h2></button><button type="button" data-x="0"><h2 class="nmr"><span>${KIND.tuto}</span>${marks(TUTOS)}</h2></button><div class="xf-k" role="slider" tabindex="0" aria-label="From type beats to tutorials" aria-valuemin="0" aria-valuemax="100">${CROSS}</div></div>`; root.append(st);
  const a = $('.xf-a', st), g = $('.xf-g.beat', st), l = $('.xf-l', st), k = $('.xf-k', st), bb = $$('.xf-b>button', st), wall = $('.xf-w', st);
  const go = () => { if (!raf) { last = now(); raf = requestAnimationFrame(step); } };
  function step(t) { raf = 0; const e = CALM || dr ? 1 : 1 - Math.exp(-Math.min(50, Math.max(8, t - last)) / 110); last = t; const z = to - X; if (Math.abs(z) > .0008) { X += z * e; raf = requestAnimationFrame(step); } else X = to; put(); }
  function put() { const x = X * WD; a.style.transform = `translate3d(${x - WD}px,0,0)`; g.style.transform = `translate3d(${WD - x}px,0,0)`; l.style.transform = `translate3d(${x}px,0,0)`; const q = PH ? 23 : 38; k.style.transform = `translate3d(${clamp(x, q, WD - q)}px,0,0)`; k.setAttribute('aria-valuenow', Math.round(100 - X * 100)); bb[0].style.opacity = X < .12 ? .42 : 1; bb[1].style.opacity = X > .88 ? .42 : 1; }
  const at = e => { const r = st.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width, 0, 1); };
  for (const h of [k, l]) h.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); first = false; dr = h; try { h.setPointerCapture(e.pointerId); } catch (x) {} st.classList.add('drag'); });
  st.addEventListener('pointermove', e => { if (!dr) return; to = at(e); go(); }); const up = () => { if (!dr) return; dr = null; st.classList.remove('drag'); if (to < .07) to = 0; if (to > .93) to = 1; go(); }; st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  k.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.stopPropagation(); e.preventDefault(); to = clamp(to + (e.key === 'ArrowRight' ? .1 : -.1), 0, 1); go(); } });
  bb.forEach(b => { b.onclick = () => { first = false; const x = +b.dataset.x; to = to === x ? .5 : x; go(); }; });
  wall.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pn.open(BY[b.dataset.id], b.getBoundingClientRect()); });
  return { layout() { WD = root.clientWidth; if (!WD) return; PH = phone(root); st.style.setProperty('--w', WD + 'px'); put(); },
    /* the first time the line goes to one side, then the other, then stops in the middle */
    on() { if (!first || CALM) return; first = false; const s = (x, t) => setTimeout(() => { if (!dr && isOn() && st.isConnected && s.k === to) { to = s.k = x; go(); } }, t); s.k = to; s(.66, 500); s(.34, 1250); s(.5, 2050); }, off() { pn.close(); }, stop() { pn.close(); }, set(x) { first = false; to = x; go(); } };
};

/* ---------- 9: a line for each producer, and in two columns what he makes: a card for his type beats, a card for his
   tutorials, with their pictures, seen before anything is opened. A card opens his line on that kind; the other card stays
   beside it ---------- */
V[9] = root => {
  const ac = el('div', 'ac'), RS = []; root.append(ac); let at = 0, WD = 0, HT = 0, PH = false;
  PR.forEach((p, i) => {
    const K = has(p), card = k => (p[k].length ? `<button type="button" class="ac-c ${k}" data-k="${k}"><b>${KIND[k]}</b><span>${p[k].slice(0, k === 'beat' ? 4 : 3).map(v => `<img src="${pict(v)}" alt="" decoding="async">`).join('')}</span></button>` : '<s></s>');
    const d = el('section', 'ac-r', `<div class="ac-h"><button type="button" class="ac-o" aria-label="${dn(p.by)}"></button><h2 class="nmr">${nm(p.by)}${mark(p.by)}</h2>${card('beat')}${card('tuto')}</div>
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
  at = Math.max(0, PR.findIndex(p => has(p).length > 1));   /* the line opened first is one that has both */
  const stop = () => RS.forEach(o => o.sc.stop());
  return { layout() { WD = root.clientWidth; HT = root.clientHeight; if (!WD) return; PH = phone(root); ac.classList.add('still'); place(); void ac.offsetWidth; ac.classList.remove('still'); }, on() {}, off: stop, stop };
};

/* ---------- 10: the shelf. The type beats stand like records, the tutorials like tapes with their title written on the label.
   Two objects, so one never takes one for the other. The pointer pulls one out and shows its cover ---------- */
V[10] = root => {
  const st = el('div', 'vq'), pn = Panel(root, () => $$('.on', st).forEach(b => b.classList.remove('on'))), cd = el('div', 'vq-c', '<img alt=""><div><h3></h3><p class="vq-k"></p><p></p></div>'); let hot = null, WD = 0, HT = 0, PH = false;
  [['beat'], ['tuto']].forEach(([k]) => {
    const L = PR.filter(p => p[k].length); st.append(el('section', 'vq-s ' + k, `<div class="vq-r">${L.map(p => `<div class="vq-d"><h3 class="nmr">${mark(p.by)}${nm(p.by)}</h3></div>${p[k].map(v => `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><span><img src="${sqr(v)}" alt="" decoding="async"><b>${esc(full(v))}</b></span></button>`).join('')}`).join('')}</div><header><h2 class="nmr"><span>${KIND[k]}</span>${marks(k === 'beat' ? BEATS : TUTOS)}</h2></header>`));
  }); st.append(cd); root.append(st);
  const im = $('img', cd), h = $('h3', cd), q = $$('p', cd);
  function look(b) {
    if (b === hot) return; if (hot) hot.classList.remove('up'); hot = b; cd.classList.toggle('on', !!b); if (!b) return; b.classList.add('up'); const v = BY[b.dataset.id], R = st.getBoundingClientRect(), r = b.getBoundingClientRect(), top = v.k === 'beat';
    cd.className = 'vq-c on ' + v.k; im.src = pict(v); h.textContent = full(v); q[0].textContent = top ? sub(v) : ''; q[1].innerHTML = line(v); const w = cd.offsetWidth, H = cd.offsetHeight; cd.style.transform = `translate3d(${clamp(r.left - R.left + r.width / 2 - w / 2, 0, WD - w)}px,${top ? r.bottom - R.top + 12 : r.top - R.top - H - 26}px,0)`;
  }
  st.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') look(pn.v ? null : e.target.closest('.vq-r button')); }); st.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') look(null); });
  st.addEventListener('click', e => { const b = e.target.closest('.vq-r button'); if (!b) { if (PT === 'touch') look(null); return; } if (PT === 'touch' && hot !== b) { look(b); return; } look(null); $$('.on', st).forEach(x => x.classList.remove('on')); pn.open(BY[b.dataset.id], b.getBoundingClientRect()); b.classList.add('on'); });
  return { layout() { WD = root.clientWidth; HT = root.clientHeight; if (!WD) return; PH = phone(root); }, on() {}, off() { pn.close(); look(null); }, stop() { pn.close(); } };
};

/* ---------- mounting, and the switch ---------- */
plate.classList.add('cxon');
let cur = null, n = 0;
const sw = el('div'); sw.id = 'cxs'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Sketch');
sw.innerHTML = Object.keys(V).map(Number).sort((a, b) => a - b).map(i => `<button type="button" data-n="${i}" aria-pressed="false"${[1, 4, 7, 9].includes(i) ? '' : ' class="new"'}>${i}</button>`).join(''); $('#logo').after(sw);
function mount(i) {
  if (i === n || !V[i]) return; if (cur) { cur.api.off(); cur.root.remove(); }
  n = i; const root = el('div', 'cx v' + i); plate.append(root); cur = { root, api: V[i](root) }; cur.api.layout(); if (isOn()) cur.api.on();
  $$('button', sw).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.n === i))); try { history.replaceState(null, '', location.pathname + '#' + i); } catch (e) {}
}
sw.addEventListener('click', e => { const b = e.target.closest('button'); if (b) mount(+b.dataset.n); });
D.addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (isOn() && /^[0-9]$/.test(e.key)) mount(+e.key || 10); if (e.key === 'Escape' && cur) cur.api.stop(); });
let was = null; const see = () => { const o = isOn(); if (o === was) return; was = o; sw.classList.toggle('on', o); if (cur) { if (o) { cur.api.layout(); cur.api.on(); } else cur.api.off(); } };
new MutationObserver(see).observe(plate, { attributes: true, attributeFilter: ['class', 'aria-hidden'] });
W.addEventListener('resize', () => { clearTimeout(mount.t); mount.t = setTimeout(() => cur && cur.api.layout(), 120); });
AW.A.addEventListener('play', () => { if (cur) cur.api.stop(); });
ALL.forEach(v => { pic(pict(v)); });
{ const k = +location.hash.slice(1); mount(V[k] ? k : 1); }
if (D.fonts) D.fonts.ready.then(() => { if (cur) cur.api.layout(); });
W.__cx = { mount, get api() { return cur.api; }, get root() { return cur.root; }, ALL, PR };
AW.go(AW.CONTI, { fast: true }); see();
})();
