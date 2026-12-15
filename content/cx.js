/* Content: ten sketches of the section, mounted in the real page in place of the current plate.
   Each sketch is a function (root) -> { layout(), on(), off(), stop() }. The switch (1 to 10) is a tool, not part of the design. */
(() => {
const W = window, D = document, AW = W.__aw, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
const aw = $('#aw'), plate = $('.p-content'); if (!plate || !AW) return;
const CALM = W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), now = () => performance.now();
const el = (t, c, h) => { const e = D.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const M3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], YEAR = new Date().getFullYear();
const day = d => { const [y, m, k] = d.split('-').map(Number); return `${M3[m - 1]} ${k}${y === YEAR ? '' : ', ' + y}`; };
const DN = { NRGY: '+NRGY' }, dn = n => DN[n] || n;
const NEW = (a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0);
/* a producer may have several channels (a second one for his tutorials): his videos are put together */
const CH = CX.channels.filter((c, i, L) => L.findIndex(x => x.by === c.by) === i).map(c => ({ ...c, v: CX.videos.filter(v => v.by === c.by && !v.x).sort(NEW) }));
const ALL = CX.videos.filter(v => !v.x).sort(NEW), LIST = CX.videos.slice().sort(NEW);   /* LIST: with the older tutorials, for 6 to 10 */
const AT = W.CXP || '', src = v => `${AT}img/${v.id}.jpg`, sqr = v => (v.sq ? `${AT}sq/${v.id}.jpg` : src(v));
const meta = v => `${dn(v.by)} · ${day(v.d)}`;
/* what the video is, from its title, the same for everyone: "slayr + vax type beat", "destroy lonely remake", "melodic beats tutorial" */
const kind = v => {
  const t = v.t.replace(/\s+/g, ' ').replace(/^\s*(\[[^\]]*\]|\([^)]*\))\s*/, '').replace(/[‡!]+/g, '').trim().replace(/^HARD /i, '').trim(), by = /[”"’']{1,2} by (.+?) was made/i.exec(t), to = /^(how to .+?) for /i.exec(t);
  return (by ? by[1] + ' remake' : to ? to[1].replace(/^how to (make )?/i, '') + ' tutorial' : v.how ? 'tutorial' : t.replace(/\s*-?\s*["“].*$/, '')).toLowerCase();
};
const MARK = {
  youtube: { name: 'YouTube', w: 24, h: 17, red: '#f03',
    body: 'M23.5 2.69A3.02 3.02 0 0 0 21.38.55C19.5.05 12 .05 12 .05s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 2.69C0 4.57 0 8.5 0 8.5s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 12.43 24 8.5 24 8.5s0-3.93-.5-5.81z', play: 'M9.55 12.07V4.93L15.82 8.5z' }
};
const markOf = by => MARK[(CX.channels.find(c => c.by === by) || {}).platform || 'youtube'];
const mark = by => { const m = markOf(by); return `<svg class="yl" viewBox="0 0 ${m.w} ${m.h}" role="img" aria-label="${m.name}"><path fill="${m.red}" d="${m.body}"/><path fill="#fff" d="${m.play}"/></svg>`; };
const markLink = c => `<a class="yla" href="${c.url}" target="_blank" rel="noopener" aria-label="${dn(c.by)} on ${markOf(c.by).name}">${mark(c.by)}</a>`;
const full = v => v.t.replace(/\s+/g, ' ').replace(/\[[^\]]*\]|\([^)]*\)|[‡!]+/g, '').replace(/\s*\|.*$/, '').replace(/(\btutorial)\b.*$/i, '$1').replace(/[“”"‘’]+/g, '').replace(/\s+/g, ' ').trim();
CX.videos.forEach(v => { if (v.how && /^how to\b/i.test(full(v)) && !/^how to/i.test(v.n)) v.n = 'How to ' + v.n; });
const PLAYI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.1v13.8a1 1 0 0 0 1.5.86l11-6.9a1 1 0 0 0 0-1.7l-11-6.9A1 1 0 0 0 8 5.1z"/></svg>';
const CROSS = '<svg viewBox="0 0 956 2340" aria-hidden="true"><rect x="320" y="0" width="316" height="2340"/><rect x="0" y="250" width="956" height="340"/><rect x="0" y="1750" width="956" height="340"/></svg>';
let PT = 'mouse'; D.addEventListener('pointerdown', e => { PT = e.pointerType || 'mouse'; }, true);
const phone = root => { const p = root.clientWidth < 700; root.classList.toggle('ph', p); return p; };
const isOn = () => AW.S.i === AW.CONTI;

/* pictures: loaded once, decoded ahead */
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
    /* going back up, the average of nine copies a little apart: no trace of the small grid is left */
    let n = 0; for (const a of d ? [-1, 0, 1] : [0]) for (const b of d ? [-1, 0, 1] : [0]) { n++; x.globalAlpha = 1 / n; x.drawImage(STEP[i - 1], a * d - d, b * d - d, w + 2 * d, h + 2 * d); } x.globalAlpha = 1;
  }
  cv.width = 160; cv.height = 92; cv.getContext('2d').drawImage(STEP[6], 0, 0);
}
const frame = v => `<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1" title="${esc(v.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
/* a video and a beat never sound together */
function hush() { if (AW.SP && AW.SP.open) AW.spClose(true); if (AW.S.show) AW.stopShow(); if (AW.playing) $('#pl').click(); }

/* ---------- the shared player: the picture grows from where it was into a 16:9 stage ---------- */
let VB = null;
function openVideo(v, from, root) {
  closeVideo(true); hush();
  const R = root.getBoundingClientRect(), PH = R.width < 700, w = Math.min(R.width - (PH ? 20 : 0), plate.clientWidth - (PH ? 20 : 192)), h = Math.min(R.height, w * 9 / 16, plate.clientHeight - 30), bw = h * 16 / 9;
  const x = (R.width - bw) / 2, y = (R.height - h) / 2, s = el('div', 'vb-s'), b = el('div', 'vb', `<img src="${src(v)}" alt="">`), c = el('div', 'vb-x');
  c.innerHTML = `<a class="btn sm" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">YouTube ↗</a><button type="button" class="btn sm pri">Close</button>`;
  Object.assign(b.style, { left: '0', top: '0', width: bw + 'px', height: h + 'px' });
  const at = `translate3d(${x}px,${y}px,0)`;
  root.append(s, b, c); c.style.right = (R.width - x - bw + 16) + 'px'; c.style.top = (PH ? y + h + 14 : y + 16) + 'px';
  if (from && !CALM) {
    const k = Math.max(from.width / bw, from.height / h), fx = from.left - R.left + (from.width - bw * k) / 2, fy = from.top - R.top + (from.height - h * k) / 2;
    b.animate([{ transform: `translate3d(${fx}px,${fy}px,0) scale(${k})`, opacity: .4 }, { transform: at, opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  b.style.transform = at; s.getBoundingClientRect(); s.classList.add('on'); c.classList.add('on');
  const tm = setTimeout(() => { b.insertAdjacentHTML('beforeend', frame(v)); }, CALM ? 0 : 460);
  VB = { s, b, c, tm }; s.onclick = () => closeVideo(); $('button', c).onclick = () => closeVideo();
}
function closeVideo(now1) {
  if (!VB) return; const { s, b, c, tm } = VB; VB = null; clearTimeout(tm); $$('iframe', b).forEach(f => f.remove()); c.remove(); s.classList.remove('on');
  if (now1 || CALM) { s.remove(); b.remove(); return; }
  b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220 }).onfinish = () => b.remove(); setTimeout(() => s.remove(), 420);
}

const V = {};

/* ---------- 1: four screens, one cross. Every producer is on at once; the cross that parts them moves and gives its room to
   the screen you are on. Left alone, the screens change channel one after the other. (Mike Figgis, Timecode, 2000) ---------- */
V[1] = root => {
  const G = 10, st = el('div', 'q4'), QS = []; let act = -1, play = false, tick = 0, turn = 0, WD = 0, HT = 0, PH = false;
  st.style.cssText = 'position:absolute;inset:0'; root.append(st);
  CH.slice(0, 4).forEach((c, i) => {
    const q = el('section', `q q${i}`);
    q.innerHTML = `<canvas class="q-bg"></canvas><div class="q-b">${c.v.map(v => `<img src="${sqr(v)}" alt="" decoding="async">`).join('')}</div><div class="q-sh"></div>
      <div class="q-t"><h2 class="nmr">${i % 2 ? markLink(c) + `<span>${dn(c.by)}</span>` : `<span>${dn(c.by)}</span>` + markLink(c)}</h2><div class="q-c"><h3></h3><p class="mt q-kd"></p><p class="mt q-dt"></p></div>
      <div class="q-x"><div class="q-th">${c.v.map((v, k) => `<button type="button" data-k="${k}" aria-label="${esc(v.t)}"><img src="${sqr(v)}" alt=""></button>`).join('')}</div>
      <div class="q-r"><button type="button" class="btn sm pri" data-play>${PLAYI}Play</button><a class="btn sm" href="${c.url}" target="_blank" rel="noopener">Channel ↗</a></div></div></div>`;
    st.append(q);
    const o = { q, c, k: 0, box: $('.q-b', q), im: $$('.q-b img', q), bg: $('.q-bg', q), h: $('h3', q), p: $('.q-dt', q), kd: $('.q-kd', q), th: $$('.q-th button', q) }; QS.push(o);
    o.show = k => {
      k = (k + c.v.length) % c.v.length; o.im[o.k].classList.remove('on'); o.th[o.k].classList.remove('on'); o.k = k; const v = c.v[k];
      o.im[k].classList.add('on'); o.th[k].classList.add('on'); o.h.textContent = v.n; o.kd.textContent = kind(v); o.p.textContent = day(v.d); pic(sqr(v), im => { if (o.k === k) soft(o.bg, im); });
    };
    o.show(0);
    q.addEventListener('pointerenter', e => { if (!play && e.pointerType !== 'touch') set(i); });
    let acc = 0; q.addEventListener('wheel', e => { if (play || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; acc += e.deltaY; if (Math.abs(acc) > 50) { o.show(o.k + Math.sign(acc)); acc = 0; } }, { passive: true });
    o.th.forEach((b, k) => { b.addEventListener('pointerenter', () => o.show(k)); b.addEventListener('click', e => { if (PT === 'touch') e.stopPropagation(); }); });
    q.addEventListener('click', e => { if (e.target.closest('a')) return; if (play) { if (i === act) return; clearTimeout(vt); if (vf) { vf.remove(); vf = null; } start(i); return; } if (act !== i) { set(i); return; } start(i); });
  });
  st.addEventListener('pointerleave', e => { if (!play && e.pointerType !== 'touch') set(-1); });
  const x = el('button', 'q-k', '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="st" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>'); x.type = 'button'; x.setAttribute('aria-label', 'Close the video'); x.onclick = e => { e.stopPropagation(); stop(); }; st.append(x);
  function rects(a, p) {
    let X = WD / 2, Y = HT / 2;
    if (a >= 0) { let w = WD * (PH ? .8 : .655), h = HT * (PH ? .7 : .67); if (p) { w = WD * (PH ? .93 : .76); h = w * 9 / 16; if (h > HT * .84) { h = HT * .84; w = h * 16 / 9; } w += G / 2; h += G / 2; } X = a % 2 ? WD - w : w; Y = a > 1 ? HT - h : h; }
    return [0, 1, 2, 3].map(i => { const r = i % 2, b = i > 1; return { x: r ? X + G / 2 : 0, y: b ? Y + G / 2 : 0, w: r ? WD - X - G / 2 : X - G / 2, h: b ? HT - Y - G / 2 : Y - G / 2 }; });
  }
  function place() {
    const R = rects(act, play), B = Math.min(HT * .67, WD * .655 * .6), NW = Math.max(...QS.map(o => (o.nw = $('h2', o.q).offsetWidth)));
    /* on a phone the names are as large as the longest allows */
    const kk = PH ? Math.min(.5, (WD / 2 - G / 2 - 35) / NW) : Math.min(1, HT / 790, WD / 1480); st.style.setProperty('--k', kk.toFixed(3));
    QS.forEach((o, i) => {
      const r = R[i], rt = i % 2, bt = i > 1;
      o.q.style.clipPath = `inset(${r.y}px ${WD - r.x - r.w}px ${HT - r.y - r.h}px ${r.x}px round 26px)`;
      /* one rule for every picture: a square against the cross, as tall as its screen allows */
      o.box.style.width = o.box.style.height = B + 'px';
      const beside = act >= 0 && i !== act && (i > 1) === (act > 1), far = play && i === 3 - act;
      let z = Math.min(r.h, beside ? r.w : r.w * .62); if (beside || r.w - z < (act < 0 ? NW : o.nw) * kk + 44) z = Math.min(z, r.h - 138 * kk);
      if (PH) z = Math.min(r.w, r.h - (i === act ? 172 : 64));
      const s = Math.max(.01, z / B); o.q.style.setProperty('--tw', PH ? (r.w - 32) / kk + 'px' : Math.max(120, (r.w - z - 48) / kk) + 'px'); o.q.classList.toggle('tiny', PH && r.w < o.nw * kk + 34);
      o.box.style.transform = `translate3d(${rt ? r.x : r.x + r.w - B}px,${bt ? r.y : r.y + r.h - B}px,0) scale(${s})`;
      o.q.classList.toggle('side', beside); o.q.classList.toggle('far', far);
      o.r = r;
    });
    { const a = R[0]; x.style.transform = `translate3d(${a.w + G / 2 - 26}px,${a.h + G / 2 - 26}px,0)`; }
  }
  function set(a) { if (a === act) return; act = a; QS.forEach((o, i) => o.q.classList.toggle('act', i === a)); place(); }
  let vf = null, vt = 0;
  function start(i) {
    hush(); play = true; act = i; QS.forEach((o, k) => o.q.classList.toggle('act', k === i)); st.classList.add('play'); place();
    const r = QS[i].r, v = QS[i].c.v[QS[i].k]; clearTimeout(vt);
    vt = setTimeout(() => { vf = el('div', 'q-v', frame(v)); Object.assign(vf.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); st.append(vf); }, CALM ? 0 : 560);
  }
  function stop() { clearTimeout(vt); if (vf) { vf.remove(); vf = null; } if (play) { play = false; st.classList.remove('play'); act = -2; set(-1); } }
  return {
    layout() { WD = root.clientWidth; HT = root.clientHeight; PH = phone(root); if (WD) place(); },
    on() { clearInterval(tick); if (!CALM) tick = setInterval(() => { if (act >= 0 || play || D.hidden) return; const o = QS[turn++ % QS.length]; o.show(o.k + 1); }, 1400); },
    off() { clearInterval(tick); stop(); set(-1); }, stop, set, start, QS, fonts() { if (WD) place(); }
  };
};

/* ---------- 2: everything at once. A row for each producer, the newest first, all the uploads on one screen, nothing to
   open and nothing to filter. The one under the pointer grows and the others make room; it plays where it is, with all the
   rest still there to click. (Sarkar and Brown, graphical fisheye views, 1992) ---------- */
V[2] = root => {
  const G = 8, DPR = Math.min(2, W.devicePixelRatio || 1), nR = CH.length, nC = Math.max(...CH.map(c => c.v.length));
  const ln = el('div', 'ln'), cv = el('canvas'), x = cv.getContext('2d'); let PH = false, LB = 188, TB = 0, nX = nC, nY = nR, GH = 0, WD = 0, HT = 0, GW = 0, f = null, pl = null, raf = 0, last = 0, TX = [], TY = [], X = [], Y = [], vf = null, vt = 0;
  ln.append(cv); root.append(ln);
  const names = CH.map(c => { const a = el('a', 'ln-n', `<h2>${dn(c.by)}</h2>${mark(c.by)}`); a.href = c.url; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', dn(c.by) + ' on YouTube'); ln.append(a); return a; });
  const cells = []; CH.forEach((c, r) => c.v.forEach((v, k) => { const h = el('h3', 'ln-t'); h.textContent = v.n; ln.append(h); const o = { v, r, k, h, im: null, a: 1, w: 0, lw: 0 }; cells.push(o); pic(sqr(v), im => { o.im = im; go(); }); if (v.sq) pic(src(v)); }));
  const info = el('div', 'ln-i', `<p></p><em></em><span>${PLAYI}</span>`), tip = el('div', 'tip', '<div><h3></h3><p class="mt cx-kn"></p><p class="mt cx-dt"></p></div>'), bx = el('button', 'ln-x', '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="st" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>'); bx.type = 'button'; bx.setAttribute('aria-label', 'Close the video'); ln.append(info, bx, tip);
  /* the shade under the names, drawn once */
  const sh = D.createElement('canvas'); sh.width = 4; sh.height = 128; { const c = sh.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(6,6,6,0)'); g.addColorStop(.5, 'rgba(6,6,6,.08)'); g.addColorStop(1, 'rgba(6,6,6,.82)'); c.fillStyle = g; c.fillRect(0, 0, 4, 128); }
  /* the edges of n bands when band k is looked at: its middle stays where it is, so it always stays under the pointer */
  const even = (n, L) => Array.from({ length: n + 1 }, (_, i) => i / n * L), g = (t, d) => (d + 1) * t / (d * t + 1);
  const lens = (n, k, L, d) => { const c = (k + .5) / n; return Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return (u < c ? c - c * g((c - u) / c, d) : c + (1 - c) * g((u - c) / (1 - c), d)) * L; }); };
  const one = (n, k, L, big) => { const s = (L - big) / (n - 1), P = [0]; for (let i = 0; i < n; i++) P.push(P[i] + (i === k ? big : s)); return P; };
  function aim() {
    const mx = PH ? .9 : .8; if (pl) { let h = GH * .72, w = (h - G) * 16 / 9 + G; if (w > GW * mx) { w = GW * mx; h = (w - G) * 9 / 16 + G; } TX = one(nX, pl.i, GW, w); TY = one(nY, pl.j, GH, h); }
    else if (f) { TX = lens(nX, f.i, GW, PH ? 1.3 : 2.5); TY = lens(nY, f.j, GH, PH ? 2 : 1.15); } else { TX = even(nX, GW); TY = even(nY, GH); }
    ln.classList.toggle('hov', !!f && !pl); ln.classList.toggle('play', !!pl); go();
  }
  function go() { if (!raf && WD) { last = now(); raf = requestAnimationFrame(step); } }
  function step(t) {
    raf = 0; const e = CALM ? 1 : 1 - Math.exp(-Math.min(50, Math.max(8, t - last)) / 62); last = t; let m = 0;
    const to = (A, B) => { for (let i = 0; i < A.length; i++) { const d = B[i] - A[i]; if (Math.abs(d) > .15) { A[i] += d * e; m = 1; } else A[i] = B[i]; } }; to(X, TX); to(Y, TY);
    x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, GW, GH); x.imageSmoothingQuality = 'medium';
    const act = pl || f, g2 = PH ? 2 : G / 2;
    for (const o of cells) {
      const a = !act ? 1 : o === act ? 1 : o === f ? 1 : o.r === act.r ? .62 : .42, da = a - o.a; if (Math.abs(da) > .01) { o.a += da * e; m = 1; } else o.a = a;
      const l = X[o.i] + g2, u = Y[o.j] + g2, w = X[o.i + 1] - X[o.i] - 2 * g2, h = Y[o.j + 1] - Y[o.j] - 2 * g2; o.b = [l, u, w, h];
      if (w < 1 || h < 1) continue;
      if (o.im) {
        const iw = o.im.naturalWidth, ih = o.im.naturalHeight, s = Math.max(w / iw, h / ih), sw = w / s, sv = h / s;
        x.save(); x.beginPath(); x.roundRect(l, u, w, h, Math.min(20, w / 3.2, h / 3.2)); x.clip(); x.globalAlpha = o.a; x.drawImage(o.im, (iw - sw) / 2, (ih - sv) * .24, sw, sv, l, u, w, h); x.globalAlpha = 1; x.drawImage(sh, l, u + h * .35, w, h * .65 + 1); x.restore();
      }
      const big = o === f && !pl, pad = PH ? 8 : 12, s = Math.min(big ? (PH ? .78 : 1.18) : PH ? .42 : .6, (w - (big ? (PH ? 24 : 40) : PH ? 14 : 22)) / o.lw), on = s > (PH ? .2 : .3) && h > (PH ? 34 : 84) && !(pl && o === pl);
      o.s = o.s == null ? s : o.s + (s - o.s) * e; o.h.style.opacity = on ? Math.min(1, o.a + .25) : 0; o.h.style.transform = `translate3d(${LB + l + (big ? pad + (PH ? 4 : 8) : pad)}px,${TB + u + h - (big ? (PH ? 34 : 48) : pad)}px,0) translateY(-100%) scale(${Math.max(.01, o.s).toFixed(3)})`;
    }
    names.forEach((n, r) => { if (PH) { const w = X[r + 1] - X[r]; n.style.transform = `translate3d(${(X[r] + w / 2).toFixed(1)}px,${TB / 2}px,0) translate(-50%,-50%) scale(${Math.min(.5, w * .84 / 178).toFixed(3)})`; n.style.opacity = !act || act.r === r ? 1 : .34; return; } const h = Y[r + 1] - Y[r], s = Math.min(1, h * .66 / 88); n.style.transform = `translate3d(0,${(Y[r] + h / 2).toFixed(1)}px,0) translateY(-50%) scale(${s.toFixed(3)})`; n.style.opacity = !act || act.r === r ? 1 : .34; });
    if (f && !pl) { const [l, u, w, h] = f.b; info.style.transform = `translate3d(${LB + l}px,${TB + u}px,0)`; info.style.width = w + 'px'; info.style.height = h + 'px'; }
    if (m) raf = requestAnimationFrame(step);
  }
  const at = e => { const b = ln.getBoundingClientRect(), px = e.clientX - b.left - LB, py = e.clientY - b.top - TB; if (px < 0 || py < 0 || px >= GW || py >= GH) return null; const i = TX.findIndex((v, n) => px < TX[n + 1]), j = TY.findIndex((v, n) => py < TY[n + 1]); return cells.find(o => o.i === i && o.j === j) || null; };
  function look(o) { if (o === f) return; f = o; if (f) { $('p', info).textContent = day(f.v.d); $('em', info).textContent = kind(f.v); } if (pl) go(); else aim(); }
  ln.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    look(at(e)); const t = !!(pl && f && f !== pl); tip.classList.toggle('on', t);
    if (t) { const b = ln.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top; $('h3', tip).textContent = f.v.n; $('.cx-kn', tip).textContent = kind(f.v); $('.cx-dt', tip).textContent = meta(f.v); tip.classList.toggle('l', px > WD - 360); tip.classList.toggle('u', py > HT - 110); tip.style.transform = `translate3d(${px}px,${py}px,0)`; }
  });
  ln.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; tip.classList.remove('on'); look(null); });
  ln.addEventListener('click', e => { if (e.target.closest('a,.ln-x')) return; const o = at(e); if (!o || o === pl) return; if (o !== f) { look(o); if (PT === 'touch' && !pl) return; } play(o); });
  function play(o) {
    if (vf) { vf.remove(); vf = null; } clearTimeout(vt); if (!pl) hush(); pl = o; tip.classList.remove('on'); aim();
    const g2 = PH ? 2 : G / 2, l = LB + TX[o.i] + g2, u = TB + TY[o.j] + g2, w = TX[o.i + 1] - TX[o.i] - 2 * g2, h = TY[o.j + 1] - TY[o.j] - 2 * g2;
    bx.style.transform = `translate3d(${Math.min(WD - 46, l + w - 24)}px,${Math.max(0, u - 22)}px,0)`;
    vt = setTimeout(() => { vf = el('div', 'q-v', frame(o.v)); Object.assign(vf.style, { left: l + 'px', top: u + 'px', width: w + 'px', height: h + 'px', borderRadius: '20px' }); ln.insertBefore(vf, bx); }, CALM ? 0 : 420);
  }
  function stop() { clearTimeout(vt); if (vf) { vf.remove(); vf = null; } if (pl) { pl = null; f = null; tip.classList.remove('on'); aim(); } }
  bx.onclick = stop;
  return {
    layout() { WD = root.clientWidth; HT = root.clientHeight; if (!WD) return; PH = phone(root); LB = PH ? 0 : 188; TB = PH ? 64 : 0; nX = PH ? nR : nC; nY = PH ? nC : nR; cells.forEach(o => { o.i = PH ? o.r : o.k; o.j = PH ? o.k : o.r; o.s = null; }); GW = WD - LB; GH = HT - TB; cv.width = GW * DPR; cv.height = GH * DPR; Object.assign(cv.style, { left: LB + 'px', top: TB + 'px', width: GW + 'px', height: GH + 'px' }); cells.forEach(o => { o.lw = o.h.offsetWidth || 100; }); if (vf) stop(); X = even(nX, GW); Y = even(nY, GH); aim(); },
    on() { go(); }, off() { stop(); look(null); }, stop, fonts() { cells.forEach(o => { o.lw = o.h.offsetWidth || 100; }); go(); }, play, cells
  };
};

/* ---------- 3: the cross. One picture, and the whole plate is the control: up and down is the producer, left to right is
   the date. The crosshair is the logo's cross. Left alone it wanders by itself. ---------- */
V[3] = root => {
  root.classList.add('full');
  const xy = el('div', 'xy auto'), n = CH.length;
  xy.innerHTML = `<canvas class="xy-bg"></canvas><div class="xy-im">${CH.map(c => c.v.map(v => `<img src="${src(v)}" alt="" decoding="async">`).join('')).join('')}</div><div class="xy-sh"></div>
    <div class="xy-n">${CH.map(c => `<h2 class="nmr"><span>${dn(c.by)}</span>${mark(c.by)}</h2>`).join('')}</div><div class="xy-d"></div><div class="xy-c"><p class="mt"></p><h3></h3></div>
    <div class="xy-v"></div><div class="xy-h"></div><div class="xy-k">${CROSS}<b>Play</b></div>`;
  root.append(xy);
  const bg = $('.xy-bg', xy), box = $('.xy-im', xy), ims = $$('.xy-im img', xy), nm = $$('.xy-n h2', xy), dt = $('.xy-d', xy), h3 = $('h3', xy), mt = $('.xy-c p', xy), lv = $('.xy-v', xy), lh = $('.xy-h', xy), kx = $('.xy-k', xy);
  const at = CH.map((c, i) => CH.slice(0, i).reduce((a, x) => a + x.v.length, 0)), SOFT = {};
  let WD = 0, HT = 0, px = .5, py = .5, r = -1, k = -1, over = false, run = 0, t0 = 0, dirty = false;
  const V0 = () => CH[r].v[k];
  function cell(nr, nk) {
    if (nr !== r) { if (r >= 0) nm[r].classList.remove('on'); nm[nr].classList.add('on'); dt.innerHTML = CH[nr].v.map(v => `<span>${day(v.d)}</span>`).join(''); }
    if (r >= 0) ims[at[r] + k].classList.remove('on'); if (r >= 0 && dt.children[k]) dt.children[k].classList.remove('on');
    r = nr; k = nk; const v = V0(); ims[at[r] + k].classList.add('on'); dt.children[k].classList.add('on');
    h3.textContent = v.n; mt.textContent = kind(v);
    const s = SOFT[v.id]; if (s) { const c = bg.getContext('2d'); c.drawImage(s, 0, 0); }
  }
  function draw() {
    dirty = false; const x = px * WD, y = py * HT;
    lv.style.transform = `translate3d(${x}px,0,0)`; lh.style.transform = `translate3d(0,${y}px,0)`; kx.style.transform = `translate3d(${x}px,${y}px,0)`;
    box.style.transform = `translate3d(${(.5 - px) * 46}px,${(.5 - py) * 18}px,0)`;
    const nr = clamp(Math.floor(py * n), 0, n - 1), m = CH[nr].v.length, nk = clamp(Math.floor(px * m), 0, m - 1);
    if (nr !== r || nk !== k) cell(nr, nk);
  }
  /* on its own: a slow walk over the whole plane */
  function walk(t) { if (over || !run) return; const s = (t - t0) / 1000; px = .5 + .4 * Math.sin(s * .62 + .4); py = .5 + .36 * Math.sin(s * .37 + 1.9); draw(); run = requestAnimationFrame(walk); }
  const move = e => { const b = xy.getBoundingClientRect(); px = clamp((e.clientX - b.left) / b.width, 0, .9999); py = clamp((e.clientY - b.top) / b.height, 0, .9999); if (!dirty) { dirty = true; requestAnimationFrame(draw); } };
  xy.addEventListener('pointerenter', e => { over = true; xy.classList.remove('auto'); move(e); });
  xy.addEventListener('pointermove', move);
  xy.addEventListener('pointerleave', () => { over = false; xy.classList.add('auto'); t0 = now(); /* it starts again from where the cross was left */ const a = Math.asin(clamp((px - .5) / .4, -1, 1)), b = Math.asin(clamp((py - .5) / .36, -1, 1)); t0 = now(); walk0(a, b); });
  function walk0(a, b) { if (CALM || !run) return; cancelAnimationFrame(run); const f = t => { if (over || !run) return; const s = (t - t0) / 1000; px = .5 + .4 * Math.sin(s * .62 + a); py = .5 + .36 * Math.sin(s * .37 + b); draw(); run = requestAnimationFrame(f); }; run = requestAnimationFrame(f); }
  xy.addEventListener('click', e => { if (VB) return; openVideo(V0(), ims[at[r] + k].getBoundingClientRect(), root); });
  return {
    layout() {
      WD = root.clientWidth; HT = root.clientHeight; if (!WD) return; bg.width = 160; bg.height = 92;
      const PH = phone(root), H = HT - (PH ? 120 : 34), MW = WD * (PH ? .88 : .62); CH.forEach((c, i) => c.v.forEach((v, j) => { const s = Math.min(H / v.h, MW / v.w), im = ims[at[i] + j]; im.style.width = Math.round(v.w * s) + 'px'; im.style.height = Math.round(v.h * s) + 'px'; if (!SOFT[v.id]) pic(src(v), p => { const c2 = D.createElement('canvas'); soft(c2, p); SOFT[v.id] = c2; if (r >= 0 && V0() === v) bg.getContext('2d').drawImage(c2, 0, 0); }); }));
      const q = r, z = k; r = -1; k = -1; nm.forEach(x => x.classList.remove('on')); ims.forEach(x => x.classList.remove('on')); draw(); void q; void z;
    },
    on() { if (CALM) return; run = 1; t0 = now(); if (!over) walk0(.4, 1.9); },
    off() { cancelAnimationFrame(run); run = 0; closeVideo(true); }, stop() { closeVideo(); }, walk,
    to(x, y) { over = true; xy.classList.remove('auto'); px = x; py = y; draw(); }
  };
};

/* ---------- 4: the crates. A crate for each producer, his uploads standing in it like records, the newest in front. The
   pointer digs: the sleeves in front fall towards you, the one you reach stands up. (digging in the crates) ---------- */
V[4] = root => {
  const cr = el('div', 'cr'), CS = []; root.append(cr);
  CH.forEach(c => {
    const d = el('section', 'cr-c');
    d.innerHTML = `<div class="cr-t"><h3></h3><p class="mt cr-kd"></p><p class="mt cr-dt"></p></div><div class="cr-s">${c.v.map(v => `<button type="button" tabindex="-1" aria-label="${esc(v.t)}"><img src="${sqr(v)}" alt="" decoding="async"><i></i></button>`).join('')}</div>
      <div class="cr-p">${markLink(c)}<h2>${dn(c.by)}</h2><a class="cr-ch" href="${c.url}" target="_blank" rel="noopener">Channel ↗</a></div>`;
    cr.append(d);
    const o = { d, c, at: -1, b: $$('.cr-s button', d), s: $('.cr-s', d), h: $('h3', d), p: $('.cr-dt', d), kd: $('.cr-kd', d), Z: 0, S: 30, H: 0, back: 0 }; CS.push(o);
    o.set = k => {
      k = clamp(k, 0, c.v.length - 1); if (k === o.at) return; o.at = k; const v = c.v[k]; o.h.textContent = v.n; o.kd.textContent = kind(v); o.p.textContent = day(v.d);
      o.b.forEach((b, j) => {
        const sh = b.lastElementChild;
        if (j < k) { const a = k - 1 - j; b.style.transform = `translate3d(0,${26 + a * 7}px,0) perspective(1300px) rotateX(${-62 - a * 2.4}deg) scale(1)`; sh.style.opacity = .34 + a * .05; }
        else { const a = j - k, up = j === k ? 12 : 0; const z = 1 - a * .014 - k * .004, lift = (a + k * (o.ph ? .22 : .7)) * o.S + up; b.style.transform = `translate3d(0,${-(lift + (1 - z) * o.Z)}px,0) perspective(1300px) rotateX(${j === k ? 0 : 3}deg) scale(${z.toFixed(3)})`; sh.style.opacity = a ? .16 + Math.min(.3, a * .045) : 0; }
        b.style.zIndex = 20 - j;
      });
    };
    const pick = e => { const r = o.s.getBoundingClientRect(), y = e.clientY - r.top; clearTimeout(o.back); if (y > o.H + 4) { if (e.target.closest('.cr-p')) return; } const top = o.H - o.Z - (c.v.length - 1) * o.S; o.set(y >= o.H - o.Z ? 0 : c.v.length - 1 - Math.floor((y - top) / o.S)); };
    d.addEventListener('pointermove', pick); let was = 0; d.addEventListener('pointerdown', e => { was = o.at; if (e.pointerType === 'touch') pick(e); });
    d.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; clearTimeout(o.back); o.back = setTimeout(() => o.set(0), 260); });
    let acc = 0; d.addEventListener('wheel', e => { if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; acc += e.deltaY; if (Math.abs(acc) > 44) { o.set(o.at + Math.sign(acc)); acc = 0; } }, { passive: true });
    d.addEventListener('click', e => { if (e.target.closest('a') || (PT === 'touch' && was !== o.at)) return; openVideo(c.v[o.at], o.b[o.at].getBoundingClientRect(), root); });
  });
  return {
    layout() {
      const HT = root.clientHeight; if (!HT) return; const PH = phone(root), pan = PH ? 92 : clamp(HT * .236, 118, 190); cr.style.setProperty('--ph', pan + 'px'); { const cw = CS[0].d.clientWidth; cr.style.setProperty('--ts', (PH ? 14.5 : Math.min(46, (cw - 8) / 7.7)) + 'px'); cr.classList.toggle('nar', cw < 320); } cr.style.setProperty('--fs', Math.min(132, pan * .68, (CS[0].d.clientWidth - (PH ? 6 : 26)) / 2.62) + 'px');
      CS.forEach(o => { o.ph = PH; const w = o.d.clientWidth, top = PH ? 52 : w < 320 ? 128 : 122, foot = pan - 34; o.H = HT - top - foot; o.s.style.top = top + 'px'; o.s.style.height = o.H + 'px'; const m = o.c.v.length - 1; o.S = clamp((o.H - w * .9) / (m + .5), 18, 44); o.Z = Math.min(w, o.H - o.S * (m + .5)); o.b.forEach(b => { b.style.width = o.Z + 'px'; b.style.height = o.Z + 'px'; b.style.left = (w - o.Z) / 2 + 'px'; }); const k = Math.max(0, o.at); o.at = -1; o.set(k); });
    },
    on() {}, off() { closeVideo(true); }, stop() { closeVideo(); }, CS
  };
};

/* ---------- 5: the torn wall. The uploads pasted over each other, the newest on top. You tear them: the strip comes away in
   your hand and the older one shows. A producer's name pastes his own over everything. (Villeglé and Hains, 1949) ---------- */
V[5] = root => {
  root.classList.add('full');
  const wl = el('div', 'wl'), DPR = Math.min(2, W.devicePixelRatio || 1); let WD = 0, HT = 0, PS = [], who = 'all', zt = 1, hold = null, hot = null, gen = 0;
  const und = el('div', 'wl-u'), lg = $('#logo .awl'); if (lg) und.append(lg.cloneNode(true));
  const f = el('div', 'wl-f', `<button type="button" data-w="all" aria-pressed="true">All</button>${CH.map(c => `<button type="button" data-w="${c.by}" aria-pressed="false">${dn(c.by)}${mark(c.by)}</button>`).join('')}`);
  const tip = el('div', 'tip', `<div><h3></h3><p class="mt cx-kn"></p><p class="mt cx-dt"></p><p class="wl-h"><b>${PLAYI}Click</b><b>Drag to tear</b></p></div>`), re = el('button', 'wl-r', 'Paste back'); re.type = 'button'; re.dataset.re = '1'; f.append(re);
  wl.append(und, f, tip); root.append(wl); let vw = null, shown = false;
  /* the video: a panel on the wall, where the poster is. Everything around it can still be torn, and another poster clicked takes its place */
  function video(p) {
    shut(); hush(); const PH = WD < 700, mg = PH ? 12 : 84, w = PH ? WD - 24 : Math.min(WD * .5, 900, (HT - 120) * 16 / 9), h = w * 9 / 16 + 58, x = clamp(p.x + p.w / 2 - w / 2, mg, WD - w - mg), y = clamp(p.y + p.h / 2 - h / 2, 16, HT - h - 16);
    vw = el('div', 'wl-v', `<header><h3 class="nmr"><span>${esc(p.v.n)}</span>${mark(p.v.by)}</h3><p class="mt">${meta(p.v)}</p><button type="button" class="btn sm pri">Close</button></header>${frame(p.v)}`); Object.assign(vw.style, { width: w + 'px', height: h + 'px', left: x + 'px', top: y + 'px' }); wl.append(vw);
    $('button', vw).onclick = shut; if (!CALM) vw.animate([{ transform: `scale(1.16) rotate(${p.a}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' });
    f.classList.toggle('up', y + h > HT - 80 && x < 96 + f.offsetWidth);
  }
  function shut() { if (vw) { vw.remove(); vw = null; f.classList.remove('up'); } }
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, rr = (a, b) => a + (b - a) * rnd();
  /* paper: a grain and a few folds, drawn once */
  const grain = D.createElement('canvas'); grain.width = grain.height = 160; { const c = grain.getContext('2d'), d = c.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 20; } c.putImageData(d, 0, 0); }
  /* a ragged line from a to b */
  function rag(a, b, amp, step = 9) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / step)), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, P = []; let o = 0; for (let i = 0; i <= n; i++) { o = o * .72 + rr(-amp, amp) * .6; const k = i / n; P.push([a[0] + (b[0] - a[0]) * k + nx * o, a[1] + (b[1] - a[1]) * k + ny * o]); } return P; }
  const path = P => { const p = new Path2D(); P.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); p.closePath(); return p; };
  function box(w, h, m, amp) { const a = [m, m], b = [w - m, m], c = [w - m, h - m], d = [m, h - m]; return [].concat(rag(a, b, amp), rag(b, c, amp), rag(c, d, amp), rag(d, a, amp)); }
  const MG = 18; let COL = 4, ROW = 2;
  function poster(v, spot, layer) {
    const cw = WD / COL, ch = HT / ROW, ar = v.w / v.h; let area = cw * ch * 1.34, w = Math.sqrt(area * ar), h = w / ar; const k = Math.min(1, cw * 1.5 / w, ch * 1.52 / h); w *= k; h *= k;
    const p = { v, w: w + 2 * MG, h: h + 2 * MG, cuts: [], x: 0, y: 0, a: rr(-3.4, 3.4) }, cv = p.cv = D.createElement('canvas'); cv.width = p.w * DPR; cv.height = p.h * DPR; cv.style.width = p.w + 'px'; cv.style.height = p.h + 'px';
    const cx = (spot % COL + .5) * cw + rr(-.1, .1) * cw, cy = (Math.floor(spot / COL) + .5) * ch + rr(-.09, .09) * ch; p.x = cx - p.w / 2; p.y = cy - p.h / 2; p.z = layer; cv.style.zIndex = layer;
    const out = box(p.w, p.h, MG - 3, 4), inn = box(p.w, p.h, MG - rr(1, 4), 5.5); p.shape = path(out);
    const inS = path(inn), x = cv.getContext('2d'); x.scale(DPR, DPR); x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 12 * DPR; x.shadowOffsetY = 3 * DPR; x.fillStyle = '#e4e0d6'; x.fill(p.shape); x.restore();
    const tone = [rr(.05, .13), rr(0, 1), rr(0, 1)], folds = [0, 1].map(() => [rr(.1, .9), rr(.1, .9), rr(0, 3.14), rr(.5, 1)]);
    pic(src(v), im => {
      x.save(); x.clip(inS); x.imageSmoothingQuality = 'high'; x.drawImage(im, MG - 2, MG - 2, w + 4, h + 4); x.fillStyle = `rgba(6,6,6,${tone[0]})`; x.fillRect(0, 0, p.w, p.h);
      folds.forEach(g => { const fx = g[0] * p.w, fy = g[1] * p.h, l = x.createLinearGradient(fx, fy, fx + Math.cos(g[2]) * 13, fy + Math.sin(g[2]) * 13); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(.45, `rgba(255,255,255,${.1 * g[3]})`); l.addColorStop(.55, `rgba(0,0,0,${.15 * g[3]})`); l.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = l; x.fillRect(0, 0, p.w, p.h); });
      x.globalAlpha = .7; x.fillStyle = x.createPattern(grain, 'repeat'); x.fillRect(0, 0, p.w, p.h); x.restore();
      /* a sticker of the platform, die-cut, on each poster: it tears with it */
      const m = markOf(v.by), k = clamp(WD / 1728, .62, 1) * 2.7, b = new Path2D(m.body); x.save(); x.translate(MG + 20 + 12 * k, MG + 20 + 9 * k); x.rotate(p.a * -.05 - .06); x.scale(k, k); x.translate(-m.w / 2, -m.h / 2);
      x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 8 * DPR; x.shadowOffsetY = 2 * DPR; x.strokeStyle = '#fff'; x.lineWidth = 3.4; x.lineJoin = 'round'; x.stroke(b); x.restore(); x.strokeStyle = '#fff'; x.lineWidth = 3.4; x.lineJoin = 'round'; x.stroke(b); x.fillStyle = m.red; x.fill(b); x.fillStyle = '#fff'; x.fill(new Path2D(m.play)); x.restore();
    });
    cv.style.transform = p.T = `translate3d(${p.x}px,${p.y}px,0) rotate(${p.a}deg)`; return p;
  }
  function paste(quiet) {
    /* the old wall stays under the new one until it is covered; the posters nobody sees yet are drawn a few at a time */
    const old = PS; old.forEach(p => { p.cv.style.zIndex = Math.max(1, (+p.cv.style.zIndex || 0) - 900); }); PS = []; seed = 7; hot = null; tip.classList.remove('on'); f.classList.remove('torn'); shut(); COL = WD / HT < 1.4 ? 3 : 4; ROW = COL === 3 ? 3 : 2; const my = ++gen;
    /* everyone is on the wall: the two newest of each producer on top, his next two under them, and so on */
    const deal = []; for (let a = 0; deal.length < ALL.length; a += 2) for (const b of [0, 1]) CH.forEach(c => { if (c.v[a + b]) deal.push(c.v[a + b]); });
    const lst = who === 'all' ? deal : ALL.filter(v => v.by === who).concat(ALL.filter(v => v.by !== who)), nar = WD / HT < 1.4, order = nar ? [4, 2, 0, 7, 3, 5, 6, 1, 8] : [5, 2, 0, 7, 3, 4, 6, 1], top = who === 'all' ? 8 : Math.min(8, lst.filter(v => v.by === who).length);
    const put = (v, i) => { const p = poster(v, order[i % order.length], 1000 - i); PS.push(p); wl.append(p.cv); if (!quiet && !CALM && i < top) { const a = p.a + (i % 2 ? 7 : -7), dl = (top - 1 - i) * 55; p.cv.animate([{ transform: `translate3d(${p.x}px,${p.y - 60}px,0) rotate(${a}deg) scale(1.28)`, opacity: 0 }, { opacity: 1, offset: .45 }, { transform: p.T, opacity: 1 }], { duration: 300, delay: dl, easing: 'cubic-bezier(.3,.9,.3,1)', fill: 'backwards' }); } };
    let i = 0; const some = n => { for (; n && i < lst.length; n--, i++) put(lst[i], i); };
    const more = () => { if (my !== gen) return; some(1); if (i < lst.length) requestAnimationFrame(more); else setTimeout(() => old.forEach(p => p.cv.remove()), 500); };
    if (quiet) { some(99); old.forEach(p => p.cv.remove()); } else { some(2); requestAnimationFrame(more); }
    zt = 1001;
  }
  /* a point of the wall in a poster's own box */
  const loc = (p, x, y) => { const cx = p.x + p.w / 2, cy = p.y + p.h / 2, r = -p.a * Math.PI / 180, dx = x - cx, dy = y - cy; return [p.w / 2 + dx * Math.cos(r) - dy * Math.sin(r), p.h / 2 + dx * Math.sin(r) + dy * Math.cos(r)]; };
  const tc = D.createElement('canvas').getContext('2d');
  const hit = (x, y) => { for (const p of PS) { const [a, b] = loc(p, x, y); if (a < 0 || b < 0 || a > p.w || b > p.h) continue; if (tc.isPointInPath(p.shape, a, b) && !p.cuts.some(c => tc.isPointInPath(c, a, b))) return p; } return null; };
  /* the tear: a ragged line through the point held, along the pull; the smaller side comes away */
  function rip(p, gx, gy, dx, dy) {
    const r = -p.a * Math.PI / 180, L = Math.hypot(dx, dy) || 1, ux = (dx * Math.cos(r) - dy * Math.sin(r)) / L, uy = (dx * Math.sin(r) + dy * Math.cos(r)) / L, [ax, ay] = loc(p, gx, gy), F = p.w + p.h;
    const side = Math.sign(ux * (p.h / 2 - ay) - uy * (p.w / 2 - ax)) || 1, off = 34, ox = ax + uy * -off * side * -1 * -1, oy = ay + ux * off * side;   /* the line passes a little beyond the fingers, towards the middle */
    const mx = ox, my = oy, line = rag([mx - ux * F, my - uy * F], [mx + ux * F, my + uy * F], 11, 8), far = [[mx + ux * F + uy * side * F, my + uy * F - ux * side * F], [mx - ux * F + uy * side * F, my - uy * F - ux * side * F]];
    const cut = path(line.concat(far)), x = p.cv.getContext('2d');
    const q = D.createElement('canvas'); q.width = p.cv.width; q.height = p.cv.height; q.style.width = p.cv.style.width; q.style.height = p.cv.style.height; const y = q.getContext('2d'); y.scale(DPR, DPR);
    const edge = new Path2D(); line.forEach((a, i) => (i ? edge.lineTo(a[0], a[1]) : edge.moveTo(a[0], a[1])));
    y.save(); y.clip(cut); y.setTransform(1, 0, 0, 1, 0, 0); y.drawImage(p.cv, 0, 0); y.restore();
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.fill(cut); x.restore();
    /* the paper's white core along the tear: wide on one lip, thin on the other */
    const rim = (c, wd) => { c.save(); c.globalCompositeOperation = 'source-atop'; c.strokeStyle = '#ebe7dd'; c.lineWidth = wd; c.lineJoin = 'round'; c.stroke(edge); c.restore(); }; rim(x, 17); rim(y, 7);
    p.cuts.push(cut); q.style.zIndex = 5000 + zt++; q.style.transformOrigin = `${ax}px ${ay}px`; q.style.transform = p.T; wl.append(q); return { q, p, ax, ay };
  }
  let mv = null, raf1 = false, lx = 0, ly = 0;
  const xyOf = e => { const b = wl.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  function upd() {
    raf1 = false; if (!mv) return; const [x, y] = mv;
    if (hold) {
      const dx = x - hold.x, dy = y - hold.y, d = Math.hypot(dx, dy);
      if (!hold.t && d > 14) { hold.t = rip(hold.p, hold.x, hold.y, dx, dy); hold.vx = hold.vy = 0; wl.classList.add('tear'); tip.classList.remove('on'); hold.s = (hold.t.ax < hold.p.w / 2 ? -1 : 1); }
      if (hold.t) { hold.vx = hold.vx * .6 + (x - lx) * .4; hold.vy = hold.vy * .6 + (y - ly) * .4; hold.m = `translate3d(${hold.p.x + dx}px,${hold.p.y + dy}px,0) rotate(${hold.p.a + hold.s * Math.min(20, d * .07)}deg) scale(1.03)`; hold.t.q.style.transform = hold.m; }
      lx = x; ly = y; return;
    }
    const p = hit(x, y); if (p !== hot) { hot = p; tip.classList.toggle('on', !!p); if (p) { $('h3', tip).innerHTML = `<span>${esc(p.v.n)}</span>${mark(p.v.by)}`; $('.cx-kn', tip).textContent = kind(p.v); $('.cx-dt', tip).textContent = meta(p.v); } }
    tip.classList.toggle('l', x > WD - 420); tip.classList.toggle('u', y > HT - 130); tip.style.transform = `translate3d(${x}px,${y}px,0)`;
  }
  wl.addEventListener('pointermove', e => { if (!hold && e.target.closest('.wl-f,.wl-v')) { mv = null; hot = null; tip.classList.remove('on'); return; } mv = xyOf(e); if (!raf1) { raf1 = true; requestAnimationFrame(upd); } });
  wl.addEventListener('pointerleave', () => { if (!hold) { hot = null; tip.classList.remove('on'); } });
  wl.addEventListener('pointerdown', e => { if (e.button || e.target.closest('.wl-f,.wl-v')) return; const [x, y] = xyOf(e), p = hit(x, y); if (!p) return; e.stopPropagation(); hold = { p, x, y, t: null }; lx = x; ly = y; try { wl.setPointerCapture(e.pointerId); } catch (z) {} });
  const drop = e => {
    if (!hold) return; const h = hold; hold = null; wl.classList.remove('tear'); hot = null;
    if (!h.t) { if (e.type === 'pointerup') { video(h.p); mv = null; tip.classList.remove('on'); } return; }
    f.classList.add('torn'); wl.classList.add('knows');
    const q = h.t.q, p = h.p, dx = lx - h.x, dy = ly - h.y, vx = clamp(h.vx, -40, 40), vy = clamp(h.vy, -40, 40);
    q.animate([{ transform: h.m || q.style.transform, opacity: 1 }, { opacity: 1, offset: .7 }, { transform: `translate3d(${p.x + dx + vx * 16}px,${p.y + dy + vy * 8 + HT * .95}px,0) rotate(${p.a + h.s * 70}deg) scale(.96)`, opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.45,.05,.75,.6)' }).onfinish = () => q.remove();
  };
  wl.addEventListener('pointerup', drop); wl.addEventListener('pointercancel', drop);
  f.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.re) { paste(); return; } who = b.dataset.w; $$('[data-w]', f).forEach(x => x.setAttribute('aria-pressed', String(x === b))); paste(); });
  let sz = '';
  return { layout() { WD = root.clientWidth; HT = root.clientHeight; if (!WD || sz === WD + 'x' + HT) return; phone(root); sz = WD + 'x' + HT; paste(true); },
    /* the first time, a strip comes off by itself: that is how one learns that the wall tears */
    on() { if (shown || CALM) return; shown = true; setTimeout(() => {
      if (!isOn() || hold || !wl.isConnected || f.classList.contains('torn')) return; const p = PS[2]; if (!p) return; const gx = p.x + p.w * .78, gy = p.y + p.h * .12, t = rip(p, gx, gy, -90, 190); f.classList.add('torn');
      t.q.animate([{ transform: p.T }, { transform: `translate3d(${p.x + 34}px,${p.y + 26}px,0) rotate(${p.a + 7}deg)`, offset: .42, easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: `translate3d(${p.x + 190}px,${p.y + HT}px,0) rotate(${p.a + 64}deg)` }], { duration: 1500, easing: 'cubic-bezier(.3,0,.2,1)' }).onfinish = () => t.q.remove();
    }, 900); },
    off() { shut(); }, stop() { shut(); }, paste, video, get PS() { return PS; } };
};

/* ==================== 6 to 10: the plain ones. Nothing to learn: everything is written, one click plays, nothing is ever blocked ==================== */

/* the two kinds of videos, always apart: the type beats, and the tutorials (how to make, how it was made) */
const CATS = [{ id: 'beats', t: 'Type beats', v: LIST.filter(v => !v.how) }, { id: 'tutos', t: 'Tutorials', v: LIST.filter(v => v.how) }].filter(g => g.v.length);
/* the marks of the platforms a kind is on */
const marks = g => [...new Set(g.v.map(v => markOf(v.by)))].map(m => mark(CX.channels.find(c => markOf(c.by) === m).by)).join('');

/* a 16:9 screen: the picture as a square on its own colours, the same for everyone; the video plays in it */
function Screen(host, o = {}) {
  host.classList.add('sn'); host.innerHTML = `<canvas></canvas><img alt="" decoding="async"><button type="button" class="sn-p" aria-label="Play">${PLAYI}</button>`;
  const cv = $('canvas', host), im = $('img', host), b = $('.sn-p', host); let cur = null, live = null, box = null;
  const A = {
    get live() { return live; }, get cur() { return cur; },
    show(v) { if (live || v === cur) return; cur = v; im.className = v.how ? 'wide' : ''; im.src = v.how ? src(v) : sqr(v); b.setAttribute('aria-label', 'Play: ' + v.t); pic(sqr(v), p => { if (cur === v) soft(cv, p); }); },
    play(v) { A.stop(true); A.show(v); hush(); live = v; box = el('div', 'sn-v', frame(v)); host.append(box); host.classList.add('live'); if (o.change) o.change(); },
    stop(quiet) { if (!live) return; live = null; box.remove(); box = null; host.classList.remove('live'); if (o.change && !quiet) o.change(); }
  };
  host.addEventListener('click', () => { if (!live && cur) { if (o.play) o.play(cur); else A.play(cur); } });
  return A;
}
/* the producers on one line, to see everyone or one of them */
function whoBar(set) {
  const n = el('div', 'wb', `<button type="button" data-w="all" aria-pressed="true">All</button>${CH.map(c => `<button type="button" class="nmr" data-w="${c.by}" aria-pressed="false"><span>${dn(c.by)}</span>${mark(c.by)}</button>`).join('')}`);
  n.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', n).forEach(x => x.setAttribute('aria-pressed', String(x === b))); set(b.dataset.w); });
  return n;
}
const only = w => (w === 'all' ? LIST : LIST.filter(v => v.by === w));

/* ---------- 6: two shelves. Type beats on one, tutorials on the other, big pictures, one scrolls sideways. The one that plays
   takes the height and the other shelf stays under it ---------- */
V[6] = root => {
  const sh = el('div', 'sh'), SS = []; root.append(sh); let WD = 0, HT = 0, PH = false, on = null;
  CATS.forEach(g => {
    const d = el('section', 'sh-s ' + g.id, `<header><h2>${g.t}</h2><div><button type="button" class="ic sm" data-d="-1" aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="st" d="M19 12H5M11 6l-6 6 6 6"/></svg></button><button type="button" class="ic sm" data-d="1" aria-label="More"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="st" d="M5 12h14M13 6l6 6-6 6"/></svg></button></div></header>
      <div class="sh-r">${g.v.map(v => `<article data-id="${v.id}"><button type="button" class="sh-p" aria-label="${esc(v.t)}"><img src="${v.how ? src(v) : sqr(v)}" alt="" decoding="async"><i>${PLAYI}</i></button><div class="sh-c"><h3>${esc(v.how ? full(v) : v.n)}</h3>${v.how ? '' : `<em>${esc(kind(v))}</em>`}<p class="nmr">${mark(v.by)}<b>${dn(v.by)}</b><span>${day(v.d)}</span></p></div><button type="button" class="btn sm pri sh-x">Close</button></article>`).join('')}</div>`);
    sh.append(d); const o = { d, g, r: $('.sh-r', d), b: $$('header button', d) }; SS.push(o);
    const ends = () => { const m = o.r.scrollWidth - o.r.clientWidth; o.b[0].disabled = o.r.scrollLeft < 3; o.b[1].disabled = o.r.scrollLeft > m - 3; }; o.ends = ends;
    o.b.forEach(b => b.addEventListener('click', () => o.r.scrollBy({ left: +b.dataset.d * o.r.clientWidth * .8, behavior: CALM ? 'auto' : 'smooth' }))); o.r.addEventListener('scroll', ends, { passive: true });
    o.r.addEventListener('click', e => { const a = e.target.closest('article'); if (!a) return; if (e.target.closest('.sh-x')) { stop(); return; } if (on && on.a === a) return; play(o, a); });
  });
  function size() {
    const cap = PH ? 66 : 92, hd = PH ? 42 : 60, gap = PH ? 14 : 24, room = HT - gap - 2 * hd; SS.forEach(o => {
      const big = on && on.o === o, sm = on && !big; let h = (room - 2 * cap) / 2; if (big) h = Math.min(room - cap - (PH ? 70 : 92), (WD * (PH ? 1 : .62)) * 9 / 16); if (sm) h = Math.max(50, room - cap - Math.min(room - cap - (PH ? 70 : 92), (WD * (PH ? 1 : .62)) * 9 / 16));
      if (sm) h = Math.min(h, (room - 2 * cap) / 2 * .8); o.d.style.setProperty('--h', h.toFixed(1) + 'px'); o.d.classList.toggle('thin', !!sm);
    });
  }
  function clear() { if (!on) return; on.f.remove(); on.a.classList.remove('live'); on = null; }
  function play(o, a) {
    clear(); hush(); const v = LIST.find(x => x.id === a.dataset.id); on = { o, a, f: el('div', 'sn-v', frame(v)) }; a.classList.add('live'); size(); const me = on;
    const t0 = now(), go = () => { if (on !== me) return; o.r.scrollLeft += (a.offsetLeft - o.r.scrollLeft) * (CALM ? 1 : .24); if (now() - t0 < 620) requestAnimationFrame(go); else { o.r.scrollLeft = a.offsetLeft; $('.sh-p', a).append(me.f); o.ends(); } }; requestAnimationFrame(go);
  }
  function stop() { clear(); size(); }
  return { layout() { WD = root.clientWidth; HT = root.clientHeight; if (!WD) return; PH = phone(root); sh.classList.add('still'); size(); void sh.offsetWidth; sh.classList.remove('still'); SS.forEach(o => o.ends()); }, on() {}, off: stop, stop };
};

/* ---------- 7: two halves. Every video on one screen, the type beats on the left and the tutorials on the right. The video
   plays at the top of its half, over the rest of its kind ---------- */
V[7] = root => {
  const hv = el('div', 'hv'), tip = el('div', 'tip', '<div><h3></h3><p class="mt cx-kn"></p><p class="mt cx-dt"></p></div>'), HS = []; root.append(hv, tip); let on = null, WD = 0, HT = 0, PH = false;
  CATS.forEach(g => {
    const d = el('section', 'hv-h ' + g.id, `<header><h2 class="nmr"><span>${g.t}</span>${marks(g)}</h2><p></p><button type="button" class="btn sm pri">Close</button></header><div class="hv-p"></div><div class="hv-g">${g.v.slice(0, g.id === 'beats' ? 24 : 15).map(v => `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><img src="${v.how ? src(v) : sqr(v)}" alt="" decoding="async"><b>${dn(v.by)}</b>${v.how ? '' : `<h3>${esc(v.n)}</h3>`}<i>${PLAYI}</i></button>`).join('')}</div>`);
    hv.append(d); const o = { d, g, p: $('.hv-p', d), t: $('header p', d), r: $('.hv-g', d) }; HS.push(o); $('header .btn', d).onclick = stop;
    o.r.addEventListener('click', e => { const b = e.target.closest('button'); if (b) play(o, LIST.find(v => v.id === b.dataset.id)); });
    o.r.addEventListener('pointermove', e => { const b = e.target.closest('button'); if (!b || e.pointerType === 'touch') { tip.classList.remove('on'); return; } const v = LIST.find(x => x.id === b.dataset.id), r = root.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (tip._v !== v) { tip._v = v; $('h3', tip).textContent = v.how ? full(v) : v.n; $('.cx-kn', tip).textContent = v.how ? '' : kind(v); $('.cx-dt', tip).textContent = meta(v); tip._w = tip.firstElementChild.offsetWidth; } tip.classList.add('on'); tip.classList.toggle('u', y > HT - 120); /* kept inside the plate */ tip.style.transform = `translate3d(${clamp(x > WD / 2 ? x - tip._w - 36 : x, -18, WD - tip._w - 18)}px,${y}px,0)`; });
    o.r.addEventListener('pointerleave', () => tip.classList.remove('on'));
  });
  function play(o, v) { const same = on && on.o === o; if (on) { on.f.remove(); if (!same) off1(on.o); } hush(); on = { o, f: el('div', 'sn-v', frame(v)) }; o.p.append(on.f); o.t.textContent = v.how ? full(v) : `${dn(v.by)}, ${v.n}`; $$('button', o.r).forEach(b => b.classList.toggle('on', b.dataset.id === v.id)); if (!same) { o.d.classList.add('live'); flick(o); } tip.classList.remove('on'); if (PH) hv.scrollTo({ top: o.d.offsetTop, behavior: CALM ? 'auto' : 'smooth' }); }
  function off1(o) { o.d.classList.remove('live'); o.t.textContent = ''; $$('.on', o.r).forEach(b => b.classList.remove('on')); flick(o); }
  const flick = o => { o.r.classList.remove('in'); void o.r.offsetWidth; o.r.classList.add('in'); };
  function stop() { if (!on) return; const o = on.o; on.f.remove(); on = null; off1(o); }
  return { layout() { WD = root.clientWidth; HT = root.clientHeight; if (!WD) return; PH = phone(root); }, on() {}, off: stop, stop };
};

/* ---------- 8: the dates. Two tabs, then one line for each video: its picture, the date, who, what. The line opens on the video ---------- */
V[8] = root => {
  const t = el('div', 'td'), ol = el('ol', 'sc td-l'), bar = el('div', 'td-t', CATS.map((g, i) => `<button type="button" data-c="${g.id}" aria-pressed="${!i}"><h2>${g.t}</h2></button>`).join('')); let open = null;
  t.append(bar, ol); root.append(t);
  const line = v => `<li data-id="${v.id}"><button type="button" class="td-r" aria-label="${esc(v.t)}"><img src="${v.how ? src(v) : sqr(v)}" alt="" decoding="async"><span class="td-d">${day(v.d).replace(/, (\d+)$/, '<span class="td-y">$1</span>')}</span><span class="td-w nmr"><b>${dn(v.by)}</b>${mark(v.by)}</span><span class="td-n"><h3>${esc(v.how ? full(v) : v.n)}</h3>${v.how ? '' : `<em>${esc(kind(v))}</em>`}</span><i>${PLAYI}<svg viewBox="0 0 24 24" aria-hidden="true"><path class="st" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></i></button></li>`;
  function tab(id) { open = null; const g = CATS.find(x => x.id === id); $$('button', bar).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === id))); ol.className = 'sc td-l ' + id; ol.innerHTML = g.v.map(line).join(''); ol.scrollTop = 0; void ol.offsetWidth; ol.classList.add('in'); }
  bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.getAttribute('aria-pressed') !== 'true') tab(b.dataset.c); });
  function shut() { if (!open) return; $('.td-v', open).remove(); open.classList.remove('open'); open = null; }
  ol.addEventListener('click', e => {
    const li = e.target.closest('li'); if (!li || !e.target.closest('.td-r')) return; const same = li === open; shut(); if (same) return; hush();
    open = li; li.classList.add('open'); li.append(el('div', 'td-v', `<div>${frame(LIST.find(v => v.id === li.dataset.id))}</div>`));
    const top = li.offsetTop - ol.offsetTop; if (top < ol.scrollTop || top + li.offsetHeight > ol.scrollTop + ol.clientHeight - 40) ol.scrollTo({ top: Math.max(0, top - 6), behavior: CALM ? 'auto' : 'smooth' });
  });
  tab(CATS[0].id);
  return { layout() { const w = root.clientWidth, h = root.clientHeight; if (!w) return; phone(root); t.style.setProperty('--u', Math.min(1, Math.max(.66, w / 1480)) + 'px'); t.style.setProperty('--vh', h + 'px'); }, on() {}, off: shut, stop: shut, tab };
};

/* ---------- 9: four lines. A line for each producer; the one you open shows his screen and his videos. When he makes both
   kinds, his line has the two names: one click passes from his type beats to his tutorials ---------- */
V[9] = root => {
  const ac = el('div', 'ac'), RS = []; root.append(ac); let at = 0, WD = 0, HT = 0, PH = false;
  CH.forEach((c, i) => {
    const K = CATS.map(g => ({ id: g.id, t: g.t, v: LIST.filter(v => v.by === c.by && g.v.includes(v)).slice(0, 8) })).filter(k => k.v.length).sort((a, b) => NEW(a.v[0], b.v[0]));
    const tabs = `<div class="ac-k${K.length > 1 ? ' two' : ''}">${K.map(k => `<button type="button" data-k="${k.id}"${K.length > 1 ? '' : ' tabindex="-1"'}>${k.t}</button>`).join('')}</div>`;
    const d = el('section', 'ac-r', `<div class="ac-h"><button type="button" class="ac-o" aria-label="${dn(c.by)}"></button><h2 class="nmr"><span>${dn(c.by)}</span>${mark(c.by)}</h2>${tabs}<div class="ac-n"><h3></h3><p class="mt"></p></div></div>
      <div class="ac-b">${K.length > 1 ? tabs : ''}<div class="ac-s"></div><div class="ac-g"></div></div>`);
    ac.append(d); const o = { d, c, K, k: null, h: $('.ac-n h3', d), p: $('.ac-n p', d), g: $('.ac-g', d) }; RS.push(o);
    o.sc = Screen($('.ac-s', d), { change: () => tell(o) });
    o.kind = id => { if (o.k && o.k.id === id) return; o.k = K.find(k => k.id === id); o.sc.stop(true);
      o.g.innerHTML = o.k.v.map(v => `<button type="button" data-id="${v.id}" aria-label="${esc(v.t)}"><img src="${sqr(v)}" alt="" decoding="async"><h3>${v.how ? `<small>${/^how to/i.test(v.n) ? 'How to' : /\bremake$/.test(kind(v)) ? 'Remake' : 'Tutorial'}</small>` : ''}${esc(v.n.replace(/^how to /i, ''))}</h3></button>`).join('');
      $$('.ac-k button', d).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === id))); o.sc.show(o.k.v[0]); tell(o); };
    o.kind(K[0].id);
    const open = () => { if (at === i) return false; RS[at].sc.stop(); at = i; place(); return true; };
    $('.ac-o', d).onclick = () => { if (!open()) o.sc.stop(); };
    if (K.length > 1) $$('.ac-k button', d).forEach(b => { b.onclick = () => { open(); o.kind(b.dataset.k); }; });
    const of = e => { const b = e.target.closest('button'); return b && o.k.v.find(v => v.id === b.dataset.id); };
    o.g.addEventListener('pointerover', e => { const v = of(e); if (v && e.pointerType !== 'touch' && !o.sc.live) { o.sc.show(v); tell(o); } });
    o.g.addEventListener('click', e => { const v = of(e); if (v) o.sc.play(v); });
  });
  function tell(o) { const v = o.sc.live || o.sc.cur; if (!v) return; o.h.textContent = v.how && !PH ? full(v) : v.n; o.p.textContent = `${v.how ? 'Tutorial' : kind(v)} · ${day(v.d)}`; $$('button', o.g).forEach(b => b.classList.toggle('on', b.dataset.id === v.id)); }
  function place() {
    const G = PH ? 8 : 10, ch = PH ? 58 : Math.round(clamp(HT * .135, 70, 108)), full = HT - 3 * (ch + G); let y = 0; ac.style.setProperty('--ch', ch + 'px'); ac.style.setProperty('--fh', full + 'px');
    RS.forEach((o, i) => { const s = i === at ? full : ch; o.d.style.transform = `translate3d(0,${y}px,0)`; o.d.style.clipPath = `inset(0px 0px ${full - s}px 0px round ${PH ? 20 : 26}px)`; o.d.classList.toggle('open', i === at); y += s + G; });
  }
  const stop = () => RS.forEach(o => o.sc.stop());
  return { layout() { WD = root.clientWidth; HT = root.clientHeight; if (!WD) return; PH = phone(root); RS.forEach(tell); ac.classList.add('still'); place(); void ac.offsetWidth; ac.classList.remove('still'); }, on() {}, off: stop, stop };
};

/* ---------- 10: the feed. The pictures in their own shape, the newest first. The video opens in a corner and the feed goes on ---------- */
V[10] = root => {
  const fd = el('div', 'fd'), box = el('div', 'sc fd-l'); let who = 'all', n = 0, vw = null;
  const bar = whoBar(w => { who = w; fill(); box.scrollTop = 0; }); fd.append(bar, box); root.append(fd);
  const tile = v => { const b = el('button', 'fd-t', `<span style="aspect-ratio:${v.w}/${v.h}"><img src="${src(v)}" alt="" decoding="async"><i>${PLAYI}</i></span><h3>${esc(v.n)}</h3><span class="fd-k">${esc(kind(v))}</span><span class="fd-w nmr"><b>${dn(v.by)}</b>${mark(v.by)}<em>${day(v.d)}</em></span>`); b.type = 'button'; b.dataset.id = v.id; b.setAttribute('aria-label', v.t); return b; };
  function fill() {
    const G = CATS.map(g => ({ ...g, l: only(who).filter(v => g.v.includes(v)) })).filter(g => g.l.length), two = G.length > 1, P = root.classList.contains('ph');
    box.replaceChildren(...G.map(g => {
      const tu = g.id === 'tutos', c = P ? (tu ? 1 : 2) : two ? (tu ? (n > 4 ? 2 : 1) : Math.max(2, n - 2)) : tu ? Math.max(2, n - 2) : n, cols = Array.from({ length: c }, () => ({ e: el('div', 'fd-c'), h: 0 }));
      g.l.forEach(v => { const k = cols.reduce((a, b) => (b.h < a.h - .02 ? b : a)); k.h += v.h / v.w + .34; k.e.append(tile(v)); });
      const z = el('section', 'fd-z ' + g.id + (c > 1 ? ' cols' : ''), `<h2>${g.t}</h2>`), w = el('div', 'fd-g'); w.append(...cols.map(k => k.e)); z.append(w); return z;
    })); here();
  }
  const here = () => $$('.fd-t', box).forEach(b => b.classList.toggle('on', !!vw && b.dataset.id === vw.id));
  function stop() { if (!vw) return; vw.e.remove(); vw = null; here(); }
  box.addEventListener('click', e => { const b = e.target.closest('.fd-t'); if (!b) return; const v = LIST.find(x => x.id === b.dataset.id); if (vw && vw.id === v.id) { stop(); return; } const first = !vw; if (vw) vw.e.remove(); hush();
    vw = { id: v.id, e: el('div', 'fd-v' + (first ? ' in' : ''), `<header><h3 class="nmr"><span>${esc(v.n)}</span>${mark(v.by)}</h3><p class="mt">${meta(v)}</p><button type="button" class="btn sm pri">Close</button></header><div>${frame(v)}</div>`) }; fd.append(vw.e); $('button', vw.e).onclick = stop; here(); });
  return { layout() { const w = root.clientWidth; if (!w) return; const p = phone(root), k = p ? 2 : w < 1000 ? 3 : w < 1300 ? 4 : 5; fd.style.setProperty('--u', Math.min(1, Math.max(.7, w / 1480)) + 'px'); if (k !== n) { n = k; fill(); } /* the two kinds share the width: the tutorials' column is worth two */ }, on() {}, off: stop, stop };
};

/* ---------- mounting, and the switch ---------- */
plate.classList.add('cxon');
let cur = null, n = 0;
const sw = el('div'); sw.id = 'cxs'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Sketch');
sw.innerHTML = Object.keys(V).map(Number).map(i => `${i === 6 ? '<i></i>' : ''}<button type="button" data-n="${i}" aria-pressed="false">${i}</button>`).join(''); $('#logo').after(sw);
function mount(i) {
  if (i === n) return; if (cur) { cur.api.off(); cur.root.remove(); }
  n = i; const root = el('div', 'cx v' + i); plate.append(root); cur = { root, api: V[i](root) }; cur.api.layout(); if (isOn()) cur.api.on();
  $$('button', sw).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.n === i))); try { history.replaceState(null, '', location.pathname + '#' + i); } catch (e) {}
}
sw.addEventListener('click', e => { const b = e.target.closest('button'); if (b) mount(+b.dataset.n); });
D.addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (isOn() && /^[0-9]$/.test(e.key)) mount(+e.key || 10); if (e.key === 'Escape' && cur) cur.api.stop(); });
let was = null; const see = () => { const o = isOn(); if (o === was) return; was = o; sw.classList.toggle('on', o); if (cur) { if (o) { cur.api.layout(); cur.api.on(); } else cur.api.off(); } };
new MutationObserver(see).observe(plate, { attributes: true, attributeFilter: ['class', 'aria-hidden'] });
W.addEventListener('resize', () => { clearTimeout(mount.t); mount.t = setTimeout(() => cur && cur.api.layout(), 120); });
AW.A.addEventListener('play', () => { if (cur) cur.api.stop(); });
ALL.forEach(v => { pic(src(v)); });
{ const k = +location.hash.slice(1); mount(V[k] ? k : 1); }
if (D.fonts) D.fonts.ready.then(() => { if (cur && cur.api.fonts) cur.api.fonts(); });
W.__cx = { mount, get api() { return cur.api; }, openVideo, closeVideo, ALL, CH };
AW.go(AW.CONTI, { fast: true }); see();
})();
