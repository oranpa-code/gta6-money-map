# Vice City Secrets — הוראות עבודה

אפליקציית PWA סטטית בעברית (RTL), מתפרסמת אוטומטית ל-GitHub Pages מכל push ל-`main`.
כתובת: https://oranpa-code.github.io/gta6-money-map/

## חובה בכל עדכון שמגיע למשתמשים
1. **להעלות גרסה** ב-`public/js/version.js` (`APP.version`, `APP.date`):
   - גדול (X.0.0) — שינוי מהותי במבנה או בעיצוב
   - בינוני (x.Y.0) — יכולת או תוכן חדשים (נקודות, מסכים, פילטרים)
   - קטן (x.y.Z) — תיקון באג, ניסוח, נתון
2. **להוסיף רשומה בראש `CHANGELOG`** באותו קובץ: `v`, `d` (YYYY-MM-DD), `t` (כותרת קצרה בעברית), `items` (מה השתנה, בעברית, בשפה של משתמש).
3. **להוסיף את אותה רשומה ל-`CHANGELOG.md`** בשורש הריפו.
4. הודעת הקומיט מתחילה במספר הגרסה, למשל `v2.1.0: ...`.

ה-service worker קורא את הגרסה מ-`version.js`, כך שהעלאת גרסה מרעננת את המטמון אצל כל המשתמשים ומציגה להם "מה חדש". אין צורך לגעת ב-`sw.js`, אלא אם נוסף קובץ חדש — אז מוסיפים אותו לרשימת `CORE`.

## מבנה
- `public/index.html` — מבנה, סט אייקוני SVG (`<symbol id="i-...">`), שלושה מסכים: `main`, `about`, `changelog` (ניתוב לפי `#hash`)
- `public/css/app.css` — עיצוב (צבעים במשתנים ב-`:root`)
- `public/js/data.js` — כל התוכן: `CAT`, `S` (מקורות), `P` (מקומות כסף), `DEST` (קונים וכספומטים), `VAULT`, `EXTRA`, `CHS`, `NOTE`, `LAYER`, `LOOT`, `NEEDS`, `RATE`
- `public/js/app.js` — לוגיקה
- `design/icon.svg` — מקור האייקון; PNG-ים ב-`public/icons/` מרונדרים ממנו
- `public/images/spots/` — תמונות הנקודות: `<id>-map.webp` (נוצרות אוטומטית) ו-`<id>-location.webp` (צילומי מסך של המשתמש מהמשחק)
- `public/js/basemap.js` — מפת הבסיס (נוצר אוטומטית, לא לערוך ידנית)
- `tools/build-map.mjs` — בונה את `basemap.js` מנתוני US Census (us-atlas) ומעדכן `x`/`y` של כל נקודה לפי `ll` (`npm i && node tools/build-map.mjs`)
- `tools/render-map-images.py` — מייצר מחדש את תמונות המפה (`CHROME=/usr/bin/google-chrome python3 tools/render-map-images.py [id...]`)

## כללים
- כל הנתיבים יחסיים (האתר יושב בתת-תיקייה).
- טקסט למשתמש — בעברית. שמות מקומות/משימות מהמשחק — באנגלית כמו במשחק.
- כל נקודה חדשה ב-`P` צריכה: `layer` (ops / stash / rob), `cat`, `ch` (+`chEnd` אם נעלמת), `ll:[lat,lng]` של המקום האמיתי שהיא מבוססת עליו (ממנו נגזרים `x`/`y` — לא לערוך אותם ידנית; להריץ `tools/build-map.mjs`), `min`/`max`, `loot` (מתוך `LOOT`), `heat` 0–5 (+`heatEst:1` אם זו הערכה), `needs` (מתוך `NEEDS`, רק אם יש מקור), `tip` (שורה אחת), `prep`, `go`, `dodo`, `out`, `src` עם מקור אמיתי.
- כל יעד חדש ב-`DEST` צריך: `layer` (buyer/atm), `ch`, `chEnd` אם רלוונטי, `buys` (3 גבוה / 2 נמוך / 1 נמוך מאוד), `pay` (instant/dropbox), `unlock`, `tip`, `src`. לא מוסיפים כספומטים בלי מקור שמאמת את המיקום.
- נקודות שוד חנויות ובנקים (`layer:'rob'`, `cat`: sbank / loan / jewel / pawnrob) משתמשות ב-`guide:'<cat>'` במקום `prep/go/dodo/out` — המדריכים המשותפים ב-`GUIDES`. כמה מקומות באותה שכונה בלי מיקום מדויק → נקודה אחת עם `group:[[שם, שווי, אבטחה], ...]`.
- כלל הכללה: רק מקום שכרטיס המפה במשחק או שני מקורות מעמידים על 5,000$ ומעלה. כשהמקורות חלוקים — מציגים את הטווח השמרני ומוסיפים `warn` עם הטווח האחר. מיקום ידוע רק ברמת אזור → `est:1`.
- המפה ניתנת לגרירה וזום (`cam` ב-`app.js`); הסיכות מצוירות מחדש לפי הזום כדי לשמור על גודל קבוע במסך.
- לכל נקודה (ב-`P` וב-`DEST`) גם: `nav` (`landmark`, `approach`, `look` — רק עובדות ממקור; שדה בלי מקור משמיטים) ו-`images` (`{src, type:'map'|'location', caption}`).
- נקודה חדשה או מיקום שזז → `node tools/build-map.mjs`, ואז `tools/render-map-images.py <id>`, ומקמטים את ה-webp.
- "המפה שלי": צילום המשתמש נשמר רק ב-IndexedDB במכשיר (`vcs/files/mymap`), הכיול ב-`vcsCal` ותיקוני הסיכות ב-`vcsPinFix` (localStorage). לא מעלים את הצילום לריפו.
- תמונות "מבט בשטח": רק צילומי מסך שהמשתמש צילם בעצמו. לא מורידים צילומים מאתרי מדריכים או מ-Rockstar. המרה: webp, רוחב 1280, איכות ~78, שם `<id>-location.webp`.
- ה-service worker טוען את `data.js` ושומר במטמון כל תמונה שמוגדרת ב-`images` — אין צורך לעדכן אותו כשמוסיפים תמונה.
- מצב מפתח (מציג שם קובץ חסר): localhost או `?dev=1` (כיבוי: `?dev=0`).
- לא להשתמש בלוגו, בפונט או בגרפיקה הרשמיים של המשחק בקוד הציבורי. (אם הריפו והאתר יהפכו לפרטיים מאחורי Cloudflare Access — אפשר לשקול להכניס צילום מסך שהמשתמש צילם בעצמו.)
- `<link rel="manifest">` חייב `crossorigin="use-credentials"`, כדי שההתקנה תעבוד גם מאחורי Cloudflare Access.
