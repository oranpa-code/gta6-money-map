# Vice City Secrets

אפליקציית ווב (PWA) בעברית: מפה אינטראקטיבית של כל מקום ב-GTA 6 ששווה 5,000$ ומעלה — מחבואים, מבצעי כנופיות, כספות בנק וגליץ' שכפול התיקים — עם מדריך שלב אחרי שלב לכל נקודה וסינון לפי הפרק שבו השחקן נמצא.

- ניתנת להתקנה על הטלפון (אנדרואיד ואייפון) ועל המחשב
- עובדת גם בלי אינטרנט אחרי הביקור הראשון
- שומרת בדפדפן את הפרק שנבחר ואת הנקודות שסומנו כ"לקחתי"
- בלי שלב build: קבצים סטטיים בתיקיית `public/`

**כתובת:** https://oranpa-code.github.io/gta6-money-map/

## מבנה

```
public/                  כל האתר (מתפרסם כמו שהוא)
  index.html             מבנה, אייקונים ושלושה מסכים: מפה, אודות, גרסאות
  css/app.css            עיצוב
  js/version.js          מספר גרסה + היסטוריית גרסאות (מקור יחיד)
  js/data.js             כל הנקודות והתוכן
  js/app.js              לוגיקה
  sw.js                  Service worker לעבודה לא מקוונת
  manifest.webmanifest   הגדרות ההתקנה
  icons/                 אייקונים (מרונדרים מ-design/icon.svg)
CHANGELOG.md             היסטוריית גרסאות
CLAUDE.md                כללי עבודה ועדכון גרסאות
.github/workflows/pages.yml   פריסה אוטומטית ל-GitHub Pages
```

## הקמה (פעם אחת)
בריפו: **Settings ← Pages ← Build and deployment ← Source: GitHub Actions**.

מאותו רגע כל `push` ל-`main` מעדכן את האתר תוך כדקה (לשונית **Actions** מראה את ההתקדמות).

## אירוח פרטי (רק עם חשבון Google שלך)
GitHub Pages בחשבון חינמי עובד רק עם ריפו ציבורי, ולכן לאירוח פרטי עוברים ל-Cloudflare Pages + Cloudflare Access (חינם עד 50 משתמשים):
1. **ריפו פרטי:** GitHub ← Settings ← General ← Danger Zone ← Change visibility ← Private.
2. **Cloudflare Pages:** dash.cloudflare.com ← Workers & Pages ← Create ← Pages ← Connect to Git ← בוחרים את הריפו (מאשרים ל-Cloudflare גישה אליו). Framework: None, Build command: ריק, Build output directory: `public`. מקבלים כתובת `<שם>.pages.dev`.
3. **Cloudflare Access:** Zero Trust ← Settings ← Authentication ← Login methods ← Add ← Google (או One-time PIN לג'ימייל, בלי הגדרות נוספות).
4. Zero Trust ← Access ← Applications ← Add ← Self-hosted ← Domain: `<שם>.pages.dev`. Policy: Allow ← Include ← Emails ← כתובת הג'ימייל שלך. Session duration: חודש (כדי שהאפליקציה בטלפון לא תבקש התחברות כל יום).
5. כשהכל עובד: בגיטהאב Settings ← Pages ← Source: None, ולמחוק את `.github/workflows/pages.yml`.

## הרצה מקומית
```bash
npx serve public
```

> כל הנתיבים באפליקציה יחסיים, כך שהיא עובדת גם בתת-תיקייה (`/gta6-money-map/`) וגם בשורש של דומיין.

## עדכון התוכן
- מיקום על המפה נגזר מ-`ll` (קואורדינטות המקום האמיתי). אחרי שינוי: `npm i && node tools/build-map.mjs`.
- מקומות הכסף נמצאים במערך `P`, והקונים והכספומטים ב-`DEST`, שניהם ב-`public/js/data.js`. רשימת השדות המלאה נמצאת ב-`CLAUDE.md`.
- **בכל עדכון:** מעלים גרסה ומוסיפים רשומה ב-`public/js/version.js` וב-`CHANGELOG.md` (פירוט ב-`CLAUDE.md`). העלאת הגרסה מרעננת את המטמון אצל כל המשתמשים ומציגה להם "מה חדש".

## צילומי "מבט בשטח"
כל נקודה מחכה לצילום מסך מהמשחק בשם `public/images/spots/<id>-location.webp`.
כדי לראות באפליקציה איזה קובץ חסר: פותחים אותה עם `?dev=1` בסוף הכתובת. בכל מקום שמור יופיע שם הקובץ המדויק.
1. בפלייסטיישן: כפתור Create ← צילום מסך. מעבירים לטלפון דרך אפליקציית PlayStation.
2. שולחים את הצילומים ל-Claude עם שם הנקודה. הוא ממיר ל-webp, מקטין, נותן שם נכון ומעלה.

## הערות
- המפה סכמטית ומצוירת מחדש — היא לא המפה הרשמית של Rockstar, והמיקומים בקירוב.
- הסכומים נאספו ממדריכי שחקנים אחרי ההשקה (נובמבר 2026) ועשויים להשתנות בעדכונים. גליצ'ים עלולים להיחסם.
- פרויקט מעריצים, לא קשור ל-Rockstar Games או ל-Take-Two.
