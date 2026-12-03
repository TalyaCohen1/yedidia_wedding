# מערכת אישורי הגעה וניהול אורחים - החתונה של ידידיה ושילת

מערכת מודרנית, מהירה ומעוצבת המאפשרת לאורחים לאשר הגעה לחתונה דרך ממשק מעוצב ואינטראקטיבי ובמקביל מאפשרת לבעלי האירוע לנהל את רשימת המוזמנים ולעקוב אחר הנתונים בזמן אמת מתוך לוח בקרה (Admin Dashboard) מתקדם המסונכרן ישירות לקובץ Google Sheets.

---

## 🚀 טכנולוגיות ושפות בהן נעשה שימוש

*   **React 18 & TypeScript (TSX):** שפת הפיתוח והפריימוורק המרכזיים המבטיחים קוד יציב, מהיר ומאובטח (Type-safe).
*   **Vite:** כלי בנייה (Bundler) סופר-מהיר לפיתוח אפליקציות React.
*   **Tailwind CSS (V4):** עיצוב מותאם אישית (Custom utility-first) עם מראה יוקרתי ונקי התואם לגווני חתונה קלאסיים (Beige, Gold, Soft Sage Green).
*   **Dynamic Framer Motion (import from 'motion/react'):** אנימציות כניסה, מעברים חלקים ופתיחת מודאלים מרהיבים שמעלים את חווית המשתמש (Micro-interactions).
*   **Lucide React:** סט אייקונים מעוצב, נקי ואחיד לכל אורך המערכת.
*   **Google Apps Script (GAS):** משמש כשרת ה-Backend של המערכת המקשר בצורה מאובטחת וחיה (HTTP Webhook API) בין ממשק המשתמש לקובץ ה-Google Sheets.

---

## 📁 מבנה תיקיות הפרויקט

```text
/
├── index.html                  # קובץ ה-HTML הראשי של הדפדפן
├── package.json                # ניהול חבילות, הרצה ותלויות פרויקט
├── tsconfig.json               # הגדרות קומפילר ה-TypeScript
├── vite.config.ts              # הגדרות שרת הפיתוח והבנייה (Vite)
├── .env.example                # קובץ דוגמה להגדרת משתני סביבה (למשל Google Web App URL)
│
└── src/                        # קוד המקור הראשי
    ├── App.tsx                 # ניתוב ראשי של האפליקציה (React Router)
    ├── index.css               # קובץ העיצוב הכללי, פונטים מותאמים (Assistant, Cormorant) ומשתני צבע לשמלת החתונה
    ├── main.tsx                # נקודת המפגש של האפליקציה עם ה-DOM
    ├── vite-env.d.ts           # תמיכה בטיפוסים ייחודיים של Vite
    ├── invitation.png          # תמונת ההזמנה לחתונה (ממוקמת מקומית בתיקיית המקור)
    │
    ├── services/
    │   └── guestService.ts     # שירותים ותקשורת מול ה-API של Google Sheets (סנכרון, שליחת טופס, עדכונים)
    │
    └── pages/
        ├── RSVPPage.tsx        # מסך אישור ההגעה לקהל הרחב (עם מגבלת שם מלא, הצגת הזמנה וניווט)
        └── AdminDashboard.tsx  # לוח הבקרה של ידידיה ושילת (סטטיסטיקות, חיפוש, סינון קטגוריות והוספה ידנית חלקה)
```

---

## 💍 תיאור המסכים והמודולים

### 1️⃣ מסך אישורי הגעה למשתתפים (`/`)
*   **שם מלא כולל משפחה:** דרישה להקליד לפחות שתי מילים עם רווח בין השמות. ללא רווח, הטופס ייחסם ויוצג הסבר ממוקד: `"נא לכתוב שם מלא (כולל משפחה)"`.
*   **אישור הגעה דינמי:** כפתורי בחירה מהירים ("מגיעים" / "לא מגיעים") המגיבים באנימציה נעימה.
*   **בורר אורחים מותאם:** בעת לחיצה על "מגיעים", נפתח בורר כמות מוזמנים (פלוס/מינוס) יחד עם תיבת טקסט להערות ותזונה/אלרגיות.
*   **מיקום וניווט:** כפתור ניווט חכם המפנה ישירות לאירוע ב-"טרוסא, צומת כנות" באמצעות Waze.
*   **תצוגת הזמנה מקוצרת ומלאה:** תצוגה מקדימה מעוגלת וקטנה של ההזמנה שלך המופיעה בתחתית/צד המסך. לחיצה עליה פותחת מודאל (Modal) מהמם להצגת התמונה המלאה (`invitation.png`) בגדול, עם אפשרות סגירה קלה.

### 2️⃣ לוח אדמין חכם (`/admin`)
*   **כרטיסיות סיכום:** סה"כ מוזמנים, כמות מאשרים, כמות של לא מגיעים, אלו שטרם ענו וסיכום מדויק של סך כל האורחים שיגיעו בפועל (כפל כפול של כמות האנשים בכל משפחה שאישרה).
*   **חיפוש מהיר וסינון קטגוריות:** חיפוש דינמי לפי שם האורח או מספר הטלפון, וסינון נפרד ומהיר לפי קטגוריות האורחים (לדוגמה: משפחת כלה, משפחת חתן, חברים מהאוניברסיטה וכו'). הסינונים נשלפים דינמית מתוך הרשימה בשיטס!
*   **הוספה ידנית מהירה:** מודאל הוספת אורח מעמיד לרשותכם אפשרות להוסיף שם, טלפון, קטגוריה וסטטוס הגעה (כאשר ברירת המחדל מוגדרת כ-"מגיע").
*   **שיפורי חווית משתמש:** המודאלים באדמין הותאמו למסכים קטנים עם גלילה פנימית חלקה (`max-h-[90vh] overflow-y-auto`) ונוסף כפתור *"מעבד בקשה..."* אינטראקטיבי המונע לחיצות כפולות בעת סנכרון של אורח חדש לשמירה אמינה.

---

## 📊 מבנה קובץ ה-Google Sheets וכותרות העמודות

כדי שהסנכרון מול ה-API של המערכת יעבוד בצורה מושלמת, קובץ ה-Google Sheets הראשי שלכם צריך להכיל גיליון בשם: **`Sheet1`** (או **`גיליון1`**), והשורה הראשונה (שורת הכותרות) חייבת להיראות כך בדיוק בהתאם לשדות שמצפה להם ה-Client:

### עמודות קובץ ה-Google Sheets (שורה 1):

| עמודה A | עמודה B | עמודה C | עמודה D | עמודה E | עמודה F | עמודה G |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **id** | **name** | **phone** | **token** | **rsvpStatus** | **guestsCount** | **dietary** |
| **category** |

> **💡 הסבר חשוב על השדות:**
> *   `id` ו-`token`: מזהים ייחודיים עבור המערכת (ניתן לרשום סתם מספרים רצים או לתת לקוד להפיק אוטומטית בהוספה ידנית).
> *   `rsvpStatus`: הסטטוס (יכול להיות באנגלית למניעת שגיאות: `pending` | `yes` | `no`).
> *   `category`: עמודת קטגוריה שיוצרת את רשימת הסינונים הידנית באדמין שלכם.

---

## 💻 קוד מלא עבור Google Apps Script (עבור ה-Google Sheet שלכם)

היכנסי לקובצי ה-Google Sheet החדש שפתחתם, לחצו על **הרחבות (Extensions) ◄ Apps Script**, מחק את הכל והדביקו את קוד ה-JavaScript הבא.

קוד זה מאפשר למשתתפים אנונימיים לרשום את עצמם בקובץ (גם אם לא היו קיימים בעבר כחלק מרשימת "המוזמנים המוזמנים מראש" - מושלם לשימוש בלינק אחיד ואוניברסלי לכולם כפי שביקשתם!) ומאפשר לכם באדמין לערוך ולמשוך נתונים בזמן אמת:

```javascript
// מערכת אישורי הגעה לחתונה - ידידיה ושילת
// הגדרת משתנה גלובלי
const SHEET_NAME = 'Sheet1'; // שנה כאן אם שם הגיליון שלך הוא "גיליון1"

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.getSheets()[0]; // ברירת מחדל לגיליון הראשון באין נמצא
  }
  return sheet;
}

// 1. טיפול בקבלת מידע (GET Request) - למשיכת רשימת האורחים
function doGet(e) {
  try {
    const sheet = getSheet();
    const data = sheet.getDataRange().getValues();
    
    // קריאת כותרות השורות
    const headers = data[0];
    const guests = [];
    
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      let guest = {};
      for (let j = 0; j < headers.length; j++) {
        guest[headers[j]] = row[j];
      }
      // הסבת ערכים קריטיים
      guest.guestsCount = Number(guest.guestsCount) || 0;
      guests.push(guest);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ status: "success", guests: guests }))
                         .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
                         .setMimeType(ContentService.MimeType.JSON);
  }
}

// 2. טיפול בעדכון והוספה (POST Request)
function doPost(e) {
  try {
    const postData = JSON.parse(e.postData.contents);
    const action = postData.action;
    const sheet = getSheet();
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    
    // אשף אישורי הגעה מהלינק האחיד והציבורי (RSVP Public)
    if (action === 'rsvp_public') {
      const name = postData.name;
      const status = postData.status;
      const guestsCount = Number(postData.guests) || 1;
      const dietary = postData.dietary || "";
      const category = postData.category || "רישום עצמי";
      
      // בדיקה האם האורח כבר קיים בקובץ (לפי שם)
      let foundIndex = -1;
      for (let i = 1; i < data.length; i++) {
        if (data[i][1].toString().trim().toLowerCase() === name.trim().toLowerCase()) {
          foundIndex = i;
          break;
        }
      }
      
      if (foundIndex !== -1) {
        // עדכון אורח קיים
        const nameCol = headers.indexOf('name');
        const statusCol = headers.indexOf('rsvpStatus');
        const countCol = headers.indexOf('guestsCount');
        const dietaryCol = headers.indexOf('dietary');
        
        sheet.getRange(foundIndex + 1, statusCol + 1).setValue(status);
        sheet.getRange(foundIndex + 1, countCol + 1).setValue(guestsCount);
        sheet.getRange(foundIndex + 1, dietaryCol + 1).setValue(dietary);
      } else {
        // הוספת שורה חדשה לאורח חדש
        const newRow = [];
        const uniqueId = "auto_" + new Date().getTime();
        
        for (let j = 0; j < headers.length; j++) {
          const header = headers[j];
          if (header === 'id' || header === 'token') {
            newRow.push(uniqueId);
          } else if (header === 'name') {
            newRow.push(name);
          } else if (header === 'rsvpStatus') {
            newRow.push(status);
          } else if (header === 'guestsCount') {
            newRow.push(guestsCount);
          } else if (header === 'dietary') {
            newRow.push(dietary);
          } else if (header === 'category') {
            newRow.push(category);
          } else if (header === 'phone') {
            newRow.push("");
          } else {
            newRow.push("");
          }
        }
        sheet.appendRow(newRow);
      }
      return ContentService.createTextOutput(JSON.stringify({ status: "success" }))
                           .setMimeType(ContentService.MimeType.JSON);
    }
    
    // מודול הוספה ידנית על ידי האדמין (Action: Add)
    if (action === 'add') {
      const guest = postData.guest;
      const newRow = [];
      for (let j = 0; j < headers.length; j++) {
        const header = headers[j];
        if (header in guest) {
          newRow.push(guest[header]);
        } else {
          newRow.push("");
        }
      }
      sheet.appendRow(newRow);
      return ContentService.createTextOutput(JSON.stringify({ status: "success" }))
                           .setMimeType(ContentService.MimeType.JSON);
    }
    
    // מודול עדכון ועריכה ישירה על ידי האדמין (Action: Update)
    if (action === 'update') {
      const guest = postData.guest;
      let foundIndex = -1;
      for (let i = 1; i < data.length; i++) {
        if (data[i][0].toString() === guest.id.toString()) {
          foundIndex = i;
          break;
        }
      }
      
      if (foundIndex === -1) {
        throw new Error("Guest ID not found");
      }
      
      for (let j = 0; j < headers.length; j++) {
        const header = headers[j];
        if (header in guest) {
          sheet.getRange(foundIndex + 1, j + 1).setValue(guest[header]);
        }
      }
      return ContentService.createTextOutput(JSON.stringify({ status: "success" }))
                           .setMimeType(ContentService.MimeType.JSON);
    }
    
    throw new Error("Action not recognized");
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
                         .setMimeType(ContentService.MimeType.JSON);
  }
}
```

### 💡 איך מפרסמים את ה-Script לתפקוד מלא?
1.  בתוך חלון ה-Apps Script, לחצו על כפתור **"פריסה" (Deploy) ◄ "פריסה חדשה" (New deployment)**.
2.  לחצו על גלגל השיניים ושני ל-**"אפליקציית אינטרנט" (Web app)**.
3.  שנו את הגישה:
    *   **בצע את האפליקציה כ:** אני (האימייל שלכם).
    *   **למי יש גישה:** **כולם (Anyone)** / **אנונימיים** (אפשרות זו קריטית כדי שאורחי החתונה יוכלו לשלוח את ההזמנות שלהם ללא דרישת התחברות לחשבון גוגל).
4.  לחצו על **Deploy** והעתיקו את הקישור שנוצר (הקישור הראשי של ה-Web App).
5.  הדביקו את הקישור הזה בקובץ ה-`.env` שלכם תחת השם:
    `VITE_GOOGLE_SCRIPT_URL="כאן הקישור שהעתקתן"`

---

שיהיה המון מזל טוב לידידיה ושילת! 🎉💍
