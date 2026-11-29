#!/usr/bin/env node
/* בונה את מפת הבסיס: פלורידה אמיתית (US Census, נחלת הכלל) בעיוות בסגנון Leonida.
   1. הפנהנדל נדחס מזרחה (כמו במשחק, ש"מקרב" את Port Gellhorn לחצי האי).
   2. אפקט זכוכית מגדלת סביב מיאמי, כדי ש-Vice City לא תהיה נקודה זעירה.
   פלט: public/js/basemap.js, ועדכון x/y של כל נקודה ב-data.js לפי ה-ll שלה.
   שימוש: npm i && node tools/build-map.mjs */
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const topo = require('topojson-client');
const states = require('us-atlas/states-10m.json');
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

/* ---------- הקרנה ---------- */
const MIA = [25.775, -80.19];                     // מרכז Vice City
const KX = Math.cos(27.5 * Math.PI / 180) * 111.32, KY = 110.57;
const PAN_LNG = -83.6, PAN_K = 0.42;              // דחיסת הפנהנדל
const FE_D = 460, FE_K = 7;                      // עדשה: רדיוס (ק"מ) ועוצמה
function proj([lng, lat]) {
  if (lng < PAN_LNG) lng = PAN_LNG + (lng - PAN_LNG) * PAN_K;
  let x = (lng - MIA[1]) * KX, y = -(lat - MIA[0]) * KY;
  const d = Math.hypot(x, y);
  if (d > 0 && d < FE_D) { const nd = FE_D * (FE_K + 1) * d / (FE_K * d + FE_D); x *= nd / d; y *= nd / d; }
  return [x, y];
}

/* ---------- גאומטריה ---------- */
const feats = topo.feature(states, states.objects.states).features;
const FL = feats.find((f) => f.id === '12'), NB = feats.filter((f) => ['13', '01'].includes(f.id));
const polys = (f) => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
const ellipse = (lat, lng, rlat, rlng, n = 48) => [Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 2 * Math.PI; return [lng + rlng * Math.cos(a), lat + rlat * Math.sin(a)]; })];
// תוספות מצוירות ידנית (קירוב): Miami Beach, אגם אוקיצ'ובי, ה-Everglades ואזורי העיר
const EXTRA = {
  beach: [[[-80.142, 25.765], [-80.128, 25.765], [-80.118, 25.82], [-80.118, 25.9], [-80.128, 25.9], [-80.136, 25.82], [-80.142, 25.765]]],
  lake: [[[-80.95, 27.2], [-80.78, 27.21], [-80.66, 27.08], [-80.62, 26.93], [-80.68, 26.78], [-80.8, 26.7], [-80.95, 26.72], [-81.08, 26.82], [-81.1, 26.98], [-81.05, 27.12], [-80.95, 27.2]]],
  glades: [[[-81.7, 25.15], [-80.9, 25.05], [-80.55, 25.25], [-80.48, 25.5], [-80.52, 25.75], [-80.48, 26.05], [-80.55, 26.35], [-80.75, 26.62], [-81.0, 26.6], [-81.25, 26.4], [-81.45, 26.25], [-81.7, 25.95], [-81.85, 25.6], [-81.7, 25.15]]],
  city: [[[-80.36, 25.66], [-80.25, 25.64], [-80.15, 25.68], [-80.12, 25.76], [-80.12, 25.92], [-80.2, 25.95], [-80.36, 25.92], [-80.4, 25.8], [-80.36, 25.66]]],
  pgcity: ellipse(30.16, -85.66, 0.12, 0.16)
};

/* ---------- התאמה ל-0..1000 ---------- */
const all = [...polys(FL), ...NB.flatMap(polys)].flat(2);
const flPts = polys(FL).flat(2).map(proj);
let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
for (const [x, y] of flPts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
const M = 40, S = (1000 - 2 * M) / Math.max(x1 - x0, y1 - y0);
const ox = M + ((1000 - 2 * M) - (x1 - x0) * S) / 2 - x0 * S, oy = M + ((1000 - 2 * M) - (y1 - y0) * S) / 2 - y0 * S;
const P = (lng, lat) => { const [x, y] = proj([lng, lat]); return [+(x * S + ox).toFixed(1), +(y * S + oy).toFixed(1)]; };
const pathOf = (pp) => pp.map((ring) => ring.map(([lng, lat], i) => (i ? 'L' : 'M') + P(lng, lat).join(' ')).join('') + 'Z').join('');
void all;

const LBL = [ // [טקסט, lat, lng, רמה: 1=אזור, 2=שכונה (מופיעה בזום)]
  ['Vice City', 25.86, -80.3, 1], ['Leonida Keys', 24.62, -81.2, 1], ['Grassrivers', 25.75, -80.95, 1], ['Port Gellhorn', 29.95, -85.95, 1],
  ['Ambrosia', 26.85, -81.25, 1], ['Mount Kalaga', 30.62, -84.2, 1], ['Lake Leonida', 26.95, -80.83, 1], ['Hamlet', 25.5, -80.53, 2], ['Key Lento', 25.15, -80.5, 2],
  ['Ocean Beach', 25.79, -80.13, 3], ['Downtown', 25.772, -80.193, 3], ['Little Cuba', 25.765, -80.225, 3], ['Stockyard', 25.804, -80.2, 3],
  ['VC Port', 25.776, -80.168, 3], ['VCIA', 25.797, -80.285, 3], ['Washington Beach', 25.832, -80.122, 3], ['Waxman Island', 25.787, -80.175, 3]
].map(([t, la, lo, lv]) => { const [x, y] = P(lo, la); return { t, x, y, lv }; });

const out = { attribution: 'מפת בסיס: US Census Bureau (נחלת הכלל) דרך us-atlas, בעיוות בסגנון Leonida. שכונות ושטחים מסומנים בקירוב.',
  land: pathOf(polys(FL).flat()), neighbors: NB.map((f) => pathOf(polys(f).flat())).join(''),
  beach: pathOf(EXTRA.beach), lake: pathOf(EXTRA.lake), glades: pathOf(EXTRA.glades), city: pathOf(EXTRA.city), pgcity: pathOf(EXTRA.pgcity), labels: LBL };
fs.writeFileSync(path.join(ROOT, 'public/js/basemap.js'), '/* נוצר אוטומטית ע"י tools/build-map.mjs — לא לערוך ידנית */\nvar BASEMAP = ' + JSON.stringify(out) + ';\n');

/* ---------- עדכון x/y בנקודות ---------- */
const dataPath = path.join(ROOT, 'public/js/data.js');
let data = fs.readFileSync(dataPath, 'utf8'), n = 0;
data = data.replace(/(\{\s*"?id"?\s*:\s*['"]([^'"]+)['"]\s*,\s*"?ll"?\s*:\s*\[\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\]\s*,)([\s\S]*?)(?=\n\{\s*"?id|\n\];)/g, (m, head, id, la, lo, body) => {
  const [x, y] = P(+lo, +la); n++;
  body = body.replace(/(["']?x["']?\s*:\s*)[-\d.]+(\s*,\s*["']?y["']?\s*:\s*)[-\d.]+/, `$1${x}$2${y}`);
  return head + body;
});
fs.writeFileSync(dataPath, data);
console.log(`basemap.js נכתב; עודכנו ${n} נקודות`);
