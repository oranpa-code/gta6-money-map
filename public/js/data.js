/* Vice City Secrets — כל התוכן של המפה. עריכת נקודות: מערך P. */
'use strict';
const CAT={stash:{n:'מחבוא / כספת',c:'var(--stash)',i:'bag'},gang:{n:'מבצע כנופיה',c:'var(--gang)',i:'target'},bank:{n:'כספת בנק',c:'var(--bank)',i:'bank'},car:{n:'רכב למכירה',c:'var(--car)',i:'car'},glitch:{n:'גליץ\' כסף',c:'var(--glitch)',i:'infinity'}};
const S={beebom:['Beebom','https://beebom.com/gta-6-best-money-spots/'],fuze:['GamesFuze','https://gamesfuze.com/locations/gta-6-secret-gun-and-10000-loot-crab-location-safe-codes/'],det:['Detonated','https://detonated.com/gta-6-best-loot-cash-locations/'],scoop:['GTA Scoop – קודים','https://gtascoop.com/guides/gta-6-safe-codes/'],meta:['MetaForge','https://metaforge.app/gta-6/gta-6-bank-robbery-locations-every-bank-job-and-vault'],col:['GTA6 Collectibles Map','https://gta6collectiblesmap.com/articles/gta-6-hidden-money-locations'],lad:['LADbible','https://www.ladbible.com/entertainment/gaming/gta-6-infinite-money-glitch-jason-994211-20261121'],ins:['Insider Gaming','https://insider-gaming.com/gta-6-early-game-locations-make-money/'],gr:['Game Rant','https://gamerant.com/gta-6-unlimited-money-glitch-stash-bag-duplication-grand-theft-auto-6/'],insg:['Insider Gaming – גליץ\'','https://insider-gaming.com/how-to-gta-6-money-glitch-stash-bag-duplication/'],vgt:['VGTimes','https://vgtimes.com/gaming-news/176027-gta-6-stash-bag-glitch-is-called-its-best-infinite-money-exploit.html'],stealth:['StealthyGaming','https://stealthygaming.com/gta-6-money-glitch/'],retro:['RetroBroker','https://retrobroker.com/en-US/us/blog/gta-6-teddy-bear-van-money-glitch-guide'],house:['gta6.house – Vice City','https://gta6.house/library/locations/vice-city'],contacts:['Promptowy – Fences','https://promptowy.com/en/gta-6/gta-6-fences/'],pcg:['PC Gamer – Fences','https://www.pcgamer.com/games/grand-theft-auto/gta-6-fence-locations/'],mfence:['MetaForge – Fences','https://metaforge.app/gta-6/gta-6-fence-locations-where-to-sell-stolen-goods'],ofz:['Of Zen and Computing','https://www.ofzenandcomputing.com/all-gta-6-fence-locations-where-to-sell-stolen-items/'],promax:['GamingProMax – Fences','https://gamingpromax.com/gta-6-all-fence-locations/'],atm:['GTABase – BuckMe','https://www.gtabase.com/fr/gta-6/missions/deposit-cash-into-buckme'],ggbank:['games.gg – בנק','https://games.gg/grand-theft-auto-vi/guides/how-to-get-a-bank-account-in-grand-theft-auto-6/']};

/* איפה מוכרים, לפי פרק */
const FENCE='<b>איפה מוכרים:</b> פרק 1 — Brian\'s Lockup (התשלום מגיע לתיבת הדואר למחרת). פרק 2 — Dunk ב-Port Gellhorn (נפתח אחרי המשימה Slam Dunk). מפרק 3 — Tyrone ב-La Perle משלם הכי טוב על סמים, ו-Yasmani ב-Little Cuba על תכשיטים ושטרות.';
const BANKIT='<b>אחרי המכירה:</b> הפקידו מיד בכספומט או ב-BuckMe. מזומן בכיס הולך לאיבוד במוות או במעצר, ויש תקרה של 20,000$ בכיס.';
const PREP_GANG=['מלאו חיים ושריון (Body Armor) עד הסוף, וקחו נשק אוטומטי עם הרבה תחמושת. מרובה ציד או רובה סער — כל מה שיש.','שמרו את המשחק (Save) לפני שאתם יוצאים. אם משהו משתבש — טוענים מחדש.','הגיעו ברכב עם תא מטען גדול (ואן או טנדר) — תיקי Stash נכנסים לתא המטען ולא צריך לסחוב אותם.','עצרו כ-100 מטר לפני המתחם ומעבר לפינה, כדי שהשומרים לא יזהו את הרכב.'];
const gangDo=(g,x)=>['התקרבו כשאתם כפופים (Crouch) והשתמשו במצב Focus (L3+R3 / לחיצה על שני הסטיקים) כדי לראות שומרים דרך קירות.',`חסלו את אנשי ${g} אחד-אחד מאחורי מחסה. אם נשמעת אזעקה — הישארו במקום מוגן ותנו להם לבוא אליכם.`,...x,'לפני שעוזבים, עברו על כל חדר: תיקי Stash, לבני סמים ומזומן על שולחנות מסומנים בסמל לבן כשמתקרבים.'];
const gangOut=['העמיסו את כל התיקים לתא המטען של הרכב (עמדו מאחוריו ולחצו על הפקודה Stow).','צאו מהאזור. אם יש כוכבים — נסו להתרחק מהמעגל הכחול במפה הקטנה ולהתחבא עד שהוא נעלם.',FENCE,BANKIT,'המבצע מתמלא מחדש אחרי זמן — אפשר לחזור לשדוד אותו שוב בעוד כמה ימים במשחק.'];

const P=[
{id:'glitch',layer:'stash',loot:['bills','drugs'],heat:0,needs:[],tip:'עשו את זה בשטח פתוח, ואל תיגעו בסטיק השמאלי אפילו לרגע.',cat:'glitch',ch:1,x:700,y:700,min:130000,max:138600,each:1,name:'גליץ\' שכפול תיקי Stash',area:'עובד בכל מקום — הכי נוח ליד מחסן הדובונים',risk:'אפס בתוך המשחק, אבל עלול להיחסם בעדכון',
 how:'זה הגליץ\' מהסרטון ששלחת. מפילים תיק Stash כשהדמות כפופה, ואז מרימים אותו שוב בלי להזיז את הדמות. כל הרמה מוסיפה לתיק שוב את הערך המקורי שלו. אחרי בערך 8–12 הרמות התיק מגיע לתקרה של כ-130,000–138,600$, ואז מוכרים ומתחילים עם תיק חדש. הוא מתועד בכמה אתרים בלתי תלויים, ונכון לעכשיו לא דווח שנחסם.',
 prep:['השיגו לפחות תיק Stash אחד שיש בו משהו: שטרות מסומנים, סמים או תכשיטים. ככל שהערך ההתחלתי גבוה יותר, כל הרמה מוסיפה יותר.','המקור הנוח ביותר: מחסן הדובונים (Apollo Aggregates) ליד Hamlet. יש שם תיקים וקוקאין, ואין אויבים חיים.','חנו ואן ממש ליד. בסרטון התיקים נאספים לתא המטען של ואן, ויש בו מקום ל-10 תיקים.','צאו לשטח פתוח ושטוח, בלי קירות ובלי מכוניות מסביב. כך הפקודה להרים את התיק תקפוץ בקלות.'],
 go:['מכל מקום — אין נקודה קבועה. אם אתם במחסן הדובונים, פשוט צאו לחצר החצץ שלו.'],
 dodo:['קחו ביד תיק אחד או שניים (דמות יכולה לסחוב שני תיקים).','היכנסו לכפיפה (Crouch).','מעכשיו אל תיגעו בסטיק השמאלי בכלל. זה כל הסוד: אם הדמות זזה אפילו קצת, הגליץ\' לא עובד.','פתחו את גלגל הנשקים: L1 (פלייסטיישן) / LB (אקס-בוקס).','עברו ללשונית Items עם R1 / RB.','עמדו עם הסמן על תיק ה-Stash והחזיקו עיגול / B — התיק נופל לרצפה.','סובבו רק את המצלמה עם הסטיק הימני עד שמופיעה הפקודה להרים את התיק.','הרימו את התיק. הסכום בו קופץ (בסרטון: מ-9,600$ ל-36,000$).','חזרו על הסבב — גלגל נשקים, הפלה, סיבוב מצלמה, הרמה — עד שהסכום מפסיק לעלות. בדרך כלל זה קורה אחרי 8–12 פעמים, סביב 130,000–138,600$.','עם שני תיקים: הפילו את שניהם לפי הסדר והרימו את שניהם. שניהם יוכפלו.','טריק מהסרטון: הניחו את התיקים המלאים בוואן, וחזרו עם תיק מלא אחד ותיק ריק אחד. כשמבצעים את הגליץ\', גם התיק הריק מתמלא מיד עד התקרה.'],
 out:['שמרו את המשחק אחרי כל כמה תיקים מלאים.',FENCE,'בפרק 1 כל הכסף נמחק בסוף הפרק, חוץ מ-Family Savings. העבירו לשם מיד, או חכו לעשות את הגליץ\' בפרק 2 ואילך.',BANKIT],
 warn:'Rockstar לא הגיבה. אתרים כמו Insider Gaming ו-gta6track מעריכים שהגליץ\' ייחסם בעדכון הבא. מדובר במצב סיפור בלבד, בלי סיכון לחשבון אונליין. אבל ייתכן שגביעים והישגים לא ירגישו "הוגנים" — שווה לשמור קובץ שמירה נפרד לפני.',src:['gr','insg','vgt']},

{id:'warehouse',layer:'stash',loot:['cash','drugs','bills','card'],heat:1,heatEst:1,needs:[],tip:'חנו ואן עם הגב לכניסה — יש כאן יותר תיקים ממה שאפשר לסחוב.',cat:'stash',ch:1,x:640,y:735,min:13000,max:20000,bonus:6000,name:'מחסן הדובונים (Apollo Aggregates)',area:'South Vice-Dale County, ליד Hamlet',risk:'נמוך — רוב האויבים כבר מתים',
 how:'מבנה אדום בתוך גדר, עם שתי ואנים מצוירות בדובונים: אחת בחצר החצץ ואחת בפנים. הוא נמצא כחמישה ק"מ מהבית של ג\'ייסון. ברוב הביקורים חברי הכנופיה כבר מתים, ונשאר רק לאסוף.',
 prep:['שמרו את המשחק.','קחו ואן או טנדר. השלל כאן ממלא כמה תיקים, ושני תיקים זה כל מה שהדמות סוחבת.','אין צורך בנשק כבד, אבל קחו אקדח ליתר ביטחון.'],
 go:['מהבית של ג\'ייסון סעו כחמישה ק"מ לכיוון Hamlet (חלק מהמדריכים כותבים צפונה, חלק דרומה — חפשו את המבנה האדום עם הגדר בתוך South Vice-Dale County).','חפשו מבנה אדום גדול מגודר, עם ואן מצויר בדובונים שחונה בחצר החצץ. אין לו סמל במפה של המשחק.','חנו את הרכב בחצר, עם הגב לכניסה, כדי שיהיה קל להעמיס.'],
 dodo:['בתיבת הכלים הצהובה שבחוץ יש משקפי שמש לג\'ייסון.','היכנסו. מימין לכניסה, על הרצפה, יש תת-מקלע Type 9.','חפשו את הגופות ברחבי האולם הראשי. ליד אחת מהן יש רובה סער Duke 556.','על השולחן באולם הראשי יש תיק Stash עם שטרות מסומנים. קחו אותו.','בוואן הדובונים שבפנים יש 3 חבילות קוקאין, כ-1,200$ כל אחת. אספו אותן לתיק.','במשרד המואר מלא בדובונים: קוקאין על השולחנות ואקדח Kalinga 50.','קחו 100$ מהקופה.','במשרד הצדדי יש כספת עם מזומן, קוקאין וקלף אספנות Leroy Rook. אל תמכרו אותו לFence!','פתחו את התריס האחורי. מאחוריו ואן דובונים נוסף עם עוד קוקאין.'],
 out:['העמיסו את כל התיקים לרכב (Stow מאחורי תא המטען).','קלף Leroy Rook: סעו ל-Hamlet Pawn (חנות משכון) ומכרו אותו בכ-6,000$.',FENCE,BANKIT],
 warn:'גליץ\' ידוע במקום, שעדיין עובד אחרי עדכון 01.002.002: ממלאים תיקים בתא המטען, שומרים, טוענים את השמירה, מוכרים — והקוקאין במחסן חוזר. לפי דיווחים זה 8,000–10,000$ לסבב של 5–10 דקות. Rockstar לא אישרה את זה.',src:['beebom','ins','col','retro','stealth','lad']},

{id:'crab',layer:'stash',loot:['cash','bills'],heat:0,needs:['boat'],tip:'הסיסמה CLEAVES, הכספת 0072, בית הסירות 0212.',cat:'stash',ch:1,x:440,y:790,min:11070,max:11070,name:'מוצב מחקר הסרטנים',area:'דרום-מערב Pelican Valley, Grassrivers',risk:'נמוך — רק סצנה עם סרטן ענק',
 how:'מתחם מבודד בביצה עם כמה מבנים, צפונית ל-Leonida Keys. כדי להגיע לכסף פותרים חידה של סיסמה ושני קודים. התגמול: בערך 1,070$ במזומן, תיק עם 10,000$ בשטרות מסומנים ותת-מקלע ייחודי.',
 prep:['תצטרכו סירה (או מטוס). בביצה אין דרך נוחה ברכב.','שמרו את המשחק לפני הסצנה עם הסרטן.'],
 go:['פתחו את המפה וחפשו את הביצות של Pelican Valley בדרום-מערב Grassrivers, ממש מעל שרשרת האיים של ה-Keys.','קחו סירה מאחד הרציפים בצפון ה-Keys ושוטו צפונה-מערבה בתעלות.','חפשו קבוצה של מבנים מבודדים ליד המים, עם מזח ובית סירות בקצה. עגנו ליד המזח.'],
 dodo:['הקיפו את המבנה הראשי מבחוץ. על הקיר הצדדי יש מתג חשמל — הפעילו אותו. זה מדליק את המחשב שבפנים.','היכנסו לחדר הצדדי, חדר השינה. הסתכלו על קרשי הרצפה העשויים עץ: כתובות שם כמה מילים, וכולן מחוקות חוץ מאחת — <span class="code">CLEAVES</span>.','חזרו לחדר הראשי ופתחו את המחשב שליד הכספת. בחרו CLEAVES. באחד הפתקים כתוב "SAFE CODE = DOUBLE SUCCESS" (קוד הכספת = פעמיים ההצלחה).','לכו למבנה הקטן של הניסויים. על שולחן העבודה, ליד מיכל הסרטנים הגדול, יש לוח עם רשימת דגימות. הניסוי המוצלח הוא 0036. פעמיים 0036 זה <span class="code">0072</span>.','חזרו לכספת והקישו 0072. בפנים: כ-1,070$ ופתק עם קוד שני.','סרטן ענק מוטנט יתקוף את ג\'ייסון. זו סצנה קצרה — לחצו על הכפתורים שמופיעים על המסך כדי להדוף אותו.','צאו מהמבנה הראשי ולכו על המזח עד בית הסירות הנעול בקצה. הקישו <span class="code">0212</span>.','ליד גופת החוקר: תת-מקלע Crabshack VF5, גרסה ייחודית שנשארת איתכם גם אחרי מוות. לידו תיק Stash עם 10,000$ בשטרות מסומנים.'],
 out:['יש שם אופנוע ים (Jet Ski) — אפשר לצאת איתו.','אין לכם עדיין גישה ל-Fence? השאירו את התיק במקום וחזרו אליו אחר כך.',FENCE,BANKIT],src:['fuze','col']},

{id:'rainy',layer:'stash',loot:['cash'],heat:0,needs:[],tip:'מצב Focus ליד המיטה מדליק את הקרש הרופף.',cat:'stash',ch:3,x:600,y:830,min:5000,max:5000,name:'קרן "Rainy Day Fund"',area:'הבית של ג\'ייסון',risk:'אפסי',
 how:'מעטפה מוסתרת מתחת לקרשי הרצפה בבית של ג\'ייסון. אפשר להיכנס שוב לבית סביב המשימה Top Billing בפרק 3.',
 prep:['התקדמו בעלילה עד פרק 3, בערך עד המשימה Top Billing.'],
 go:['סעו לבית של ג\'ייסון באזור Key Lento / Hamlet (סמל הבית במפה).'],
 dodo:['היכנסו לחדר השינה.','עמדו ליד המיטה והפעילו מצב Focus (L3+R3) — קרשי רצפה רופפים יידלקו.','הרימו את הקרש וקחו את המעטפה "Rainy Day Fund" עם 5,000$. גם ג\'ייסון וגם לוסיה יכולים לקחת אותה.'],
 out:[BANKIT],warn:'רק מקור אחד דיווח על זה. ייתכן שהסכום או התזמון שונים אצלכם. המחבוא של ג\'ייסון מפרק 1 כבר לא יהיה שם.',src:['col']},

{id:'brooks',layer:'ops',loot:['cash','mixed'],heat:3,heatEst:1,needs:[],tip:'התחילו כאן: המפה על הקיר נותנת את הקודים של Kingpin ו-La Cascara.',cat:'gang',ch:2,x:185,y:165,min:10000,max:10000,plus:1,name:'Brooks Boatworks',area:'צפון Port Gellhorn',risk:'גבוה',
 how:'מתחם של כנופיית Kolt & Associates. כדאי להתחיל ממנו: על קיר באחד המבנים יש מפה עם הקודים של שתי הכספות האחרות בעיר.',
 prep:PREP_GANG,go:['Port Gellhorn נמצאת בצפון-מערב Leonida. מה-Keys הנסיעה צפונה ארוכה, אז אפשר גם לקחת מטוס או מסוק אם יש לכם.','Brooks Boatworks נמצא בצפון העיר, על קו המים: מחסן גדול ולידו מבנה נוסף ממזרח.'],
 dodo:gangDo('Kolt & Associates',['במבנה שממזרח למחסן הראשי, עלו לקומה העליונה. על הקיר תלויה מפה עם הקודים לכספות של Kingpin Bowling ו-La Cascara Motel. צלמו מסך או רשמו אותם.','הכספת נמצאת בקומה העליונה של המחסן הראשי. הקוד: <span class="code">6823</span>.','קחו רובה סער Legendary ופצצות דביקות (Sticky Bombs). הן יעזרו בשאר המתחמים.']),
 out:gangOut,src:['det','scoop']},

{id:'kingpin',layer:'ops',loot:['cash','mixed'],heat:3,heatEst:1,needs:[],tip:'כספת המשרד ליד הפינים: 0300.',cat:'gang',ch:2,x:235,y:245,min:10000,max:10000,plus:1,name:'Kingpin Bowling',area:'דרום Port Gellhorn',risk:'גבוה',
 how:'אולם באולינג שמשמש בסיס ל-Kolt & Associates. זה שוד אופציונלי של פרק 2, ויש בו שלושה חפצי ערך ועוד כספת.',
 prep:PREP_GANG,go:['סעו לדרום Port Gellhorn וחפשו את השלט של Kingpin Bowling.','חנו ברחוב צדדי, לא מול הכניסה הראשית.'],
 dodo:gangDo('Kolt & Associates',['היכנסו לאולם (אפשר גם מהדלת האחורית).','הכספת נמצאת במשרד, בפינה האחורית ליד הפינים. הקוד: <span class="code">0300</span> (הוא מופיע גם במפה שב-Brooks Boatworks).','קחו רובה ציד Legendary ופצצות דביקות.','בונוס: ליד האולם יש חנות Backroom Front. נכנסים אליה מהדלת האחורית, מחסלים את מי שבפנים, ויש שם עוד כספת.']),
 out:gangOut,src:['det','scoop']},

{id:'june',layer:'ops',loot:['cash','mixed'],heat:2,heatEst:1,needs:[],tip:'המתחם הקטן מבין השלושה — טוב לחימום.',cat:'gang',ch:2,x:270,y:195,min:5000,max:5000,plus:1,name:'June Warehouse',area:'מרכז Port Gellhorn',risk:'בינוני-גבוה',
 how:'מחסן של Kolt & Associates במרכז העיר. הוא קטן יותר משני המתחמים האחרים, ומתאים לחימום.',
 prep:PREP_GANG,go:['סעו למרכז Port Gellhorn וחפשו מחסן עם אנשים חמושים מסביב (סמל שוד צהוב במפה אחרי שתגלו אותו).'],
 dodo:gangDo('Kolt & Associates',['חסלו את כל האויבים בתוך המחסן.','פתחו את הכספת ואספו את השלל.','קחו תת-מקלע Legendary.']),out:gangOut,src:['det']},

{id:'casa',layer:'ops',loot:['cash','mixed'],heat:3,heatEst:1,needs:[],tip:'הכי משתלם בעיר: 15K מזומן ועוד 15K בתיקים.',cat:'gang',ch:3,x:752,y:610,min:30000,max:30000,name:'Casa Guardia',area:'מרכז Vice City',risk:'גבוה',
 how:'הבית של האחים Guardia. בפנים יש בערך 15,000$ במזומן ועוד 15,000$ בתיקי Stash — המבצע הכי משתלם בעיר.',
 prep:PREP_GANG,go:['אפשר לנסוע ל-Vice City כבר מפרק 1 דרך הגשר שבצפון ה-Keys (5–10 דקות נסיעה). אבל העיר נפתחת באמת בפרק 3, ורק אז יש בה Fences טובים.','סעו למרכז Vice City וחפשו וילה מוגנת עם שומרים בחצר.'],
 dodo:gangDo('האחים Guardia',['היכנסו לבית והביסו את כל האויבים, קומה אחרי קומה.','אספו את המזומן (כ-15,000$) ואת תיקי ה-Stash (כ-15,000$).','קחו רובה סער Legendary. בחוץ חונה מרצדס כתומה, אפשר לצאת איתה.']),out:gangOut,src:['det','col','house']},

{id:'janjak',layer:'ops',loot:['cash'],heat:3,heatEst:1,needs:[],tip:'כספת 4444, ובחנות הסיגרים הצמודה יש עוד אחת.',cat:'gang',ch:3,x:712,y:665,min:8000,max:8000,plus:1,name:'Janjak\'s Garage',area:'דרום-מערב Vice City',risk:'גבוה',
 how:'מוסך של כנופיית San4San. צמודה אליו Cigar Import Front, ויש בה כספת נוספת.',
 prep:PREP_GANG,go:['סעו לדרום-מערב Vice City וחפשו מוסך עם Lowrider ורוד בפנים.'],
 dodo:gangDo('San4San',['חסלו את האויבים במוסך.','קוד הכספת: <span class="code">4444</span>.','קחו את ה-Lowrider הוורוד (Declasse Gin Tulip) ורובה סער Legendary.','בונוס: Cigar Import Front ממש ליד. פורצים מהדלת האחורית, ובפנים יש כספת ומזומן.']),out:gangOut,src:['det','scoop']},

{id:'carrier',layer:'ops',loot:['cash','mixed'],heat:3,heatEst:1,needs:[],tip:'צאו עם המשאית הצבאית — יש בה מקום לתיקים.',cat:'gang',ch:3,x:680,y:585,min:10000,max:10000,plus:1,name:'Leonida Carrier Warehouse',area:'מערב Vice City',risk:'גבוה',
 how:'מחסן של חברת הובלות במערב העיר.',prep:PREP_GANG,go:['סעו למערב Vice City וחפשו מחסן עם משאית ירוקה צבאית בחצר.'],
 dodo:gangDo('המחסן',['נקו את המחסן מהשומרים.','אספו את המזומן והשלל (10,000$ ומעלה) ורובה סער Legendary.','המשאית הירוקה הצבאית — אפשר לקחת אותה.']),out:gangOut,src:['det']},

{id:'saber',layer:'ops',loot:['cash','mixed'],heat:3,heatEst:1,needs:[],tip:'היכנסו בשקט, בין המכולות.',cat:'gang',ch:3,x:790,y:570,min:10000,max:10000,plus:1,name:'Saber Shipping Facility',area:'מרכז Vice City',risk:'גבוה',
 how:'מתקן שילוח במרכז העיר.',prep:PREP_GANG,go:['סעו למרכז Vice City וחפשו מתקן שילוח עם מכולות.'],
 dodo:gangDo('המתקן',['חדרו למתקן — עדיף בשקט, מבין המכולות.','אספו מזומן ושלל (10,000$ ומעלה) ואקדח Legendary.','יש שם Lowrider אדום-דובדבן לקחת.']),out:gangOut,src:['det']},

{id:'s4s',layer:'ops',loot:['car'],heat:2,heatEst:1,needs:[],tip:'אל תפגעו ברכב — שלם שווה יותר. ול-Pay n Spray לא נכנסים עם כוכבים.',cat:'car',ch:3,x:805,y:500,min:25000,max:25000,name:'רולס-רויס הזהב של San4San',area:'צפון-מזרח Vice City',risk:'בינוני — מרדף משטרתי',
 how:'רולס-רויס מוזהבת חונה בסטודיו של San4San. גונבים אותה ומוכרים ב-Pay n Spray.',
 prep:['שמרו את המשחק.','הגיעו ברגל, באופנוע או ברכב שלא אכפת לכם להשאיר שם.'],
 go:['סעו לצפון-מזרח Vice City, לסטודיו של San4San.'],
 dodo:['התקרבו לרולס-רויס הזהובה. השתדלו שלא לפגוע בה — רכב שלם שווה יותר.','היכנסו אליה וצאו מיד מהמתחם.','אם יש כוכבים, התרחקו מהמעגל הכחול ותחכו שהוא ייעלם. אל תיכנסו ל-Pay n Spray כשרודפים אחריכם.'],
 out:['סעו ל-Pay n Spray הקרוב (סמל ריסוס במפה).','מכרו את הרכב — בערך 25,000$.',BANKIT],src:['det']},

{id:'biker',layer:'ops',loot:['cash','mixed'],heat:3,heatEst:1,needs:[],tip:'נקו מבחוץ פנימה, מאחורי מחסה.',cat:'gang',ch:3,x:665,y:265,min:10000,max:10000,plus:1,est:1,name:'מחבוא האופנוענים Final Chapter',area:'מזרחית ל-Ambrosia',risk:'גבוה',
 how:'מתחם של כנופיית האופנוענים Final Chapter.',prep:PREP_GANG,go:['סעו צפונה ל-Ambrosia, והמשיכו מזרחה מהעיר עד מתחם עם אופנועים בחצר.'],
 dodo:gangDo('Final Chapter',['נקו את המתחם.','אספו מזומן ושלל (10,000$ ומעלה) ואקדח תופי (Revolver) Legendary.','יש שם Chopper סגול לקחת.']),out:gangOut,src:['det']},

{id:'grow',layer:'ops',loot:['cash','mixed'],heat:3,heatEst:1,needs:[],tip:'ה-Sandking שתיקחו משם נוח להעמסת תיקים.',cat:'gang',ch:3,x:430,y:150,min:25000,max:25000,plus:1,est:1,name:'חוות הגידול התעשייתית',area:'צפון Mariana County',risk:'גבוה',
 how:'אחד מהמבצעים המשתלמים במשחק: יותר מ-25,000$ במזומן ושלל.',prep:PREP_GANG,go:['סעו לצפון Mariana County וחפשו חממות גדולות ומבנה תעשייתי.'],
 dodo:gangDo('החווה',['נקו את חוות הגידול.','אספו מזומן ושלל ותת-מקלע Legendary.','יש שם Sandking (טנדר) ייחודי לקחת. הוא נוח לתיקים.']),out:gangOut,src:['det','col']},

{id:'m7',layer:'ops',loot:['cash','mixed'],heat:3,heatEst:1,needs:[],tip:'נקו מבחוץ פנימה, מאחורי מחסה.',cat:'gang',ch:3,x:330,y:320,min:25000,max:25000,plus:1,est:1,name:'חוות M7',area:'צפונית ל-Millport',risk:'גבוה',
 how:'המתחם של כנופיית M7: יותר מ-25,000$ במזומן ושלל.',prep:PREP_GANG,go:['סעו ל-Millport והמשיכו צפונה עד חווה מגודרת עם שומרים.'],
 dodo:gangDo('M7',['נקו את המתחם.','אספו מזומן ושלל ותת-מקלע זהב Legendary.','קדילאק מותאמת בירוק-שחור נשארת לכם.']),out:gangOut,src:['det']},

{id:'b-down',layer:'ops',loot:['bills'],heat:4,needs:['jammer'],tip:'החביאו רכב מילוט מראש — 4 כוכבים מיד ביציאה.',cat:'bank',ch:4,x:770,y:535,min:235000,max:355000,name:'Downtown: Lombank + Fleeca',area:'Downtown Vice City',risk:'גבוה מאוד — 4 כוכבים מיד',how:'שתי כספות: Lombank (135,000–205,000$) ו-Fleeca (100,000–150,000$).',vault:1,src:['meta']},
{id:'b-ocean',layer:'ops',loot:['bills'],heat:4,needs:['jammer'],tip:'החביאו רכב מילוט מראש — 4 כוכבים מיד ביציאה.',cat:'bank',ch:4,x:870,y:610,min:380000,max:615000,name:'Ocean Beach: ארבע כספות',area:'Ocean Beach',risk:'גבוה מאוד — 4 כוכבים מיד',how:'ארבע כספות: Lombank (135,000–205,000$), Shorefront (95,000–140,000$), Fleeca (75,000–135,000$) וכספת Lombank שנייה (75,000–135,000$).',vault:1,src:['meta']},
{id:'b-vcia',layer:'ops',loot:['bills'],heat:4,needs:['jammer'],tip:'החביאו רכב מילוט מראש — 4 כוכבים מיד ביציאה.',cat:'bank',ch:4,x:705,y:500,min:100000,max:150000,name:'Fleeca VCIA',area:'ליד שדה התעופה',risk:'גבוה מאוד — 4 כוכבים מיד',how:'כספת Fleeca ליד שדה התעופה. המטוסים מסביב נותנים אפשרות מילוט מעניינת.',vault:1,src:['meta']},
{id:'b-teq',layer:'ops',loot:['bills'],heat:4,needs:['jammer'],tip:'החביאו רכב מילוט מראש — 4 כוכבים מיד ביציאה.',cat:'bank',ch:4,x:760,y:430,min:65000,max:110000,name:'Fleeca Tequesta',area:'Tequesta',risk:'גבוה מאוד — 4 כוכבים מיד',how:'הכספת עם הסכום הכי נמוך — טובה לשוד הבנק הראשון שלכם.',vault:1,src:['meta']}
];

/* ---------- יעדים: קונים (Fences) וכספומטים ----------
   buys: 3 = מחיר גבוה, 2 = נמוך, 1 = נמוך מאוד, 0/חסר = לא קונה או לא ידוע.
   chEnd: הפרק האחרון שבו היעד זמין. pay: instant / dropbox. */
const DEST=[
{id:'brian',layer:'buyer',ch:1,chEnd:1,x:592,y:902,name:'Brian\'s Lockup',area:'הקצה הדרומי של Key Lento',buys:{drugs:1,jewelry:1,bills:1,mixed:1},pay:'dropbox',
 tip:'משאירים את התיק במחסן, והכסף מגיע לתיבת הדואר למחרת. זמין רק בפרק 1.',unlock:'המשימה Lab Fees (פרק 1)',src:['pcg','ofz','mfence']},
{id:'donnie',layer:'buyer',ch:1,chEnd:1,x:640,y:880,name:'Donnie (טריילר)',area:'Key Lento',buys:{drugs:2,jewelry:1,bills:1,mixed:2},pay:'dropbox',
 tip:'בפרק 1 משלם על סמים יותר מ-Brian. תיבת מסירה ליד הטריילר שלו.',unlock:'המשימה Clean Up After Donnie (פרק 1)',src:['pcg','mfence']},
{id:'dunk',layer:'buyer',ch:2,x:228,y:290,name:'Dunk (טריילר)',area:'דרום Port Gellhorn, Kelly County',buys:{drugs:2,jewelry:2,bills:1,mixed:2},pay:'dropbox',
 tip:'מחירים נמוכים, אבל הקונה היחיד בפרק 2. תיבת המסירה בתא המטען של הרכב שלו.',unlock:'המשימה Slam Dunk (פרק 2)',src:['pcg','mfence','contacts']},
{id:'moses',layer:'buyer',ch:2,x:160,y:245,name:'Mo\'s Mod Shop (Moses)',area:'Port Gellhorn',buys:{car:2},pay:'instant',
 tip:'קונה רכבים גנובים. רכב בלי שריטות שווה יותר, וטנדרים כבדים משלמים יותר.',unlock:'המשימה Moses (פרק 2)',src:['pcg','beebom']},
{id:'tyrone',layer:'buyer',ch:3,x:740,y:468,name:'Tyrone',area:'La Perle, Vice City',buys:{drugs:3,mixed:3},pay:'instant',
 tip:'המחיר הכי טוב במשחק לסמים, ומשלם במקום.',unlock:'המשימה Here, Kitty Kitty (פרק 3)',src:['pcg','mfence','promax']},
{id:'yasmani',layer:'buyer',ch:3,x:690,y:545,name:'Yasmani',area:'Little Cuba, Vice City',buys:{jewelry:3,bills:3,mixed:2},pay:'instant',
 tip:'המחיר הכי טוב לתכשיטים ולשטרות מסומנים, ומשלם במקום. שטרות מבנק — רק עם Dye Pack Jammer.',unlock:'המשימה Boobie Time (פרק 3)',src:['pcg','mfence','promax']},
{id:'randy',layer:'buyer',ch:3,x:770,y:640,name:'Randy',area:'Balsero, Vice City',buys:{car:3},pay:'instant',
 tip:'רכבי יוקרה מהרשימה שלו: 30,000$ ומעלה לרכב במצב מושלם.',unlock:'המשימה Steal The Zorrusso for Randy (פרק 3)',src:['pcg']},
{id:'pawn',layer:'buyer',ch:1,x:572,y:758,name:'Hamlet Pawn',area:'Hamlet',buys:{card:3},pay:'instant',
 tip:'חנות משכון: כאן מוכרים קלפי אספנות, כמו Leroy Rook מהמחסן (בערך 6,000$).',unlock:'פתוח מההתחלה',src:['col']},
{id:'atm-home',layer:'atm',ch:1,x:612,y:842,name:'כספומט ליד הבית של ג\'ייסון',area:'Key Lento',
 tip:'הכספומט המאומת היחיד במפה. לכל כספומט אחר: אפליקציית BuckMe בטלפון במשחק ← ATM Finder – Set Destination. אפשר להפקיד גם בכל בנק.',unlock:'אחרי Buck Me (פרק 1)',src:['atm','ggbank']}
];
const VAULT={prep:['פתחו את שוד הכספות: בסוף פרק 4 השלימו את המשימה האופציונלית That\'s Where The Money Is… (Wait at the Cafe).','השיגו Dye Pack Jammer מ-Credit Check. בלעדיו Fences לא יקנו שטרות מבנק.','שריון מלא, נשק אוטומטי ומסיכה.','החביאו רכב שני (עדיף אופנוע מהיר) כמה רחובות מהבנק, וקחו בגדים להחלפה.','שמרו את המשחק.'],
 go:['עקבו אחרי ואן אבטחה (משאית משוריינת) עד שהוא עוצר ליד בנק, או חכו ליד הבנק עד שהוא מגיע.','קיצור דרך: אחרי שני שודים של Payday Loans עבור Yasmani, אפשר לקנות ממנו טיפים על ואנים ב-10,000$.'],
 dodo:['כשהשומר יוצא מהוואן עם התיק, היכנסו אחריו לבנק.','השומר פותח את דלת הכספת, והיא נשארת פתוחה זמן קצר. היכנסו מהר.','אספו את הכסף מהכספת.','רוקנו גם את מגירת המזומן ואת הכספת הקטנה. הבנק נחשב "גמור" רק כשהן ריקות.','צאו. מיד תקבלו 4 כוכבים.'],
 out:['רוצו לרכב המוחבא. החליפו רכב ובגדים, או התפצלו מהשותף כדי לבלבל את המשטרה.','התחבאו עד שהכוכבים נעלמים.','הכסף יוצא כשטרות מסומנים: מכרו ל-Fence עם ה-Dye Pack Jammer, או הורידו אצל Yasmani או במוסך שלו.',BANKIT,'אחרי סיום הסיפור הכספות מתמלאות שוב — לפי דיווחים, 100,000–200,000$ כל כמה דקות.']};
const EXTRA=[['Randy\'s Wish List — 18 מכוניות יוקרה','אמצע פרק 3, אחרי Clonin\' Keys, Makin\' GS','גונבים עם ה-Key Cloner ומביאים במצב מושלם. Randy מסמן חלק; לשאר שולחים לו הודעה מ-Reminders בטלפון.','30,000$+ לרכב'],['שוד חנויות תכשיטים (Yasmani)','תחילת פרק 3','שודדים כמה חנויות ברצף ופותחים גם את הכספת בחדר האחורי.','10,000–25,000$'],['משלוחי הקוקאין של Pilot Pete','פרק 4','משלוחים בזמן מוגבל לקונים ברחבי Leonida — תכננו מסלול, הם לא מחכים.','10,000–20,000$'],['שוד חנויות מהדלת האחורית','פרק 3 (Snap Gun)','פורצים עם ה-Snap Gun לחדר האחורי, מטפלים במצלמות ובאזעקה.','6,000–15,000$'],['שוד פושעים באמצע עבירה','פרק 2','כשנתקלים בפשע בתהליך — לוקחים להם את השלל.','עד 15,000$'],['Demolition Derby (Ambrosia Raceway)','פרק 2','נצחון במסלול שמונה משלם בערך פי שניים מהאובלי.','3,800–6,300$'],['סיום פרק 3','אוטומטי','ניתן כחלק מהעלילה.','120,000$']];


const CHS=[[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'סיימתי'],[9,'הכל']];
const NOTE={1:'<b>פרק 1:</b> כל הכסף נמחק בסוף הפרק — חוץ ממה שב-Family Savings. העבירו לשם לפני שמתקדמים. מוכרים אצל Brian\'s Lockup.',2:'<b>פרק 2:</b> נפתחו Port Gellhorn ו-Dunk (Fence). שווה לנקות את מתחמי Kolt & Associates — התחילו מ-Brooks Boatworks בגלל הקודים.',3:'<b>פרק 3:</b> Vice City נפתחת באמת, ואיתה Tyrone ו-Yasmani שמשלמים הכי טוב. גם Randy, התכשיטים וה-Rainy Day Fund.',4:'<b>פרק 4:</b> בסוף הפרק נפתחות כספות הבנק — הכסף הגדול במשחק.',5:'<b>פרק 5:</b> הכל פתוח. כספות הבנק ומבצעי הכנופיות מתמלאים מחדש.',6:'<b>סיימתם את הסיפור:</b> כספות הבנק מתמלאות שוב ושוב, וזה הלופ הכי משתלם.',9:'מוצגות כל הנקודות. בחרו פרק כדי לראות רק מה שזמין לכם עכשיו.'};

/* ---------- שכבות, סוגי שלל וציוד ---------- */
const LAYER={
  ops:{n:'שודים ומתחמים',s:'שודים',c:'var(--ops)',shape:'diamond'},
  stash:{n:'שלל חופשי',s:'שלל',c:'var(--stash)',shape:'circle'},
  buyer:{n:'קונים ומסירה',s:'קונים',c:'var(--buyer)',shape:'square'},
  atm:{n:'כספומטים',s:'ATM',c:'var(--atm)',shape:'hex'}
};
const LOOT={cash:{n:'מזומן',i:'cash'},drugs:{n:'סמים',i:'pill'},jewelry:{n:'תכשיטים',i:'gem'},bills:{n:'שטרות מסומנים',i:'bill'},card:{n:'קלף אספנות',i:'card'},car:{n:'רכב',i:'car'},mixed:{n:'סחורה למכירה',i:'bag'}};
const NEEDS={boat:{n:'סירה',i:'boat'},jammer:{n:'Dye Pack Jammer',i:'jammer'},offroad:{n:'רכב שטח',i:'offroad'}};
const RATE=['—','נמוך מאוד','נמוך','גבוה'];
