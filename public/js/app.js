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

/* ---------- מצב ---------- */
let cat = new Set(Object.keys(CAT)), maxCh = store.get('gta6ch', 9), hide = false, sel = null;
const done = new Set(store.get('gta6done', []));
const saveDone = () => store.set('gta6done', [...done]);

const fmt = (n) => '$' + n.toLocaleString('en-US');
const val = (p) => p.min + (p.bonus || 0);
const amtTxt = (p) => p.each ? 'עד ' + fmt(p.max) + ' לתיק'
  : (p.min === p.max ? fmt(p.min) : fmt(p.min) + '–' + fmt(p.max).slice(1)) + (p.plus ? '+' : '') + (p.bonus ? ' + קלף ' + fmt(p.bonus) : '');
const chTxt = (p) => (p.ch === 1 ? 'זמין מפרק 1' : 'נפתח בפרק ' + p.ch) + (p.est ? ' (הערכה)' : '');
const vis = (p) => cat.has(p.cat) && (maxCh === 9 || p.ch <= maxCh) && !(hide && done.has(p.id));
const VIEWS = { all: ['כל המפה', '0 0 1000 1000'], vc: ['Vice City', '560 380 400 400'], pg: ['Port Gellhorn', '80 80 300 300'], south: ['הדרום', '330 640 420 300'] };

/* ---------- מפה ---------- */
const svg = $('#map');
const isl = [[640, 905, 34], [575, 925, 28], [510, 940, 30], [440, 950, 26], [370, 955, 22], [305, 958, 18]];
const LAND = 'M60 90 L520 70 L900 90 L905 300 L860 420 L835 560 L820 680 L760 790 L690 860 L610 880 L540 840 L470 800 L420 720 L380 600 L340 480 L300 380 L230 330 L120 330 L60 300 Z';
const base = `<defs>
  <pattern id="w" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M0 22q11-8 22 0t22 0" fill="none" stroke="var(--sea2)" stroke-width="2" opacity=".45"/></pattern>
  <radialGradient id="glowSea" cx=".85" cy=".1" r=".9"><stop offset="0" stop-color="#ff4fa3" stop-opacity=".25"/><stop offset="1" stop-color="#ff4fa3" stop-opacity="0"/></radialGradient>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<rect width="1000" height="1000" fill="var(--sea)"/><rect width="1000" height="1000" fill="url(#w)"/><rect width="1000" height="1000" fill="url(#glowSea)"/>
<path d="${LAND}" fill="var(--land2)" transform="translate(7 12)"/>
<path d="${LAND}" fill="var(--land)" stroke="#ff4fa355" stroke-width="3"/>
<path d="M420 560 Q520 500 640 560 Q700 640 660 740 Q560 800 470 760 Q410 680 420 560Z" fill="var(--swamp)"/>
<ellipse cx="520" cy="700" rx="40" ry="22" fill="var(--sea2)"/>
<path d="M660 430 L835 440 L825 690 L690 700 Q640 560 660 430Z" fill="var(--city)" opacity=".85"/>
<g stroke="#ff7ab8" stroke-width="1.5" opacity=".35">${[470, 520, 570, 620, 670].map((y) => `<path d="M665 ${y}H830"/>`).join('')}${[700, 750, 800].map((x) => `<path d="M${x} 440V695"/>`).join('')}</g>
<path d="M850 540 Q885 560 880 680 L862 690 Q870 600 845 545Z" fill="var(--land)" stroke="#3ee0d055" stroke-width="2"/>
${isl.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.45}" fill="var(--land)"/>`).join('')}
<path d="M640 905 Q520 960 305 958" fill="none" stroke="#ffa24a" stroke-width="2" stroke-dasharray="6 8" opacity=".6"/>
<path d="M120 130 L320 120 L330 300 L130 310Z" fill="var(--city)" opacity=".6"/>
${[['Port Gellhorn', 225, 108], ['Ambrosia', 570, 215], ['Mariana County', 395, 265], ['Grassrivers', 470, 625], ['Vice City', 745, 425], ['Hamlet', 580, 780], ['Leonida Keys', 440, 993]].map(([t, x, y]) => `<text class="rlabel" x="${x}" y="${y}" text-anchor="middle">${t}</text>`).join('')}`;

const rad = (p) => Math.max(17, Math.min(38, 6 * Math.log10(val(p)) - 5));
const lbl = (p) => p.each ? '∞' : Math.round((val(p) >= 100000 ? p.min : val(p)) / 1000) + 'K';
function drawMap() {
  const pts = P.filter(vis).sort((a, b) => val(b) - val(a));
  svg.innerHTML = base + pts.map((p) => {
    const R = rad(p), c = CAT[p.cat].c;
    return `<g class="mk${sel === p.id ? ' sel' : ''}${done.has(p.id) ? ' done' : ''}" data-id="${p.id}" tabindex="0" role="button" aria-label="${p.name}, ${amtTxt(p)}">
      ${sel === p.id ? `<circle class="pulse" cx="${p.x}" cy="${p.y}" r="${R}" fill="${c}"/>` : ''}
      <circle cx="${p.x}" cy="${p.y}" r="${R}" fill="${c}" filter="url(#glow)" opacity=".9"/>
      <circle class="b" cx="${p.x}" cy="${p.y}" r="${R}" fill="${c}"/>
      <text x="${p.x}" y="${p.y + 5}" text-anchor="middle"${p.each ? ' style="font-size:26px" dy="2"' : ''}>${lbl(p)}</text></g>`;
  }).join('');
}

/* ---------- רשימה ---------- */
function drawList() {
  const pts = P.filter(vis).sort((a, b) => val(b) - val(a));
  $('#list').innerHTML = pts.length ? pts.map((p) => `<button class="row${done.has(p.id) ? ' done' : ''}" data-id="${p.id}" style="--c:${CAT[p.cat].c}">
    <span class="ci">${ic(CAT[p.cat].i)}</span>
    <span><span class="n">${p.name}</span><small>${p.area} · ${chTxt(p)}</small></span>
    <span class="v">${done.has(p.id) ? ic('check', 'ico chk') : (p.each ? 'עד ' + fmt(p.max) : fmt(val(p)) + (p.plus || p.max > p.min ? '+' : ''))}</span></button>`).join('')
    : '<p class="foot">אין נקודות שמתאימות לסינון.</p>';
}

/* ---------- סטטיסטיקה ---------- */
function drawStats() {
  const v = P.filter((q) => vis(q) && !q.each);
  const tot = v.reduce((s, q) => s + val(q), 0);
  const left = v.filter((q) => !done.has(q.id)).reduce((s, q) => s + val(q), 0);
  $('#stats').innerHTML = `<div class="stat"><b>${fmt(tot)}+</b><span>מחכים לכם בנקודות שמוצגות</span></div>
    <div class="stat"><b>${v.filter((q) => done.has(q.id)).length}/${v.length}</b><span>סימנתם שלקחתם</span></div>
    <div class="stat"><b>${fmt(left)}</b><span>עוד מחכה לכם</span></div>`;
}

/* ---------- כרטיס פרטים ---------- */
function drawPanel() {
  const el = $('#panel'), p = P.find((q) => q.id === sel);
  if (!p) {
    el.innerHTML = `<div style="display:flex;gap:10px;align-items:center;color:var(--teal)">${ic('target', 'ico lg')}<b>בחרו נקודה</b></div>
      <p class="empty">לחצו על נקודה במפה או ברשימה, ותקבלו מדריך מלא: מה להכין, איך מגיעים, מה עושים בשטח ואיך יוצאים ומוכרים.</p>
      <p class="empty" style="margin-bottom:0">לא יודעים מאיפה להתחיל? בפרק 1 כדאי ללכת קודם למחסן הדובונים ולמוצב הסרטנים.</p>`;
    return;
  }
  const q = p.vault ? VAULT : p, C = CAT[p.cat];
  let n = 0;
  const sec = (t, a, icon) => { const s = n + 1; n += a.length; return `<div class="sec"><h4><i>${ic(icon)}</i>${t}</h4><ol start="${s}">${a.map((x) => `<li>${x}</li>`).join('')}</ol></div>`; };
  el.innerHTML = `<span class="tag ctag" style="background:${C.c}">${ic(C.i)}${C.n}</span>
    <h3>${p.name}</h3><div class="foot">${p.area}</div>
    <div style="margin-top:12px"><span class="amt">${amtTxt(p)}</span></div>
    <div class="meta"><span class="tag">${ic('calendar')}${chTxt(p)}</span><span class="tag">${ic('alert')}סיכון: ${p.risk}</span></div>
    <p style="margin:0">${p.how}</p>
    ${sec('לפני שיוצאים', q.prep, 'pack')}${sec('איך מגיעים', q.go, 'route')}${sec('בשטח, שלב אחרי שלב', q.dodo, 'target')}${sec('יציאה, מכירה ושמירה על הכסף', q.out, 'exit')}
    ${p.warn ? `<div class="warn">${ic('alert')}<span>${p.warn}</span></div>` : ''}
    <div class="acts"><button class="btn ${done.has(p.id) ? 'alt' : 'ok'}" id="tog">${ic('check')}${done.has(p.id) ? 'בטל סימון' : 'סמן שלקחתי'}</button><button class="btn alt" id="cls">${ic('close')}סגור</button></div>
    <div class="src">מקורות: ${p.src.map((k) => `<a href="${S[k][1]}" target="_blank" rel="noopener">${S[k][0]}</a>`).join(' · ')}</div>`;
  $('#tog').onclick = () => { done.has(p.id) ? done.delete(p.id) : done.add(p.id); saveDone(); render(); };
  $('#cls').onclick = () => { sel = null; render(); };
}

function render() { drawMap(); drawList(); drawPanel(); drawStats(); }
function pick(id) {
  sel = id; render();
  if (innerWidth <= 860) $('#panel').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

/* ---------- סינון ---------- */
$('#cats').innerHTML = Object.entries(CAT).map(([k, v]) => `<button class="chip cat" data-c="${k}" aria-pressed="true" style="--c:${v.c}">${ic(v.i)}${v.n}</button>`).join('');
$('#cats').onclick = (e) => {
  const b = e.target.closest('[data-c]'); if (!b) return;
  const k = b.dataset.c; cat.has(k) ? cat.delete(k) : cat.add(k); b.setAttribute('aria-pressed', cat.has(k));
  if (sel && !cat.has(P.find((q) => q.id === sel).cat)) sel = null; render();
};
const chs = $('#chs');
const drawCh = () => {
  chs.innerHTML = CHS.map(([v, t]) => `<button class="chip" data-ch="${v}" aria-pressed="${v === maxCh}">${t}</button>`).join('');
  $('#chnote').innerHTML = NOTE[maxCh];
};
chs.onclick = (e) => {
  const b = e.target.closest('[data-ch]'); if (!b) return;
  maxCh = +b.dataset.ch; store.set('gta6ch', maxCh);
  if (sel && !vis(P.find((q) => q.id === sel))) sel = null; drawCh(); render();
};
$('#hideDone').onclick = (e) => { hide = !hide; e.currentTarget.setAttribute('aria-pressed', hide); render(); };
const zoom = $('#zoom');
zoom.innerHTML = Object.entries(VIEWS).map(([k, v]) => `<button data-v="${k}" aria-pressed="${k === 'all'}">${v[0]}</button>`).join('');
zoom.onclick = (e) => {
  const b = e.target.closest('[data-v]'); if (!b) return;
  svg.setAttribute('viewBox', VIEWS[b.dataset.v][1]);
  zoom.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
};
svg.addEventListener('click', (e) => { const g = e.target.closest('.mk'); if (g) pick(g.dataset.id); });
svg.addEventListener('keydown', (e) => { const g = e.target.closest('.mk'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(g.dataset.id); } });
$('#list').onclick = (e) => { const b = e.target.closest('.row'); if (b) { pick(b.dataset.id); if (innerWidth > 860) $('.stage').scrollIntoView({ block: 'start' }); } };
$('#extra').innerHTML = EXTRA.map((r) => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td class="num">${r[3]}</td></tr>`).join('');

/* ---------- אודות + גרסאות ---------- */
const cnt = (c) => P.filter((p) => p.cat === c).length;
$('#aboutCounts').innerHTML = [
  `${cnt('stash')} מחבואים וכספות`, `${cnt('gang')} מבצעי כנופיות`, `${cnt('bank')} נקודות בנק עם 8 כספות`,
  cnt('car') === 1 ? 'רכב יוקרה אחד למכירה' : `${cnt('car')} רכבי יוקרה למכירה`, cnt('glitch') === 1 ? 'גליץ\' כסף אחד שנבדק' : `${cnt('glitch')} גליצ'ים שנבדקו`, `${EXTRA.length} שיטות רווח בלי מיקום קבוע`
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

drawCh();
render();
}
