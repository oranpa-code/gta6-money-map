# מפת הכסף של GTA 6

אפליקציית ווב (PWA) בעברית: מפה אינטראקטיבית של כל מקום ב-GTA 6 ששווה 5,000$ ומעלה — מחבואים, מבצעי כנופיות, כספות בנק וגליץ' שכפול התיקים — עם מדריך שלב אחרי שלב לכל נקודה וסינון לפי הפרק שבו השחקן נמצא.

- ניתנת להתקנה על הטלפון (אנדרואיד ואייפון) ועל המחשב
- עובדת גם בלי אינטרנט אחרי הביקור הראשון
- שומרת בדפדפן את הפרק שנבחר ואת הנקודות שסומנו כ"לקחתי"
- בלי שלב build: קבצים סטטיים בתיקיית `public/`

## מבנה

```
public/
  index.html             האפליקציה כולה (HTML + CSS + JS)
  manifest.webmanifest   הגדרות ההתקנה
  sw.js                  Service worker לעבודה לא מקוונת
  icons/                 אייקונים
firebase.json            הגדרות Firebase Hosting
.firebaserc              מזהה פרויקט Firebase
.github/workflows/       פריסה אוטומטית מגיטהאב
```

## הקמה ראשונה (פעם אחת, כ-10 דקות)

### 1. פרויקט Firebase
1. היכנסו ל-https://console.firebase.google.com ← **Add project**. רשמו את ה-**Project ID**.
2. בתפריט: **Build ← Hosting ← Get started** (אפשר לדלג על שלבי ההתקנה שהוא מציג).
3. החליפו ב-`.firebaserc` את `YOUR-FIREBASE-PROJECT-ID` במזהה הפרויקט.

### 2. מפתח שירות לגיטהאב
1. ב-Firebase: ⚙️ **Project settings ← Service accounts ← Generate new private key**. יורד קובץ JSON.
2. בריפו בגיטהאב: **Settings ← Secrets and variables ← Actions**:
   - לשונית **Secrets** ← **New repository secret**: שם `FIREBASE_SERVICE_ACCOUNT`, ערך — כל התוכן של קובץ ה-JSON.
   - לשונית **Variables** ← **New repository variable**: שם `FIREBASE_PROJECT_ID`, ערך — מזהה הפרויקט.
3. מחקו את קובץ ה-JSON מהמחשב. **לעולם אל תעלו אותו לריפו.**

> אם הפריסה נכשלת על הרשאות: ב-Google Cloud Console ← IAM, ודאו שלחשבון השירות יש את התפקיד **Firebase Hosting Admin**.

### 3. פריסה
כל `push` ל-`main` מעלה את האתר אוטומטית ל-`https://<project-id>.web.app`.
כל Pull Request מקבל קישור תצוגה מקדימה זמני (7 ימים).

## פריסה ידנית (בלי גיטהאב)
```bash
npm install -g firebase-tools
firebase login
firebase deploy --only hosting
```

## הרצה מקומית
```bash
npx serve public
# או
firebase emulators:start --only hosting
```

## עדכון התוכן
- הנקודות נמצאות במערך `P` בתוך `public/index.html`. לכל נקודה: `prep` (הכנה), `go` (דרך), `dodo` (בשטח), `out` (יציאה ומכירה), `ch` (פרק), `x`/`y` (מיקום על המפה, 0–1000).
- **אחרי כל שינוי, העלו את `VERSION` ב-`public/sw.js`**, אחרת משתמשים קיימים ימשיכו לראות את הגרסה הישנה מהמטמון. כשהם יפתחו את האפליקציה תופיע להם הודעה "יש גרסה חדשה".

## הערות
- המפה סכמטית ומצוירת מחדש — היא לא המפה הרשמית של Rockstar, והמיקומים בקירוב.
- הסכומים נאספו ממדריכי שחקנים אחרי ההשקה (נובמבר 2026) ועשויים להשתנות בעדכונים. גליצ'ים עלולים להיחסם.
- פרויקט מעריצים, לא קשור ל-Rockstar Games או ל-Take-Two.
