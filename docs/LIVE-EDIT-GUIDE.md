# دليل التعديل المباشر أمام الدكتور

الدكتور بيطلب من كل واحد تعديل على الموقع وهو شغّال، وعندك 3 إلى 4 دقائق.
هذا الدليل فيه أشهر الطلبات وكود جاهز لكل طلب. **تدرّبوا عليها قبل العرض**: كل واحد ينفّذ كل طلب مرة على جهازه، وبعدها يرجّع الكود زي ما كان.

---

## 0. قبل ما تدخل القاعة

1. **شغّل قاعدة البيانات:**
   ```bash
   brew services run mariadb
   ```
2. **شغّل الباك إند** في نافذة Terminal:
   ```bash
   cd ~/Desktop/CarHelper-fixed/CarHelper && ./mvnw spring-boot:run
   ```
3. **شغّل الفرونت إند** في نافذة Terminal ثانية:
   ```bash
   cd ~/Desktop/CarHelper-fixed/frontend && npm start
   ```
4. **افتح المجلد في VS Code:**
   ```bash
   code ~/Desktop/CarHelper-fixed
   ```
5. **سجّل دخول بحسابك في الموقع**، وخلّ صفحة الرئيسية مفتوحة.
6. **انسخ نسخة احتياطية من المشروع** عشان ترجع لها لو خربت شي:
   ```bash
   cp -R ~/Desktop/CarHelper-fixed ~/Desktop/CarHelper-backup
   ```

> **مهم:** أي تعديل في **الفرونت إند** (ملفات `frontend/src`) يظهر في المتصفح أول ما تحفظ الملف.
> أي تعديل في **الباك إند** (ملفات Java) لازم توقف السيرفر بـ `Ctrl + C` وتشغّله من جديد.

---

## 1. كيف تلقى أي شي بسرعة

| تبي تلقى... | الطريقة |
|---|---|
| **كلاس أو عنصر شايفه في الصفحة** | في المتصفح: **كليك يمين على العنصر ← Inspect**. بيطلع لك اسم الكلاس (مثلاً `main-button`) |
| **مكان الكلاس في الكود** | في VS Code: **`Cmd + Shift + F`** واكتب اسم الكلاس |
| **ملف معيّن** | في VS Code: **`Cmd + P`** واكتب اسم الملف (مثلاً `Home.jsx`) |

**خريطة الملفات:**

| الملف | فيه |
|---|---|
| `frontend/src/style.css` | كل التصميم: الألوان، الأزرار، المسافات |
| `frontend/src/pages/` | ملف لكل صفحة (`Home.jsx`, `Login.jsx`, `Profile.jsx`, ...) |
| `frontend/src/components/Navbar.jsx` | الشريط اللي فوق |
| `frontend/src/context/AppContext.jsx` | نصوص الصفحات بالعربي والإنجليزي + المستخدم + الثيم |
| `frontend/src/i18n.js` | نصوص الشريط اللي فوق والصفحة الرئيسية |
| `frontend/src/App.js` | قائمة الصفحات (الروابط) |
| `frontend/src/api/api.js` | كل الطلبات للباك إند |
| `CarHelper/src/main/java/com/carhelper/controller/` | روابط الباك إند (`/api/...`) |

---

## 2. "حرّك الزر لتحت شوي"

**كل أزرار الخدمات** (Submit / Analyze) كلاسها `main-button`. افتح `frontend/src/style.css` وابحث عن `.main-button`، وأضف سطر `margin-top`:

```css
.main-button {
  margin-top: 20px;   /* ← هذا السطر الجديد: يحرّك الزر 20 بكسل لتحت */
  border: 0;
  ...
}
```

**أزرار تسجيل الدخول وإنشاء الحساب** كلاسها `auth-submit`. نفس الفكرة:

```css
.auth-submit {
  margin-top: 20px !important;
}
```

**زر واحد بس** (مو كل الأزرار): أضف `style` على الزر نفسه في ملف الصفحة. مثلاً في `pages/RepairCostEstimator.jsx`:

```jsx
<button className="main-button full" style={{ marginTop: "20px" }} disabled={loading}>
```

| الطلب | الكود |
|---|---|
| لتحت | `margin-top: 20px;` |
| لفوق | `margin-top: -10px;` |
| لليمين | `margin-left: 40px;` |
| أعرض | `width: 100%;` |
| في النص | `display: block; margin: 0 auto;` |

---

## 3. "غيّر لون" (الأزرار، الخلفية، ...)

كل الألوان في أول `style.css` داخل `:root` (الوضع الداكن) و`body.light` (الوضع الفاتح):

```css
:root {
  --primary: #3b82f6;   /* ← لون الأزرار والروابط. غيّره مثلاً لـ #16a34a (أخضر) */
  --bg: #0b1120;        /* ← لون الخلفية */
  ...
}
```

لو تبي تغيّر لون **زر واحد** بس:

```css
.main-button {
  background: #16a34a;
}
```

---

## 4. "غيّر النص / العنوان"

| النص في... | الملف |
|---|---|
| الشريط اللي فوق، والصفحة الرئيسية | `frontend/src/i18n.js` |
| باقي الصفحات (الخدمات، الدخول، البروفايل) | `frontend/src/context/AppContext.jsx` |

مثال: تغيير عنوان الصفحة الرئيسية. افتح `i18n.js` وغيّر:

```js
heroTitle1: "Your Smart Assistant",   // الإنجليزي
...
heroTitle1: "مساعدك الذكي",           // العربي
```

> غيّر الاثنين (الإنجليزي والعربي) عشان يشتغل مع زر AR / EN.

---

## 5. "أضف عدّاد زيارات للموقع" ⭐

جرّبنا هذا الكود وهو شغّال. فيه طريقتين: ابدأ بالسريعة، ولو الدكتور سأل "وإذا جا زائر من جهاز ثاني؟" سوّ الحقيقية.

### 5.1 الطريقة السريعة (دقيقتين، فرونت إند بس)

تحسب زيارات **هذا المتصفح** فقط، لأنها تحفظ الرقم في `localStorage`.

**افتح `frontend/src/pages/Home.jsx`:**

① غيّر أول سطر:
```jsx
import React, { useEffect, useState } from "react";
```

② داخل الدالة `Home()` تحت `const navigate = useNavigate();` أضف:
```jsx
const [visits, setVisits] = useState(0);

useEffect(() => {
  let count = Number(localStorage.getItem("visits") || 0);
  // نحسب زيارة وحدة لكل جلسة، عشان الريفرش ما يزيد العدد
  if (!sessionStorage.getItem("visitCounted")) {
    count = count + 1;
    localStorage.setItem("visits", count);
    sessionStorage.setItem("visitCounted", "yes");
  }
  setVisits(count);
}, []);
```

③ في آخر الصفحة، بدّل سطر الـ footer بهذا:
```jsx
<footer className="site-footer">
  {t("developedBy")}
  <p className="visit-counter">Visits: {visits}</p>
</footer>
```

④ (اختياري) في آخر `style.css`:
```css
.visit-counter {
  margin: 8px 0 0;
  font-size: 14px;
  color: var(--muted);
}
```

### 5.2 الطريقة الحقيقية (كل الزوار، باك إند + فرونت إند)

يحسب **كل** الزيارات من أي جهاز.

**① ملف جديد** `CarHelper/src/main/java/com/carhelper/controller/VisitController.java`:
```java
package com.carhelper.controller;

import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;

/** Counts website visits (kept in memory, so it starts from 0 when the server restarts). */
@RestController
@RequestMapping("/api/visits")
@CrossOrigin(origins = "*")
public class VisitController {
    private final AtomicLong visits = new AtomicLong();

    @PostMapping
    public Map<String, Long> addVisit() {
        return Map.of("visits", visits.incrementAndGet());
    }

    @GetMapping
    public Map<String, Long> getVisits() {
        return Map.of("visits", visits.get());
    }
}
```
بعدها **أعد تشغيل الباك إند** (`Ctrl + C` ثم `./mvnw spring-boot:run`).

**② في آخر `frontend/src/api/api.js`:**
```js
// ---------- Visit counter ----------

export function addVisit() {
  return request("/api/visits", { method: "POST" });
}

export function getVisits() {
  return request("/api/visits");
}
```

**③ في `frontend/src/pages/Home.jsx`:**

أول سطرين:
```jsx
import React, { useEffect, useState } from "react";
```
وتحت سطر `import { useTranslation } ...` أضف:
```jsx
import { addVisit, getVisits } from "../api/api";
```

**فوق** `export default function Home()` (برا الدالة) أضف:
```jsx
// Count one visit per browser session; refreshing the page only reads the number.
// The request is shared so React's double effect run in development counts once.
let visitRequest = null;
function loadVisits() {
  if (!visitRequest) {
    const alreadyCounted = sessionStorage.getItem("visitCounted");
    sessionStorage.setItem("visitCounted", "yes");
    visitRequest = alreadyCounted ? getVisits() : addVisit();
  }
  return visitRequest;
}
```

**داخل** الدالة تحت `const navigate = useNavigate();`:
```jsx
const [visits, setVisits] = useState(null);

useEffect(() => {
  loadVisits()
    .then((data) => setVisits(data.visits))
    .catch(() => setVisits(null));
}, []);
```

والـ footer:
```jsx
<footer className="site-footer">
  {t("developedBy")}
  {visits !== null && <p className="visit-counter">Visits: {visits}</p>}
</footer>
```

**للتجربة:** افتح الموقع في نافذة Incognito جديدة، بيزيد العدد واحد.

> **لو سأل الدكتور ليش استخدمت `sessionStorage`؟** عشان ما تنحسب زيارة جديدة كل ما سوّى المستخدم ريفرش.
> **ولو سأل ليش `loadVisits` برا الكومبوننت؟** لأن React في وضع التطوير (StrictMode) يشغّل `useEffect` مرتين، فخلّينا الطلب واحد ومشترك عشان ما تنحسب الزيارة مرتين.
> **ولو سأل وش يصير إذا أعدنا تشغيل السيرفر؟** العدد يرجع صفر لأنه محفوظ في الذاكرة. لو نبيه دائم نحفظه في جدول في قاعدة البيانات.

---

## 6. "أضف صفحة جديدة" (مثلاً About)

**① ملف جديد** `frontend/src/pages/About.jsx`:
```jsx
import React from "react";

/** Simple page that explains the project. */
export default function About() {
  return (
    <main className="container narrow">
      <section className="panel">
        <h1>About CarHelper</h1>
        <p>CarHelper helps drivers understand car problems and prices using AI.</p>
      </section>
    </main>
  );
}
```

**② في `frontend/src/App.js`:** مع باقي سطور `lazy`:
```jsx
const About = lazy(() => import("./pages/About"));
```
وداخل `<Routes>` جنب `/`:
```jsx
<Route path="/about" element={<About />} />
```

**③ زر في الشريط** في `frontend/src/components/Navbar.jsx`، تحت زر Home:
```jsx
<button onClick={() => navigate("/about")}>About</button>
```

> **لو طلب الصفحة تكون للمسجلين بس:** حط سطر الـ `Route` داخل مجموعة `<Route element={<ProtectedRoute />}>`.

---

## 7. "أضف زر / رابط في الشريط اللي فوق"

في `Navbar.jsx`، داخل `<nav>`:
```jsx
<button onClick={() => navigate("/repair")}>Repair</button>
```

**يظهر للمسجلين بس:** حطه داخل `{user ? ( <> ...هنا... </> ) : ...}`.

---

## 8. "أخفِ عنصر عن غير المسجلين"

أي صفحة فيها `const { user } = useApp();`. لفّ العنصر كذا:
```jsx
{user && <p>Welcome, {user.username}!</p>}
```

مثلاً في `Home.jsx`: أضف `import { useApp } from "../context/AppContext";`، وبعدها `const { user } = useApp();` داخل الدالة، وبعدين السطر اللي فوق تحت العنوان.

---

## 9. "أضف حقل جديد في فورم"

مثال: حقل **اللون** في Car Valuation (`pages/ResaleValueCalculator.jsx`).

① أضف القيمة في `useAiForm({...})`:
```jsx
color: "",
```

② أضف الحقل تحت حقل الممشى (Mileage):
```jsx
<input
  placeholder="Color"
  aria-label="Color"
  value={form.color}
  onChange={(e) => update("color", e.target.value)}
/>
```

> الحقل بيظهر وبيتخزّن في الفورم. عشان الباك إند يستخدمه، لازم تضيف `private String color;` مع getter و setter في `dto/ResaleValueRequest.java`، وتضيفه للـ prompt في الـ Strategy.

---

## 10. "كبّر / صغّر الخط"

| العنصر | الكلاس في `style.css` |
|---|---|
| عنوان الصفحة الرئيسية | `.hero-section h1` |
| عنوان كل صفحة خدمة | `.panel h1` |
| كروت الخدمات | `.service-card h3` |
| الأزرار | `.main-button` |

```css
.panel h1 {
  font-size: 40px;   /* كان 30px */
}
```

---

## 11. لو خرب شي ⚠️

| المشكلة | الحل |
|---|---|
| الصفحة صارت بيضا | شوف الخطأ في Terminal حق `npm start` أو في **Console** في المتصفح (`Cmd + Option + J`). غالباً قوس أو فاصلة ناقصة |
| تبي ترجع آخر تعديل | `Cmd + Z` في VS Code، واحفظ |
| الباك إند ما تغيّر | لازم `Ctrl + C` وتشغّله من جديد |
| `Port 8080 was already in use` | `pkill -f spring-boot:run` وبعدين شغّله |
| خرب كل شي | ارجع للنسخة الاحتياطية في `~/Desktop/CarHelper-backup` |

---

## 12. خطة التدريب

كل واحد ينفّذ هذي على جهازه ويحسب الوقت. الهدف أقل من 3 دقائق لكل وحدة:

- [ ] حرّك زر Submit لتحت
- [ ] غيّر لون الأزرار
- [ ] غيّر عنوان الصفحة الرئيسية بالعربي والإنجليزي
- [ ] عدّاد الزيارات (السريع)
- [ ] عدّاد الزيارات (الحقيقي)
- [ ] صفحة About مع زر في الشريط
- [ ] رسالة ترحيب تظهر للمسجلين بس
- [ ] حقل جديد في فورم

بعد كل تمرين ارجع للنسخة الأصلية (من النسخة الاحتياطية أو `Cmd + Z`).
