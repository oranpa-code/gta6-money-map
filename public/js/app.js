/* Vice City Secrets — לוגיקת האפליקציה */
'use strict';
{
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const ic = (n, cls = 'ico') => `<svg class="${cls}"><use href="#i-${n}"/></svg>`;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- גרסה ---------- */
$$('[data-ver]').forEach((e) => { e.textContent = APP.version; });
$$('[data-date]').forEach((e) => { e.textContent = APP.date.split('-').reverse().join('.'); });

/* ---------- מצב (נשמר במכשיר) ---------- */
let maxCh = store.get('gta6ch', 9);
const layersOn = new Set(store.get('vcsLayers', Object.keys(LAYER)));
const missing = new Set(store.get('vcsMissing', []));
let hideDone = store.get('vcsHideDone', false);
const done = new Set(store.get('gta6done', []));
const saveDone = () => store.set('gta6done', [...done]);
let sel = null, trip = null; // trip = {from, to}

const fmt = (n) => '$' + n.toLocaleString('en-US');
const val = (p) => (p.min || 0) + (p.bonus || 0);
const amtTxt = (p) => p.each ? 'עד ' + fmt(p.max) + ' לתיק'
  : (p.min === p.max ? fmt(p.min) : fmt(p.min) + '–' + fmt(p.max).slice(1)) + (p.plus ? '+' : '') + (p.bonus ? ' + קלף ' + fmt(p.bonus) : '');
const chTxt = (p) => (p.ch === 1 ? 'מפרק 1' : 'מפרק ' + p.ch) + (p.chEnd ? ' עד סוף פרק ' + p.chEnd : '') + (p.est ? ' (הערכה)' : '');
const ALL = [...P, ...DEST];
const byId = (id) => ALL.find((q) => q.id === id);
const iconOf = (p) => p.layer === 'atm' ? 'atm' : p.layer === 'buyer' ? (p.buys.car ? 'car' : p.buys.card ? 'card' : 'store') : CAT[p.cat].i;
const effCh = (p) => maxCh === 9 ? 6 : Math.max(maxCh, p ? p.ch : 1);
const openAt = (p, ch) => p.ch <= ch && (!p.chEnd || p.chEnd >= ch);
const vis = (p) => layersOn.has(p.layer)
  && (maxCh === 9 || openAt(p, maxCh))
  && !(p.needs || []).some((g) => missing.has(g))
  && !(hideDone && done.has(p.id));

/* ---------- מצלמה: זום וגרירה ---------- */
const box = $('#mapbox'), svg = $('#map'), sheet = $('#sheet');
let W = 1, H = 1, cam = { x: 0, y: 0, w: 1000 }, fitW = 1000, lastPinW = 0;
/* עולם המפה: מפת פלורידה = 1000×1000; "המפה שלי" = מידות הצילום בפיקסלים */
const WORLD = { w: 1000, h: 1000 };
let MINW = 30;
let baseMode = store.get('vcsBase', 'fl'), myMap = null; // myMap = {url, w, h}
/* מיקום כל נקודה על מפת Leonida הרשמית נשמר בנתונים כ-gp (שבר מרוחב/גובה מפת הפוסטר 1652×2262).
   cal = {poster:1} כשנטענה מפת הפוסטר עצמה, או {space:'gp', m, r} אחרי כיול ידני */
const POSTER = { w: 1652, h: 2262 };
let cal = store.get('vcsCal', null);
if (cal && !cal.poster && cal.space !== 'gp') cal = null; // כיול ישן לפי מפת פלורידה — לא תקף יותר
const pinFix = store.get('vcsPinFix', {});     // תיקוני מיקום ידניים לכל סיכה, רק במפה שלי
const mine = () => baseMode === 'mine' && myMap && cal;
/* מיקום נקודה בעולם הנוכחי */
const at = (p) => {
  if (!mine()) return { x: p.x, y: p.y };
  if (pinFix[p.id]) return { x: pinFix[p.id][0], y: pinFix[p.id][1] };
  if (cal.poster) return { x: p.gp[0] * WORLD.w, y: p.gp[1] * WORLD.h };
  return calMap(p.gp[0] * POSTER.w, p.gp[1] * POSTER.h);
};
/* אפינית + תיקון מקומי: כל נקודת כיול "מושכת" את הסיכות שסביבה (ממוצע משוקלל לפי מרחק) */
function calMap(x, y) {
  const m = cal.m; let X = m[0] * x + m[1] * y + m[2], Y = m[3] * x + m[4] * y + m[5];
  if (cal.r && cal.r.length > 2) {
    let sw = 0, dx = 0, dy = 0;
    for (const [sx, sy, rx, ry] of cal.r) { const w = 1 / ((sx - x) ** 2 + (sy - y) ** 2 + 60); sw += w; dx += w * rx; dy += w * ry; }
    X += dx / sw; Y += dy / sw;
  }
  return { x: X, y: Y };
}
const camH = (w = cam.w) => w * H / W;
function fit() { return W / H >= WORLD.w / WORLD.h ? WORLD.h * W / H : WORLD.w; }
/* גבולות: המפה לא בורחת, אבל מותר להזיז אותה מעבר לאזור שהכרטיסייה והסרגל מסתירים */
function covered() {
  const open = sheet && sheet.classList.contains('open');
  if (!open) return { l: 0, b: 0 };
  if (desk()) return { l: 440, b: 0 };
  const bx = box.getBoundingClientRect(), sh = sheet.getBoundingClientRect();
  return { l: 0, b: Math.max(0, bx.bottom - sh.top) };
}
function clamp(c) {
  c.w = Math.min(Math.max(c.w, MINW), fitW);
  const h = camH(c.w), k = c.w / W, cv = covered();
  const fitX = (lo, hi) => lo > hi ? (lo + hi) / 2 : null;
  const WW = WORLD.w, WH = WORLD.h;
  const minX = -cv.l * k, maxX = WW - c.w, minY = -56 * k, maxY = WH - h + cv.b * k;
  c.x = c.w >= WW && !cv.l ? (WW - c.w) / 2 : (fitX(minX, maxX) ?? Math.min(Math.max(c.x, minX), maxX));
  c.y = h >= WH + 56 * k && !cv.b ? (WH - h) / 2 : (fitX(minY, maxY) ?? Math.min(Math.max(c.y, minY), maxY));
  return c;
}
let raf = 0;
function apply() {
  clamp(cam);
  svg.setAttribute('viewBox', `${cam.x.toFixed(2)} ${cam.y.toFixed(2)} ${cam.w.toFixed(2)} ${camH().toFixed(2)}`);
  if (Math.abs(cam.w - lastPinW) / cam.w > 0.015) drawPins();
}
const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; apply(); }); };
const toUnits = (px, py) => ({ x: cam.x + px / W * cam.w, y: cam.y + py / H * camH() });
function zoomAt(px, py, f) {
  const u = toUnits(px, py), w = Math.min(Math.max(cam.w * f, MINW), fitW);
  cam.x = u.x - px / W * w; cam.y = u.y - py / H * camH(w); cam.w = w; schedule();
}
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
let anim = 0;
function animateTo(t, dur = 320) {
  cancelAnimationFrame(anim); clamp(t);
  const s = { ...cam }, t0 = performance.now();
  if (reduce) { Object.assign(cam, t); apply(); return; }
  const step = (now) => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    cam.x = s.x + (t.x - s.x) * e; cam.y = s.y + (t.y - s.y) * e; cam.w = s.w + (t.w - s.w) * e;
    apply(); if (k < 1) anim = requestAnimationFrame(step);
  };
  anim = requestAnimationFrame(step);
}
/* תצוגת בית: בטלפון לאורך — היבשה ממלאת את הרוחב; אחרת — כל המפה */
const home = () => {
  if (mine()) return { x: 0, y: 0, w: fitW };
  const w = W / H < 0.8 ? Math.min(fitW, 640) : fitW; return { x: 440 - w / 2, y: 450 - camH(w) / 2, w };
};
const resetView = () => animateTo(home());
const desk = () => innerWidth >= 900;
/* מרכז נקודה באזור שהכרטיסייה לא מסתירה */
function focusOn(pts, minZoom = 2.2) {
  const ps = pts.map(at), xs = ps.map((p) => p.x), ys = ps.map((p) => p.y);
  const sheetPx = desk() ? 440 : 0, freeW = W - sheetPx;
  const freeH = desk() ? H - 70 : H * 0.42;
  const pad = fitW * 0.06, bw = Math.max(...xs) - Math.min(...xs) + pad, bh = Math.max(...ys) - Math.min(...ys) + pad;
  let w = pts.length > 1 ? Math.max(bw * W / freeW, bh * W / freeH) : Math.min(cam.w, fitW / minZoom);
  w = Math.min(Math.max(w, MINW), fitW);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const k = w / W;
  // נקודת היעד על המסך: בדסקטופ — מרכז האזור הימני (הכרטיסייה משמאל); בטלפון — 30% מלמעלה
  const sx = desk() ? sheetPx + freeW / 2 : W / 2, sy = desk() ? 70 + freeH / 2 : 64 + freeH / 2;
  animateTo({ x: cx - sx * k, y: cy - sy * k, w });
}

/* אזורים בתוך Vice City — צפופים, ולכן מתקרבים אליהם יותר */
const VCRX = /Vice City|Ocean Beach|Washington|Waxman|Downtown|Little Cuba|La Perle|Rockridge|Southside|Balsero|Peacock|Bayside|Shoreline|Tequesta|Decor|VCIA|Stockyard|שדה התעופה/;
/* ---------- מפת בסיס ---------- */
function drawBase() {
  const B = BASEMAP;
  const fl = `<defs>
    <pattern id="w" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0 11q5.5-4 11 0t11 0" fill="none" stroke="var(--sea2)" stroke-width="1.2" opacity=".45"/></pattern>
    <radialGradient id="glowSea" cx=".8" cy=".7" r=".6"><stop offset="0" stop-color="#ff4fa3" stop-opacity=".2"/><stop offset="1" stop-color="#ff4fa3" stop-opacity="0"/></radialGradient>
    <clipPath id="landClip"><path d="${B.land}"/></clipPath>
  </defs>
  <rect x="-3000" y="-3000" width="7000" height="7000" fill="var(--sea)"/><rect x="-3000" y="-3000" width="7000" height="7000" fill="url(#w)"/><rect width="1000" height="1000" fill="url(#glowSea)"/>
  <path d="${B.neighbors}" fill="var(--land2)" opacity=".8"/>
  <path d="${B.land}" fill="var(--land2)" transform="translate(3 5)"/>
  <path d="${B.land}" fill="var(--land)" stroke="#ff4fa366" stroke-width="1.6" stroke-linejoin="round"/>
  <g clip-path="url(#landClip)"><path d="${B.glades}" fill="var(--swamp)"/><path d="${B.city}" fill="var(--city)" opacity=".85"/><path d="${B.pgcity}" fill="var(--city)" opacity=".7"/></g>
  <path d="${B.beach}" fill="var(--land)" stroke="#3ee0d066" stroke-width="1"/>
  <path d="${B.lake}" fill="var(--sea2)"/>`;
  const my = mine() ? `<rect x="-${WORLD.w}" y="-${WORLD.h}" width="${WORLD.w * 3}" height="${WORLD.h * 3}" fill="#0d0518"/><image href="${myMap.url}" width="${WORLD.w}" height="${WORLD.h}" preserveAspectRatio="none"/>` : '';
  svg.innerHTML = (mine() ? my : fl) + '<g id="lblG"></g><g id="routeG"></g><g id="pinsG"></g>';
}
drawBase();
let pinsG = $('#pinsG'), routeG = $('#routeG'), lblG = $('#lblG');


/* ---------- סיכות ---------- */
function shapePath(kind, r) {
  const d = r * 1.28;
  if (kind === 'diamond') return `<path class="body" d="M0 ${-d}L${d} 0L0 ${d}L${-d} 0Z"/>`;
  if (kind === 'square') return `<rect class="body" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" rx="${r * 0.32}"/>`;
  if (kind === 'hex') { const a = r * 1.12; return `<path class="body" d="M${-a / 2} ${-a * 0.87}H${a / 2}L${a} 0L${a / 2} ${a * 0.87}H${-a / 2}L${-a} 0Z"/>`; }
  if (kind === 'triangle') { const a = r * 1.35; return `<path class="body" d="M0 ${-a}L${a * 0.95} ${a * 0.68}H${-a * 0.95}Z" stroke-linejoin="round"/>`; }
  return `<circle class="body" r="${r * 1.05}"/>`;
}
function drawPins() {
  lastPinW = cam.w;
  if (calibrating) { lblG.innerHTML = ''; routeG.innerHTML = ''; return; }
  const k = cam.w / W, r = 14 * k, zoomed = fitW / cam.w >= 2.2;
  const list = ALL.filter(vis).sort((a, b) => (a.layer === 'buyer' || a.layer === 'atm' ? -1 : 0) - (b.layer === 'buyer' || b.layer === 'atm' ? -1 : 0) || val(a) - val(b));
  const s = list.findIndex((p) => p.id === sel); if (s > -1) list.push(list.splice(s, 1)[0]);
  pinsG.style.setProperty('--sw', 2 * k); pinsG.style.setProperty('--sw2', 3 * k);
  pinsG.innerHTML = list.map((p) => {
    const L = LAYER[p.layer], isDone = done.has(p.id), tgt = trip && trip.to === p.id;
    const gi = r * 1.15;
    const q = at(p);
    return `<g class="pin${sel === p.id ? ' sel' : ''}${isDone ? ' done' : ''}${tgt ? ' target' : ''}" data-id="${p.id}" transform="translate(${q.x} ${q.y})" style="color:${L.c}" tabindex="0" role="button" aria-label="${p.name}${p.min ? ', ' + amtTxt(p) : ''}${isDone ? ', בוצע' : ''}">
      <circle r="${22 * k}" fill="transparent"/>
      ${sel === p.id ? `<circle class="ring" r="${r * 1.9}"/>` : ''}
      ${tgt ? `<circle class="tring" r="${r * 1.6}" stroke-width="${3 * k}"/>` : ''}
      <g fill="${L.c}">${shapePath(L.shape, r)}</g>
      <use class="glyph" href="#i-${iconOf(p)}" x="${-gi / 2}" y="${-gi / 2}" width="${gi}" height="${gi}" style="stroke-width:2.6"/>
      ${isDone ? `<g class="chk" transform="translate(${r * 0.95} ${-r * 0.95})"><circle r="${r * 0.62}"/><path d="M${-r * 0.3} 0l${r * 0.2} ${r * 0.22}l${r * 0.38} ${-r * 0.42}" stroke-width="${2.2 * k}"/></g>` : ''}
      ${zoomed && p.min ? `<text class="val" y="${r * 2.55}" text-anchor="middle" style="font-size:${12 * k}px;stroke-width:${3 * k}px">${p.each ? '∞' : Math.round(val(p) / 1000) + 'K'}</text>` : ''}
    </g>`;
  }).join('');
  drawRoute(); drawLabels();
  const n = P.filter(vis).length;
  $('#mapnote').innerHTML = `<b>${n}</b> מקומות · ${mine() ? 'המפה שלי' : 'פלורידה בסגנון Leonida'} · זום ×${(fitW / cam.w).toFixed(1)}`;
}
/* שמות אזורים ושכונות לפי רמת הזום, בגודל קבוע במסך */
function drawLabels() {
  if (mine()) { lblG.innerHTML = ''; return; }
  const k = cam.w / W, z = fitW / cam.w;
  lblG.innerHTML = BASEMAP.labels.filter((l) => l.lv === 1 ? z < 9 : l.lv === 2 ? z >= 2.2 : z >= 4).map((l) =>
    `<text class="rl rl${l.lv}" x="${l.x}" y="${l.y}" text-anchor="middle" style="font-size:${(l.lv === 1 ? 19 : l.lv === 2 ? 15 : 13) * k}px;stroke-width:${3 * k}px">${l.t}</text>`).join('');
}
function drawRoute() {
  if (!trip) { routeG.innerHTML = ''; return; }
  const a = at(byId(trip.from)), b = at(byId(trip.to)), k = cam.w / W;
  routeG.innerHTML = `<path class="route" d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke-width="${3.5 * k}" stroke-dasharray="${8 * k} ${7 * k}"/>`;
}

/* ---------- מחוות: גרירה, צביטה, גלגלת, הקשה כפולה ---------- */
const ptrs = new Map();
let gest = null, lastTap = { t: 0, x: 0, y: 0 };
const rel = (e) => { const b = box.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
let tapHook = null;
box.addEventListener('pointerdown', (e) => {
  if (e.target.closest('.fab, .basepop, .calbar')) return;
  try { box.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointers */ }
  cancelAnimationFrame(anim);
  ptrs.set(e.pointerId, rel(e));
  if (ptrs.size === 1) { const p = rel(e); gest = { mode: 'pan', sx: p.x, sy: p.y, cx: cam.x, cy: cam.y, moved: 0, t: performance.now(), cx0: e.clientX, cy0: e.clientY }; }
  else if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    gest = { mode: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y), w: cam.w, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, u: toUnits((a.x + b.x) / 2, (a.y + b.y) / 2), moved: 99 };
  }
});
box.addEventListener('pointermove', (e) => {
  if (!ptrs.has(e.pointerId) || !gest) return;
  ptrs.set(e.pointerId, rel(e));
  if (gest.mode === 'pan' && ptrs.size === 1) {
    const p = rel(e), dx = p.x - gest.sx, dy = p.y - gest.sy;
    gest.moved = Math.max(gest.moved, Math.hypot(dx, dy));
    if (gest.moved > 4) box.classList.add('dragging');
    cam.x = gest.cx - dx / W * cam.w; cam.y = gest.cy - dy / H * camH(); schedule();
  } else if (gest.mode === 'pinch' && ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const w = Math.min(Math.max(gest.w * gest.d / d, MINW), fitW);
    cam.w = w; cam.x = gest.u.x - mx / W * w; cam.y = gest.u.y - my / H * camH(w); schedule();
  }
});
const endPtr = (e) => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId); box.classList.remove('dragging');
  if (gest && gest.mode === 'pinch') { if (ptrs.size === 1) { const [p] = [...ptrs.values()]; gest = { mode: 'pan', sx: p.x, sy: p.y, cx: cam.x, cy: cam.y, moved: 99 }; } else gest = null; return; }
  if (!gest || ptrs.size) return;
  const g = gest; gest = null;
  if (e.type === 'pointercancel' || g.moved > 8 || performance.now() - g.t > 450) return;
  // הקשה
  if (tapHook) { const q = rel(e); tapHook(toUnits(q.x, q.y)); return; }
  const el = document.elementFromPoint(e.clientX, e.clientY), pin = el && el.closest && el.closest('.pin');
  if (pin) { select(pin.dataset.id); lastTap.t = 0; return; }
  const now = performance.now(), p = rel(e);
  if (now - lastTap.t < 320 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 30) {
    const u = toUnits(p.x, p.y), w = Math.max(cam.w / 2, MINW);
    animateTo({ x: u.x - p.x / W * w, y: u.y - p.y / H * camH(w), w }); lastTap.t = 0;
  } else { lastTap = { t: now, x: p.x, y: p.y }; if (sel) closeSheet(); }
};
box.addEventListener('pointerup', endPtr);
box.addEventListener('pointercancel', endPtr);
box.addEventListener('wheel', (e) => { e.preventDefault(); const p = rel(e); zoomAt(p.x, p.y, Math.exp(e.deltaY * 0.0016)); }, { passive: false });
box.addEventListener('keydown', (e) => { const g = e.target.closest('.pin'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(g.dataset.id); } });
const zoomBtn = (f) => { const w = Math.min(Math.max(cam.w * f, MINW), fitW), cx = cam.x + cam.w / 2, cy = cam.y + camH() / 2; animateTo({ x: cx - w / 2, y: cy - camH(w) / 2, w }, 220); };
$('#zin').onclick = () => zoomBtn(0.55);
$('#zout').onclick = () => zoomBtn(1.8);
$('#zreset').onclick = resetView;

new ResizeObserver(() => {
  const r = box.getBoundingClientRect(); if (!r.width || !r.height) return;
  const first = W === 1, z = fitW / cam.w, cx = cam.x + cam.w / 2, cy = cam.y + camH() / 2;
  W = r.width; H = r.height; fitW = fit();
  if (first) { cam = home(); }
  else { cam.w = fitW / z; cam.x = cx - cam.w / 2; cam.y = cy - camH() / 2; }
  lastPinW = 0; apply();
}).observe(box);


/* ---------- מצב רינדור לתמונות המפה (tools/render-map-images.py) ---------- */
if (new URLSearchParams(location.search).has('render')) {
  document.documentElement.classList.add('render');
  window.__vcsShot = (id) => {
    const p = byId(id); sel = id; trip = null;
    for (const k of Object.keys(LAYER)) layersOn.add(k);
    maxCh = 9; hideDone = false; missing.clear(); done.clear();
    const w = VCRX.test(p.area) ? 130 : 260;
    cam = { x: p.x - w / 2, y: p.y - camH(w) / 2, w }; lastPinW = 0; apply();
    const k = cam.w / W, t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.setAttribute('x', p.x); t.setAttribute('y', p.y - 34 * k); t.setAttribute('text-anchor', 'middle'); t.setAttribute('class', 'shotlbl');
    t.style.fontSize = 20 * k + 'px'; t.style.strokeWidth = 5 * k + 'px'; t.textContent = p.name; pinsG.appendChild(t);
    return true;
  };
}

/* ---------- יעד קרוב: קונה / כספומט ---------- */
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const GOODS = ['drugs', 'jewelry', 'bills', 'mixed'];
function routesFor(p) {
  if (!p.loot) return [];
  const ch = effCh(p), out = [];
  const pick = (need, kind, why) => {
    const c = DEST.filter((d) => d.layer === 'buyer' && openAt(d, ch) && need.some((n) => (d.buys[n] || 0) > 0));
    if (!c.length) return;
    const score = (d) => Math.max(...need.map((n) => d.buys[n] || 0));
    const near = c.reduce((a, b) => dist(p, a) <= dist(p, b) ? a : b);
    const best = c.reduce((a, b) => score(a) > score(b) || (score(a) === score(b) && dist(p, a) <= dist(p, b)) ? a : b);
    out.push({ kind, why, near, best, score });
  };
  const goods = p.loot.filter((l) => GOODS.includes(l));
  if (goods.length) pick(goods, 'goods', goods.map((l) => LOOT[l].n).join(', '));
  if (p.loot.includes('card')) pick(['card'], 'card', 'קלף אספנות');
  if (p.loot.includes('car')) pick(['car'], 'car', 'רכב');
  if (p.loot.includes('cash')) {
    const dep = [...DEST.filter((d) => d.layer === 'atm' && openAt(d, Math.max(ch, d.ch))), ...P.filter((q) => q.cat === 'bank')];
    const near = dep.reduce((a, b) => dist(p, a) <= dist(p, b) ? a : b);
    out.push({ kind: 'cash', why: 'מזומן להפקדה', near, best: near, score: () => 0 });
  }
  return out;
}
function showRoute(p, to) {
  trip = { from: p.id, to: to.id };
  const t = byId(to.id);
  if (t && !vis(t)) { layersOn.add(t.layer); store.set('vcsLayers', [...layersOn]); drawFilters(); }
  drawPins(); focusOn([p, to], 1);
}


/* ---------- תמונות + ניווט סריק ---------- */
/* מצב מפתח: מציג את שם הקובץ החסר. מופעל ב-localhost או עם ?dev=1 (וכבה עם ?dev=0) */
{
  const q = new URLSearchParams(location.search);
  if (q.has('dev')) store.set('vcsDev', q.get('dev') !== '0');
}
const DEV = /^(localhost|127\.|192\.168\.)/.test(location.hostname) || store.get('vcsDev', false);
const imgsOf = (p) => p.images || [];
function carouselHTML(p) {
  const im = imgsOf(p); if (!im.length) return '';
  return `<div class="car${im.length === 1 ? ' one' : ''}" id="car">${im.map((m, i) => `<figure class="slide" data-i="${i}">
      <img src="${m.src}" alt="${m.caption}" loading="lazy" decoding="async" draggable="false">
      <span class="itag ${m.type}">${ic(m.type === 'map' ? 'map' : 'camera')}${IMGTYPE[m.type]}</span>
      <figcaption>${m.caption}</figcaption>
      <div class="ph">${ic(m.type === 'map' ? 'map' : 'camera')}<b>${m.type === 'map' ? 'תמונת המפה עוד לא נוצרה' : 'עוד אין צילום מהשטח'}</b>
        <span>${m.type === 'map' ? 'המפה הראשית למעלה מראה את המיקום.' : m.caption}</span>${DEV ? `<code>public/${m.src}</code>` : ''}</div>
    </figure>`).join('')}</div>
    ${im.length > 1 ? `<div class="dots" id="dots">${im.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}`;
}
function navHTML(p) {
  const n = p.nav; if (!n) return '';
  const rows = [['pin', 'אזור', p.area], ['flag', 'נקודת ציון', n.landmark !== p.area ? n.landmark : ''], ['door', 'כניסה', n.approach], ['eye', 'איך מזהים', n.look]].filter((r) => r[2]);
  return `<ol class="navl" aria-label="איך מגיעים">${rows.map(([i, k, v]) => `<li class="${i === 'eye' ? 'look' : ''}"><i>${ic(i)}</i><span><small>${k}</small><b>${v}</b></span></li>`).join('')}</ol>`;
}
function wireCarousel(p) {
  const car = $('#car'); if (!car) return;
  car.querySelectorAll('img').forEach((img) => {
    const miss = () => img.closest('.slide').classList.add('missing');
    if (img.complete && img.naturalWidth === 0) miss(); else img.addEventListener('error', miss, { once: true });
  });
  const dots = $('#dots');
  if (dots) car.addEventListener('scroll', () => {
    const i = Math.round(Math.abs(car.scrollLeft) / car.firstElementChild.getBoundingClientRect().width);
    dots.querySelectorAll('i').forEach((d, j) => d.classList.toggle('on', j === Math.min(i, imgsOf(p).length - 1)));
  }, { passive: true });
  car.addEventListener('click', (e) => { const f = e.target.closest('.slide'); if (f && !f.classList.contains('missing')) openLB(p, +f.dataset.i); });
}

/* ---------- Lightbox עם זום בצביטה ---------- */
const lb = $('#lb'), lbimg = $('#lbimg'), lbstage = $('#lbstage');
let lbItems = [], lbI = 0, lt = { s: 1, x: 0, y: 0 };
const lbApply = () => { lbimg.style.transform = `translate(${lt.x}px,${lt.y}px) scale(${lt.s})`; };
function lbReset() { lt = { s: 1, x: 0, y: 0 }; lbApply(); }
function lbShow(i) {
  const ok = lbItems.filter((m) => !m.missing); if (!ok.length) return;
  lbI = (i + ok.length) % ok.length; const m = ok[lbI];
  lbimg.src = m.src; lbimg.alt = m.caption; lbReset();
  $('#lbcap').innerHTML = `<span class="itag ${m.type}">${IMGTYPE[m.type]}</span>${m.caption}`;
  $('#lbPrev').hidden = $('#lbNext').hidden = ok.length < 2;
}
let lbBack = null;
function openLB(p, i) {
  const slides = [...document.querySelectorAll('#car .slide')];
  lbItems = imgsOf(p).map((m, j) => ({ ...m, missing: slides[j] && slides[j].classList.contains('missing') }));
  const okIdx = lbItems.slice(0, i).filter((m) => !m.missing).length;
  lbBack = document.activeElement; lb.hidden = false; lbShow(okIdx); $('#lbClose').focus();
}
function closeLB() { lb.hidden = true; lbimg.removeAttribute('src'); lbBack && lbBack.focus && lbBack.focus({ preventScroll: true }); }
$('#lbClose').onclick = closeLB;
$('#lbPrev').onclick = () => lbShow(lbI - 1);
$('#lbNext').onclick = () => lbShow(lbI + 1);
addEventListener('keydown', (e) => {
  if (lb.hidden) return;
  if (e.key === 'Escape') { e.stopImmediatePropagation(); closeLB(); }
  if (e.key === 'ArrowLeft') lbShow(lbI + 1); if (e.key === 'ArrowRight') lbShow(lbI - 1);
}, true);
{
  const pt = new Map(); let g = null, tap = 0;
  const pos = (e) => { const r = lbstage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  // מיקום התמונה בתוך הבמה (לפני טרנספורם)
  const base = () => { const r = lbstage.getBoundingClientRect(), w = lbimg.offsetWidth, h = lbimg.offsetHeight; return { ox: (r.width - w) / 2, oy: (r.height - h) / 2, w, h, W: r.width, H: r.height }; };
  const clampLB = () => {
    const b = base();
    if (lt.s <= 1) { lt = { s: 1, x: 0, y: 0 }; return; }
    const sw = b.w * lt.s, sh = b.h * lt.s;
    const lim = (v, size, view, off) => size <= view ? (view - size) / 2 - off : Math.min(-off, Math.max(view - size - off, v));
    lt.x = lim(lt.x, sw, b.W, b.ox); lt.y = lim(lt.y, sh, b.H, b.oy);
  };
  const zoomTo = (s, px, py) => {
    const b = base(), ns = Math.min(5, Math.max(1, s));
    const ix = (px - b.ox - lt.x) / lt.s, iy = (py - b.oy - lt.y) / lt.s;
    lt.x = px - b.ox - ix * ns; lt.y = py - b.oy - iy * ns; lt.s = ns; clampLB(); lbApply();
  };
  lbstage.addEventListener('pointerdown', (e) => {
    try { lbstage.setPointerCapture(e.pointerId); } catch (err) {}
    pt.set(e.pointerId, pos(e));
    if (pt.size === 1) { const p = pos(e); g = { m: 'pan', sx: p.x, sy: p.y, x: lt.x, y: lt.y, moved: 0 }; }
    if (pt.size === 2) { const [a, b] = [...pt.values()]; g = { m: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y), s: lt.s, moved: 99 }; }
  });
  lbstage.addEventListener('pointermove', (e) => {
    if (!pt.has(e.pointerId) || !g) return; pt.set(e.pointerId, pos(e));
    if (g.m === 'pan' && pt.size === 1) {
      const p = pos(e), dx = p.x - g.sx, dy = p.y - g.sy; g.moved = Math.max(g.moved, Math.hypot(dx, dy));
      if (lt.s > 1) { lt.x = g.x + dx; lt.y = g.y + dy; clampLB(); lbApply(); }
      else { lbimg.style.transform = `translateX(${dx}px)`; }
    } else if (g.m === 'pinch' && pt.size === 2) {
      const [a, b] = [...pt.values()];
      zoomTo(g.s * Math.hypot(a.x - b.x, a.y - b.y) / g.d, (a.x + b.x) / 2, (a.y + b.y) / 2);
    }
  });
  const up = (e) => {
    if (!pt.has(e.pointerId)) return; const p = pos(e); pt.delete(e.pointerId);
    if (!g) return;
    if (g.m === 'pinch') { if (!pt.size) g = null; else { const [q] = [...pt.values()]; g = { m: 'pan', sx: q.x, sy: q.y, x: lt.x, y: lt.y, moved: 99 }; } return; }
    if (pt.size) return;
    const dx = p.x - g.sx;
    if (lt.s <= 1 && g.moved > 50) { lbApply(); lbShow(lbI + (dx < 0 ? 1 : -1)); g = null; return; }
    if (lt.s <= 1) lbApply();
    if (g.moved < 8) { const now = performance.now(); if (now - tap < 300) { zoomTo(lt.s > 1 ? 1 : 2.5, p.x, p.y); tap = 0; } else tap = now; }
    g = null;
  };
  lbstage.addEventListener('pointerup', up); lbstage.addEventListener('pointercancel', up);
  lbstage.addEventListener('wheel', (e) => { e.preventDefault(); const p = pos(e); zoomTo(lt.s * Math.exp(-e.deltaY * 0.002), p.x, p.y); }, { passive: false });
}

/* ---------- Bottom sheet ---------- */
const shbody = $('#shbody');
const stars = (n) => `<span class="stars" aria-label="${n} מתוך 5">${[1, 2, 3, 4, 5].map((i) => `<svg class="ico ${i <= n ? 'on' : 'off'}"><use href="#i-star"/></svg>`).join('')}</span>`;
function sheetHTML(p) {
  const L = LAYER[p.layer], isDest = p.layer === 'buyer' || p.layer === 'atm';
  const head = `<div class="shhead"><div><span class="ltag" style="--c:${L.c}"><svg class="ico sm"><use href="#i-${iconOf(p)}"/></svg>${p.cat ? CAT[p.cat].n : L.n}</span>
      <h3 id="shTitle">${p.name}</h3><div class="foot">${p.area}</div></div>
      <button class="iconbtn x" id="shClose" aria-label="סגירה"><svg class="ico lg"><use href="#i-close"/></svg></button></div>`;
  if (isDest) {
    const rows = p.buys ? Object.entries(p.buys).filter(([k, v]) => v > 0).map(([k, v]) => `<tr><td>${ic(LOOT[k].i)} ${LOOT[k].n}</td><td class="r${v}">${RATE[v]}</td></tr>`).join('') : '';
    return head + carouselHTML(p) + navHTML(p) + `<div class="facts">
      <div class="fact"><div class="k">${ic('calendar')}זמין</div><div class="v">${chTxt(p)}</div></div>
      <div class="fact"><div class="k">${ic('cash')}תשלום</div><div class="v">${p.pay === 'instant' ? 'מיידי, במקום' : p.pay === 'dropbox' ? 'תיבת מסירה, למחרת' : 'הפקדה ל-BuckMe'}</div></div>
      <div class="fact wide"><div class="k">${ic('flag')}נפתח אחרי</div><div class="v">${p.unlock}</div></div></div>
      ${rows ? `<table class="buys"><thead><tr><th>מה קונה</th><th>מחיר</th></tr></thead><tbody>${rows}</tbody></table>` : ''}
      <div class="tipbox">${ic('sun')}<span>${p.tip}</span></div>
      <div class="src">מקורות: ${p.src.map((k) => `<a href="${S[k][1]}" target="_blank" rel="noopener">${S[k][0]}</a>`).join(' · ')}</div>`;
  }
  const q = p.vault ? VAULT : p.guide ? GUIDES[p.guide] : p, isDone = done.has(p.id);
  const needs = (p.needs || []).map((g) => `<span class="${missing.has(g) ? 'missing' : ''}">${ic(NEEDS[g].i)}${NEEDS[g].n}</span>`).join('') || 'אין';
  let n = 0;
  const sec = (t, a, icon) => { const s = n + 1; n += a.length; return `<div class="sec"><h4><i>${ic(icon)}</i>${t}</h4><ol start="${s}">${a.map((x) => `<li>${x}</li>`).join('')}</ol></div>`; };
  const rts = routesFor(p);
  return head + carouselHTML(p) + `<div class="shval"><span class="amt">${amtTxt(p)}</span></div>` + navHTML(p) + `
    <div class="facts">
      <div class="fact"><div class="k">${ic('bag')}סוג השלל</div><div class="v">${p.loot.map((l) => `<span>${ic(LOOT[l].i)}${LOOT[l].n}</span>`).join('')}</div></div>
      <div class="fact"><div class="k">${ic('alert')}סיכון משטרתי${p.heatEst ? ' (הערכה)' : ''}</div><div class="v">${stars(p.heat)}</div></div>
      <div class="fact"><div class="k">${ic('pack')}ציוד נדרש</div><div class="v">${needs}</div></div>
      <div class="fact"><div class="k">${ic('calendar')}זמין</div><div class="v">${chTxt(p)}</div></div>
    </div>
    <div class="tipbox">${ic('sun')}<span><b>טיפ:</b> ${p.tip}</span></div>
    <div class="bigacts">
      <button class="btn ${isDone ? 'done' : 'ok'}" id="shDone">${ic('check')}${isDone ? 'בוצע ✓ (ביטול)' : 'סמן כבוצע'}</button>
      <button class="btn alt" id="shNear"${rts.length ? '' : ' disabled'}>${ic('nav')}קונה / כספומט קרוב</button>
    </div>
    ${mine() ? `<button class="btn alt" id="shFix" style="margin-top:8px;width:100%;justify-content:center">${ic('pin')}תקן את מיקום הסיכה במפה שלי</button>` : ''}
    <div class="near" id="near">${rts.map((r, i) => `<div style="margin-top:${i ? 10 : 0}px"><div class="foot">${r.why}:</div>
      <div>הכי קרוב: <b>${r.near.name}</b>${r.kind !== 'cash' ? ` · מחיר ${RATE[r.score(r.near)]}` : ''} <button class="pill" data-to="${r.near.id}">${ic('nav')}הצג</button></div>
      ${r.best.id !== r.near.id ? `<div style="margin-top:6px">הכי משתלם: <b>${r.best.name}</b> · מחיר ${RATE[r.score(r.best)]} <button class="pill" data-to="${r.best.id}">${ic('nav')}הצג</button></div>` : ''}</div>`).join('')}
      <div class="foot" style="margin-top:8px">לפי הפרק שבחרתם. המרחק נמדד על המפה הסכמטית, ולכן הוא בקירוב.${rts.some((r) => r.kind === 'car') ? ' אפשר למכור רכבים גם בכל Pay n Spray.' : ''}</div></div>
    ${p.group ? `<table class="buys grp"><thead><tr><th>${p.layer === 'rob' ? 'המקומות בנקודה' : 'פריט'}</th><th>שווי</th><th>אבטחה</th></tr></thead><tbody>${p.group.map((g) => `<tr><td>${g[0]}</td><td class="num">${g[1]}</td><td>${g[2]}</td></tr>`).join('')}</tbody></table>` : ''}
    ${p.how ? `<p style="margin:14px 0 0">${p.how}</p>` : ''}
    ${p.warn ? `<div class="warn">${ic('alert')}<span>${p.warn}</span></div>` : ''}
    <details class="guide"><summary>${ic('book')}המדריך המלא, שלב אחרי שלב<svg class="ico chev"><use href="#i-chev"/></svg></summary>
      ${sec('לפני שיוצאים', q.prep, 'pack')}${sec('איך מגיעים', q.go, 'route')}${sec('בשטח, שלב אחרי שלב', q.dodo, 'target')}${sec('יציאה, מכירה ושמירה על הכסף', q.out, 'exit')}
    </details>
    <div class="src">מקורות: ${p.src.map((k) => `<a href="${S[k][1]}" target="_blank" rel="noopener">${S[k][0]}</a>`).join(' · ')}</div>`;
}
function renderSheet() {
  const p = byId(sel); if (!p) return;
  shbody.innerHTML = sheetHTML(p);
  wireCarousel(p);
  $('#shClose').onclick = closeSheet;
  const d = $('#shDone');
  if (d) d.onclick = () => { done.has(p.id) ? done.delete(p.id) : done.add(p.id); saveDone(); if (hideDone && done.has(p.id)) { closeSheet(); } else renderSheet(); drawPins(); drawList(); };
  const nb = $('#shNear');
  if (nb) nb.onclick = () => { const box2 = $('#near'); box2.classList.add('show'); const r = routesFor(p)[0]; if (r) showRoute(p, r.near); box2.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); };
  shbody.querySelectorAll('[data-to]').forEach((b) => { b.onclick = () => showRoute(p, byId(b.dataset.to)); });
  const fx = $('#shFix'); if (fx) fx.onclick = () => startFix(p);
}
let sheetH = 0.55;
function setSheetH(f) { sheetH = f; sheet.style.setProperty('--sh', (f * 100).toFixed(1) + 'dvh'); }
function select(id) {
  sel = id; trip = null; setSheetH(0.55); renderSheet();
  sheet.classList.add('open'); sheet.setAttribute('aria-hidden', 'false');
  shbody.scrollTop = 0; drawPins(); const sp = byId(id); focusOn([sp], VCRX.test(sp.area) ? 6 : 2.5);
}
function closeSheet() {
  sel = null; trip = null; sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true'); drawPins();
}
/* גרירת הכרטיסייה */
{
  const grab = $('#grab'); let d = null;
  grab.addEventListener('pointerdown', (e) => { try { grab.setPointerCapture(e.pointerId); } catch (err) {} d = { y: e.clientY, h: sheet.getBoundingClientRect().height }; sheet.classList.add('drag'); });
  grab.addEventListener('pointermove', (e) => { if (!d) return; const h = Math.max(80, d.h - (e.clientY - d.y)); sheet.style.setProperty('--sh', h + 'px'); });
  const up = (e) => {
    if (!d) return; sheet.classList.remove('drag');
    const h = d.h - (e.clientY - d.y), f = h / innerHeight, moved = Math.abs(e.clientY - d.y); d = null;
    if (moved < 6) { setSheetH(sheetH > 0.6 ? 0.55 : 0.9); return; }
    if (f < 0.3) closeSheet(); else setSheetH(f > 0.7 ? 0.9 : 0.55);
  };
  grab.addEventListener('pointerup', up); grab.addEventListener('pointercancel', up);
}
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#basePop').hidden) { toggleBase(false); return; } if (e.key === 'Escape' && sel && lb.hidden && !drawer.classList.contains('open')) closeSheet(); });


/* ---------- "המפה שלי": צילום מסך פרטי, נשמר רק במכשיר ---------- */
const idb = {
  db: null,
  open() { return this.db || (this.db = new Promise((res, rej) => { try { const r = indexedDB.open('vcs', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } })); },
  async get(k) { const d = await this.open(); return new Promise((res, rej) => { const q = d.transaction('files').objectStore('files').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); },
  async set(k, v) { const d = await this.open(); return new Promise((res, rej) => { const t = d.transaction('files', 'readwrite'); t.objectStore('files').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); }); },
  async del(k) { const d = await this.open(); return new Promise((res) => { const t = d.transaction('files', 'readwrite'); t.objectStore('files').delete(k); t.oncomplete = res; t.onerror = res; }); }
};
function setWorld(w, h) {
  WORLD.w = w; WORLD.h = h; MINW = mine() ? Math.max(w, h) / 45 : 30;
  fitW = fit(); drawBase(); pinsG = $('#pinsG'); routeG = $('#routeG'); lblG = $('#lblG');
  cam = home(); lastPinW = 0; apply(); drawBaseMenu();
}
function useBase(mode) {
  baseMode = mode; store.set('vcsBase', mode);
  if (mine()) setWorld(myMap.w, myMap.h); else setWorld(1000, 1000);
}
async function loadMineFromDB() {
  try {
    const blob = await idb.get('mymap'); if (!blob) return false;
    const bmp = await createImageBitmap(blob);
    myMap = { url: URL.createObjectURL(blob), w: bmp.width, h: bmp.height }; bmp.close && bmp.close();
    return true;
  } catch (e) { return false; }
}
/* הקטנה לצילומים ענקיים (חוסך זיכרון בטלפון) */
async function shrink(file) {
  const bmp = await createImageBitmap(file), max = 3200, k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob((b) => res(b || file), 'image/webp', 0.9));
}
/* נקודות כיול — שמות שמודפסים על מפת Leonida (מפת הפוסטר ומפת המשחק). מקור: נקודה שלנו (id) או תווית במפת הבסיס (lbl) */
/* נקודות כיול: שמות שמודפסים על מפת Leonida, ומיקומם על מפת הפוסטר (בפיקסלים של 1652×2262) */
const ANCH = [
  { n: 'Port Gellhorn', x: 500, y: 805 }, { n: 'Millport', x: 1089, y: 519 }, { n: 'Capri', x: 467, y: 1192 }, { n: 'Key Lento', x: 940, y: 1883 },
  { n: 'VCIA (שדה התעופה)', x: 960, y: 1290 }, { n: 'Ambrosia', x: 917, y: 808 }, { n: 'Belville', x: 1086, y: 897 }, { n: 'Hamlet', x: 925, y: 1550 },
  { n: 'Lake Leonida (מרכז האגם)', x: 1002, y: 710 }, { n: 'Grassrivers', x: 745, y: 1500 }, { n: 'Waning Sands', x: 1220, y: 730 },
  { n: 'Downtown', x: 1159, y: 1209 }, { n: 'Vice Beach', x: 1407, y: 1107 }
];
const anchorSrc = (a) => a;
/* התאמה: 2 נקודות → הזזה+סיבוב+קנה מידה; 3 ומעלה → אפינית בריבועים פחותים */
function solveCal(pairs) {
  if (pairs.length === 2) {
    const [[a, A], [b, B]] = pairs, dx = b.x - a.x, dy = b.y - a.y, DX = B.x - A.x, DY = B.y - A.y, d = dx * dx + dy * dy;
    const c = (DX * dx + DY * dy) / d, sn = (DY * dx - DX * dy) / d;
    return [c, -sn, A.x - c * a.x + sn * a.y, sn, c, A.y - sn * a.x - c * a.y];
  }
  const N = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], bx = [0, 0, 0], by = [0, 0, 0];
  for (const [a, A] of pairs) { const v = [a.x, a.y, 1]; for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) N[i][j] += v[i] * v[j]; bx[i] += v[i] * A.x; by[i] += v[i] * A.y; } }
  const sol = (M, r) => { const m = M.map((row, i) => [...row, r[i]]); for (let i = 0; i < 3; i++) { let piv = i; for (let k = i + 1; k < 3; k++) if (Math.abs(m[k][i]) > Math.abs(m[piv][i])) piv = k; [m[i], m[piv]] = [m[piv], m[i]]; for (let k = 0; k < 3; k++) if (k !== i) { const f = m[k][i] / m[i][i]; for (let j = i; j < 4; j++) m[k][j] -= f * m[i][j]; } } return m.map((row, i) => row[3] / row[i]); };
  const X = sol(N, bx), Y = sol(N, by); return [...X, ...Y];
}
let calPairs = [], calI = 0, calibrating = false;
/* בזמן כיול/תיקון: מסתירים את סרגל הפילטרים כדי שלא יבלע לחיצות על המפה */
const showCalBar = (on) => { $('#calBar').hidden = !on; $('#mapwrap').classList.toggle('picking', on); };
function startCal() {
  toggleBase(false); closeSheet(); baseMode = 'mine'; cal = cal || { m: [1, 0, 0, 0, 1, 0] };
  calibrating = true; setWorld(myMap.w, myMap.h); calPairs = []; calI = 0;
  pinsG.innerHTML = ''; showCalBar(true); calStep();
  tapHook = (u) => {
    const src = anchorSrc(ANCH[calI]); calPairs.push([{ x: src.x, y: src.y }, u]);
    pinsG.insertAdjacentHTML('beforeend', `<circle class="calpt" cx="${u.x}" cy="${u.y}" r="${cam.w / W * 7}" stroke-width="${cam.w / W * 2}"/>`);
    calI++; calStep();
  };
}
function calStep() {
  $('#calDone').disabled = calPairs.length < 2;
  if (calI >= ANCH.length) { $('#calMsg').innerHTML = `סימנתם <b>${calPairs.length}</b> נקודות. לחצו "סיום".`; return; }
  $('#calMsg').innerHTML = `כיול ${calI + 1}/${ANCH.length}: הגדילו ולחצו על השם <b>${ANCH[calI].n}</b> כפי שהוא מודפס על המפה. לא מופיע? "דלג". ${calPairs.length >= 3 ? `(סימנתם ${calPairs.length}. כל נקודה נוספת משפרת את הדיוק.)` : 'מומלץ לפחות 6 נקודות מפוזרות.'}`;
}
function endCal(save) {
  tapHook = null; calibrating = false; showCalBar(false);
  if (save && calPairs.length >= 2) {
    const m = solveCal(calPairs);
    const r = calPairs.map(([a, A]) => [a.x, a.y, A.x - (m[0] * a.x + m[1] * a.y + m[2]), A.y - (m[3] * a.x + m[4] * a.y + m[5])]);
    cal = { space: 'gp', m, r }; store.set('vcsCal', cal); toast('המפה שלך כוילה. אם סיכה זזה — פתחו אותה ולחצו "תקן את מיקום הסיכה".'); }
  else cal = store.get('vcsCal', null);
  useBase(cal ? 'mine' : 'fl');
}
$('#calSkip').onclick = () => { calI++; calStep(); };
$('#calDone').onclick = () => endCal(true);
$('#calCancel').onclick = () => endCal(false);
function startFix(p) {
  closeSheet(); showCalBar(true); $('#calDone').hidden = true; $('#calSkip').hidden = true;
  $('#calMsg').innerHTML = `לחצו במפה על המיקום הנכון של <b>${p.name}</b>.`;
  tapHook = (u) => {
    pinFix[p.id] = [u.x, u.y]; store.set('vcsPinFix', pinFix);
    tapHook = null; showCalBar(false); $('#calDone').hidden = false; $('#calSkip').hidden = false;
    lastPinW = 0; drawPins(); select(p.id);
  };
  $('#calCancel').onclick = () => { tapHook = null; showCalBar(false); $('#calDone').hidden = false; $('#calSkip').hidden = false; $('#calCancel').onclick = () => endCal(false); };
}
/* תפריט בחירת המפה */
function drawBaseMenu() {
  const has = !!myMap;
  document.querySelectorAll('[data-base]').forEach((b) => b.setAttribute('aria-checked', (b.dataset.base === 'mine') === mine()));
  document.querySelector('[data-base="mine"]').disabled = !(has && cal);
  $('#recal').hidden = $('#delMine').hidden = !has; $('#resetFix').hidden = !has || !Object.keys(pinFix).length;
  $('#loadMine').lastChild.textContent = has ? 'החלף צילום' : 'טען צילום מפה';
  $('#mineNote').textContent = has
    ? (cal ? 'הצילום שמור רק במכשיר הזה, ולא עולה לשום מקום.' : 'הצילום נטען. נשאר לכייל אותו.')
    : 'צלמו את המפה במשחק (Create ← צילום מסך), העבירו לטלפון והעלו כאן. הצילום נשמר רק במכשיר הזה.';
}
function toggleBase(o) { const pop = $('#basePop'), open = o === undefined ? pop.hidden : o; pop.hidden = !open; $('#baseBtn').setAttribute('aria-expanded', open); if (open) drawBaseMenu(); }
$('#baseBtn').onclick = () => toggleBase();
document.querySelectorAll('[data-base]').forEach((b) => { b.onclick = () => { if (b.disabled) return; useBase(b.dataset.base); toggleBase(false); }; });
$('#loadMine').onclick = () => $('#mineFile').click();
$('#mineFile').onchange = async (e) => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const blob = await shrink(f); await idb.set('mymap', blob);
    if (myMap) URL.revokeObjectURL(myMap.url);
    await loadMineFromDB(); cal = null; store.set('vcsCal', null);
    for (const k of Object.keys(pinFix)) delete pinFix[k]; store.set('vcsPinFix', pinFix);
    if (Math.abs(myMap.w / myMap.h - POSTER.w / POSTER.h) < 0.012) {
      cal = { poster: 1 }; store.set('vcsCal', cal); toggleBase(false); useBase('mine');
      toast('זוהתה מפת Leonida הרשמית — כל הסיכות כבר במקומן, בלי כיול.');
    } else startCal();
  } catch (err) { toast('לא הצלחתי לשמור את הצילום במכשיר (אולי הדפדפן במצב פרטי).'); }
};
$('#recal').onclick = () => { for (const k of Object.keys(pinFix)) delete pinFix[k]; store.set('vcsPinFix', pinFix); startCal(); };
$('#resetFix').onclick = () => { for (const k of Object.keys(pinFix)) delete pinFix[k]; store.set('vcsPinFix', pinFix); lastPinW = 0; drawPins(); drawBaseMenu(); };
$('#delMine').onclick = async () => {
  await idb.del('mymap').catch(() => {}); if (myMap) URL.revokeObjectURL(myMap.url);
  myMap = null; cal = null; store.set('vcsCal', null); for (const k of Object.keys(pinFix)) delete pinFix[k]; store.set('vcsPinFix', pinFix);
  useBase('fl'); toggleBase(false);
};
loadMineFromDB().then((ok) => { if (ok && baseMode === 'mine' && cal) setWorld(myMap.w, myMap.h); else if (baseMode === 'mine') { baseMode = 'fl'; } drawBaseMenu(); });

/* ---------- סרגל פילטרים ---------- */
function drawFilters() {
  $('#layerChips').innerHTML = Object.entries(LAYER).map(([k, L]) => `<button class="q lay" data-l="${k}" aria-pressed="${layersOn.has(k)}" style="--c:${L.c}"><span class="sw ${L.shape}"></span>${L.s}</button>`).join('');
  $('#gearChips').innerHTML = Object.entries(NEEDS).map(([k, g]) => `<button class="q gear" data-g="${k}" aria-pressed="${missing.has(k)}" title="הסתר מקומות שדורשים ${g.n}">${ic(g.i)}${g.n}</button>`).join('');
  $('#hideDone').setAttribute('aria-pressed', hideDone);
  $('#chLbl').textContent = maxCh === 9 ? 'כל הפרקים' : maxCh === 6 ? 'סיימתי' : 'פרק ' + maxCh;
  $('#chs').innerHTML = CHS.map(([v, t]) => `<button class="chip" data-ch="${v}" aria-pressed="${v === maxCh}">${t}</button>`).join('');
  $('#chnote').innerHTML = NOTE[maxCh];
}
const refresh = () => {
  if (sel && !vis(byId(sel))) closeSheet();
  if (trip && !vis(byId(trip.to))) trip = null;
  drawFilters(); drawPins(); drawList(); drawStats(); if (sel) renderSheet();
};
$('#qbar').addEventListener('click', (e) => {
  const l = e.target.closest('[data-l]'), g = e.target.closest('[data-g]'), c = e.target.closest('[data-ch]');
  if (l) { const k = l.dataset.l; layersOn.has(k) ? layersOn.delete(k) : layersOn.add(k); store.set('vcsLayers', [...layersOn]); refresh(); }
  else if (g) { const k = g.dataset.g; missing.has(k) ? missing.delete(k) : missing.add(k); store.set('vcsMissing', [...missing]); refresh(); }
  else if (c) { maxCh = +c.dataset.ch; store.set('gta6ch', maxCh); refresh(); toggleCh(false); }
  else if (e.target.closest('#hideDone')) { hideDone = !hideDone; store.set('vcsHideDone', hideDone); refresh(); }
  else if (e.target.closest('#chBtn')) toggleCh();
});
function toggleCh(o) {
  const pop = $('#chPop'), open = o === undefined ? pop.hidden : o;
  pop.hidden = !open; $('#chBtn').setAttribute('aria-expanded', open);
}

/* ---------- רשימה וסטטיסטיקה ---------- */
function drawList() {
  const pts = P.filter(vis).sort((a, b) => val(b) - val(a));
  $('#list').innerHTML = pts.length ? pts.map((p) => `<button class="row${done.has(p.id) ? ' done' : ''}" data-id="${p.id}" style="--c:${LAYER[p.layer].c}">
    <span class="ci">${ic(iconOf(p))}</span>
    <span><span class="n">${p.name}</span><small>${p.area} · ${chTxt(p)}</small></span>
    <span class="v">${done.has(p.id) ? ic('check', 'ico chk') : (p.each ? 'עד ' + fmt(p.max) : fmt(val(p)) + (p.plus || p.max > p.min ? '+' : ''))}</span></button>`).join('')
    : '<p class="foot">אין מקומות שמתאימים לסינון.</p>';
}
function drawStats() {
  const v = P.filter((q) => vis(q) && !q.each);
  const tot = v.reduce((s, q) => s + val(q), 0), left = v.filter((q) => !done.has(q.id)).reduce((s, q) => s + val(q), 0);
  $('#stats').innerHTML = `<div class="stat"><b>${fmt(tot)}+</b><span>במקומות שמוצגים</span></div>
    <div class="stat"><b>${v.filter((q) => done.has(q.id)).length}/${v.length}</b><span>סימנתם כבוצע</span></div>
    <div class="stat"><b>${fmt(left)}</b><span>עוד מחכה לכם</span></div>`;
}
$('#list').onclick = (e) => { const b = e.target.closest('.row'); if (b) { $('#mapwrap').scrollIntoView({ block: 'start' }); select(b.dataset.id); } };
$('#extra').innerHTML = EXTRA.map((r) => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td class="num">${r[3]}</td></tr>`).join('');
document.querySelector('.more').onclick = (e) => { e.preventDefault(); $('#listSec').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };

/* ---------- אודות + גרסאות ---------- */
const cnt = (c) => P.filter((p) => p.cat === c).length;
$('#aboutCounts').innerHTML = [
  `${P.filter((p) => p.layer === 'stash').length} מחבואים ושלל חופשי, כולל גליץ' שנבדק`,
  `${P.filter((p) => p.layer === 'ops' && p.cat === 'gang').length} מתחמי כנופיות`,
  `${P.filter((p) => p.layer === 'rob').reduce((n, p) => n + (p.group ? p.group.length : 1), 0)} בנקים קטנים, משרדי הלוואות, חנויות תכשיטים ובתי משכון (${P.filter((p) => p.layer === 'rob').length} נקודות על המפה)`,
  `${cnt('bank')} נקודות עם 8 כספות בנק גדולות, ורכב יוקרה אחד למכירה`,
  `${DEST.filter((d) => d.layer === 'buyer').length} קונים ונקודות מסירה, וכספומט מאומת אחד`,
  `${EXTRA.length} משימות ושיטות רווח בלי מיקום קבוע`
].map((t) => `<li>${t}</li>`).join('');
$('#aboutSrc').innerHTML = Object.values(S).map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('');
$('#tl').innerHTML = CHANGELOG.map((c, i) => `<li class="${i === 0 ? 'cur' : ''}"><div class="vh"><span class="ver">${c.v}</span><span class="foot">${c.d.split('-').reverse().join('.')}</span>${i === 0 ? '<span class="badge">נוכחית</span>' : ''}</div>
  <h3 style="margin-top:6px">${c.t}</h3><ul>${c.items.map((t) => `<li>${t}</li>`).join('')}</ul></li>`).join('');

/* ---------- תפריט צדדי + ניווט ---------- */
const drawer = $('#drawer'), scrim = $('#scrim'), menuBtn = $('#menuBtn');
const openMenu = (o) => {
  drawer.classList.toggle('open', o); scrim.classList.toggle('open', o);
  drawer.setAttribute('aria-hidden', !o); menuBtn.setAttribute('aria-expanded', o);
  if (o) $('#closeBtn').focus(); else menuBtn.focus({ preventScroll: true });
};
menuBtn.onclick = () => openMenu(true);
$('#closeBtn').onclick = () => openMenu(false);
scrim.onclick = () => openMenu(false);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('open')) openMenu(false); });

const PAGES = ['about', 'changelog'];
function route() {
  const h = location.hash.slice(1), v = PAGES.includes(h) ? h : 'main';
  $$('[data-view]').forEach((m) => { m.hidden = m.dataset.view !== v; });
  $$('.nav[data-go]').forEach((a) => a.toggleAttribute('aria-current', a.dataset.go === v && !a.dataset.to));
  $$('.nav[aria-current]').forEach((a) => a.setAttribute('aria-current', 'page'));
  document.title = v === 'about' ? 'אודות · Vice City Secrets' : v === 'changelog' ? 'גרסאות · Vice City Secrets' : 'Vice City Secrets';
  if (v !== 'main') scrollTo(0, 0);
}
drawer.addEventListener('click', (e) => {
  const a = e.target.closest('.nav[data-go]'); if (!a) return;
  if (a.dataset.go === 'main') {
    e.preventDefault();
    if (location.hash) history.pushState(null, '', location.pathname + location.search);
    route();
    const t = a.dataset.to ? document.getElementById(a.dataset.to) : null;
    t ? t.scrollIntoView() : scrollTo(0, 0);
  }
  openMenu(false);
});
addEventListener('hashchange', route);
route();

/* ---------- טבלאות במובייל ---------- */
$$('.stack td').forEach((c) => { let i = 0, p = c; while ((p = p.previousElementSibling)) i += p.colSpan; c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || ''; });

/* ---------- הודעות ---------- */
const t = $('#toast'), tm = $('#tmsg'), tok = $('#tok');
const toast = (msg, btn, fn) => { tm.textContent = msg; tok.textContent = btn || ''; tok.hidden = !btn; tok.onclick = () => { t.classList.remove('show'); fn && fn(); }; t.classList.add('show'); };
$('#tx').onclick = () => t.classList.remove('show');

/* מה חדש — פעם אחת אחרי כל עדכון */
const seen = store.get('vcsSeenVer', null);
if (seen && seen !== APP.version) toast(`עודכן לגרסה ${APP.version}: ${CHANGELOG[0].t}`, 'מה חדש', () => { location.hash = 'changelog'; });
store.set('vcsSeenVer', APP.version);

/* ---------- התקנה ---------- */
let deferred = null;
const ib = $('#install'), ni = $('#navInstall');
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const showInstall = (s) => { ib.classList.toggle('show', s); ni.hidden = !s; };
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; showInstall(true); });
const doInstall = async () => {
  openMenu(false);
  if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; showInstall(false); }
  else toast('באייפון: כפתור השיתוף ב-Safari ← "הוספה למסך הבית".');
};
ib.onclick = doInstall; ni.onclick = doInstall;
if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone) showInstall(true);
addEventListener('appinstalled', () => { showInstall(false); toast('Vice City Secrets הותקנה. היא עובדת גם בלי אינטרנט.'); });

/* ---------- לא מקוון + service worker ---------- */
const off = $('#off');
const net = () => off.classList.toggle('show', !navigator.onLine);
addEventListener('online', net); addEventListener('offline', net); net();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w && w.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller) toast('יש גרסה חדשה של Vice City Secrets.', 'רענון', () => location.reload());
        });
      });
    }).catch(() => {});
  });
}

drawFilters();
drawList();
drawStats();
}
