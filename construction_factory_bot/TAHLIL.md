# 🏗️ TIZIM TAHLILI VA YANGILASH HISOBOTI

> Sanalar: 2026-09-04 (v5.5 yangilanishi: 2026-09-18)
> Asos: `construction_factory_bot.txt` (9 457 qatorlik to'liq texnik topshiriq)
> Natija: **674 ta test o'tdi** (v5.5: 648 + 26 yangi), tizim hatolarsiz ishga tushadi

---

## 1. 📊 Mavjud tizim tahlili (TZ bilan solishtirish)

### 1.1 Nima ishlab chiqilgan (v3.0 asosida)

| TZ moduli | Bot | API | Web UI | Holat |
| :--- | :-: | :-: | :-: | :--- |
| Mahsulot katalogi + o'lchov birliklari konvertatsiyasi | ✅ | ✅ | ✅ | Ishlamoqda |
| Ta'minot va qabul qilish (sifat nazorati akti, kamomad) | ✅ | ✅ | ✅ | Ishlamoqda |
| Rezervatsiya (2–24 soat, avto-yechish) | ✅ | ✅ | ✅ | Ishlamoqda |
| Omborlararo ko'chirish + inventarizatsiya | ✅ | ✅ | ✅ | Ishlamoqda |
| Sotuv (nasiya, chegirma, aralash to'lov) | ✅ | — | ✅ | Ishlamoqda |
| Qaytarish akti (pul/almashtirish/bonus) | ✅ | ✅ | — | Ishlamoqda |
| Yetkazib berish + GPS kuzatuv (haydovchi) | ✅ | ✅ | — | Ishlamoqda |
| CRM (mijoz kartasi, qarz FIFO, ballar) | ✅ | ✅ | ✅ | Ishlamoqda |
| Moliya: P&L, soliq kalkulyatori, qarz hisobotlari | ✅ | ✅ | ✅ | Ishlamoqda |
| Ishlab chiqarish + sifat nazorati (QC) | ✅ | ✅ | — | Ishlamoqda |
| Smena (kassa) — ochish/yopish, naqd farq | ✅ | ✅ | — | Ishlamoqda |
| Ommaviy web-do'kon (catalog + savat + checkout) | — | ✅ | ✅ | Ishlamoqda |
| Click/Payme onlayn to'lovlar | — | ✅ | — | Ishlamoqda |
| Qarz SMS eslatmalari (3/7/14/30 kun) | ✅ (avto) | — | — | Ishlamoqda |
| Sekin sotiladigan zaxira ogohlantirishi | ✅ (avto) | — | — | Ishlamoqda |
| Avtomatik backup + bulutga yuklash + shifrlash | ✅ | ✅ | ✅ | Ishlamoqda |
| Rollar matritsasi (direktor…ishchi) | ✅ | ✅ | ✅ | Ishlamoqda |
| Web auth (parol, refresh token, parolni tiklash) | — | ✅ | ✅ | Ishlamoqda |

### 1.2 TZ dagi muhim mezonlar bilan moslik

| TZ talabi | Holat |
| :--- | :--- |
| "Sotuvchi tannarxni ko'ra olmaydi" (see_cost) | ✅ Server tomonda kesiladi (CostVisibilityMiddleware) |
| "Omborchi narxlarni ko'ra olmaydi" | ✅ Rol matritsasi (omborchi see_cost=false) |
| "Katta chegirma — direktor tasdig'i" (ikki bosqichli tasdiq) | ⚠️ Qisman: limit bor, endi direktor ogohlantirishi qo'shildi |
| "Mijoz triaji — Oltin/Kumush/Bronza" | ❌ → ✅ Yangi qo'shildi |
| "O'xshash mahsulot taklifi (bu g'ishtga mos sement)" | ❌ → ✅ Yangi qo'shildi |
| "Har kuni ertalab direktor kunlik digesti" | ⚠️ → ✅ Boyitildi (qarz, kechikkan, zaxira bilan) |
| "Har bir operatsiyaga unikal tranzaksiya kodi" | ✅ Document raqamlari (INV-/PO-/SQC-…) |
| "Xatomni o'chirilmaydigan tarzda saqlash" | ✅ WarehouseTransaction + SystemLog audit |
| "Qaytarish — 7 kun qoidasi" | ✅ RETURN_PERIOD_DAYS=7 |
| "Sodiqlik ballari faqat olingan pulga" | ✅ Har 100 000 so'm = 1 ball |

---

## 2. 🐞 Topilgan va tuzatilgan xatolar

Testlar o'tayotgan bo'lsa ham, **bot ishga tushishini buzadigan 2 ta kritik xato** bor edi:

### 2.1 `handlers/cash_shift.py` — SyntaxError (kritik)
- **Muammo:** 104-qatorda f-string ichida noto'g'ri qochirilgan apostrof — `'🔴 Ochiq smena yo\\'q'`
- **Natija:** `main.py` botni ishga tushirganda `from handlers.cash_shift import …` import'ida **yiqilardi**.
- **Sabab:** Testlar faqat `crud`/API qatlamini sinagan, handler faylini import qilmagan.
- **Yechim:** Qatordan noto'g'ri qochirish olib tashlandi (f-string ichida o'zgaruvchiga o'tkazildi).

### 2.2 `utils/notifications.py` — NameError: `func` (runtime)
- **Muammo:** `check_delivery_notifications`, `send_daily_report`, `send_monthly_report` funksiyalarida `func.date`/`func.sum` ishlatilgan, lekin `from sqlalchemy import func` **modul darajasida import qilinmagan** (faqat bitta funksiya ichida local import bor edi).
- **Natija:** Rejali hisobot/digest chaqirilganda `NameError` berardi.
- **Yechim:** `func` importi modul darajasiga ko'chirildi, ortiqcha local import olib tashlandi.

### 2.3 Boshqa tekshiruvlar
- ✅ Barcha 41 ta modul import qilindi — xato yo'q
- ✅ `py_compile` — barcha fayllar sintaksis toza
- ✅ Node.js `server.js` va `app.js` — sintaksis toza, server HTTP 200 qaytaradi
- ✅ FastAPI — barcha marshrutlar ro'yxatda, auth qatlami ishlaydi (401 -> login)

---

## 3. ✨ Yangi qo'shilgan funksiyalar (TZ asosida)

### 3.1 🏅 Mijoz triaji — Oltin / Kumush / Bronza (TZ: CRM bo'limi)
- **Logika:** jami xarid >= 50 mln so'm → Oltin; >= 10 mln → Kumush; qolganlar — Bronza.
- **Qoidalar:** qarz xaridning 50% dan oshsa daraja pasayadi; muddati o'tgan qarzi bo'lsa — Bronza.
- **Chegaralar .env orqali:** `CUSTOMER_TIER_GOLD_THRESHOLD`, `CUSTOMER_TIER_SILVER_THRESHOLD`
- **Kirish nuqtalari:**
  - Bot: mijoz kartasida toifa, CRM statistikada segmentatsiya
  - API: `GET /api/customers/segmentation` (yangilangan `customer_to_dict` da `tier`/`tier_label`)
  - Web: CRM sahifasida rangli toifa badge'lari + segmentatsiya paneli
- **Fayllar:** `database/crud.py`, `handlers/customers.py`, `dashboard/api_v3.py`, `web/public/app.js`, `web/public/style.css`

### 3.2 💡 O'xshash mahsulot taklifi (TZ: "bu g'ishtga mos sement va armatura")
- **Logika:** bir xil kategoriya + faol + omborda qoldig'i bor mahsulotlar; kategoriya bo'sh bo'lsa — narxi yaqin mahsulotlar.
- **Kirish nuqtalari:**
  - Bot: sotuvda mahsulot tanlanganda inline tugmalar bilan taklif (almashtirish yoki asosiy bilan davom etish)
  - API: `GET /api/products/{id}/related`
- **Fayllar:** `database/crud.py`, `handlers/sales.py`, `dashboard/api_v3.py`

### 3.3 🚨 Katta chegirma — direktor ogohlantirishi (TZ: ikki bosqichli tasdiq)
- Rol limitidan ortiq chegirma berishga urinish endi:
  1) sotuvni bloklaydi (avvalgi qoida),
  2) direktor(lar)ga Telegram ogohlantirishi yuboradi,
  3) `SystemLog` audit'ga yozadi ("Chegirma limitidan oshish urinishi").
- **Fayl:** `handlers/sales.py`

### 3.4 📊 Direktor kunlik digesti boyitildi (TZ: "har kuni ertalab 8:00")
Endi kundalik hisobot quyidagilarni o'z ichiga oladi:
- Sotuvlar soni, daromad, nasiyaga sotilgan qism
- Eng ko'p sotilgan mahsulot
- Kechiktirilgan nasiya qarzlari (sotuvlar soni, jami summa, mijozlar)
- Past zaxira (xom ashyo + tugagan mahsulotlar)
- Bugun tugashi kerak bo'lgan ishlab chiqarish buyurtmalari
- **Fayl:** `utils/notifications.py`

---

## 4. 🧪 Test natijalari

| Ko'rsatkich | Qiymat |
| :--- | :--- |
| Avval | 515 passed |
| Yangi testlar | +15 (mijoz triaji, o'xshash mahsulot, API endpointlar) |
| Hozir | **530 passed** |

Yangi test fayli: `tests/test_database/test_customer_tier.py` (13 test) + `tests/test_api/test_api_v3.py` (+2 test)

---

## 5. 🚀 Ishga tushirish (o'zgarmagan)

```bash
# 1) Backend + Bot
pip install -r requirements.txt
cp .env.example .env   # BOT_TOKEN, ADMIN_IDS kiriting
python -m uvicorn dashboard.app:app --port 8000   # REST API
python main.py                                     # Telegram bot

# 2) Web frontend (Node.js, zero-dependency)
cd web && PORT=3000 PY_API_URL=http://127.0.0.1:8000 node server.js
# Brauzer: http://localhost:3000
```

## 6. ✅ Keyingi qadamlar — bajarildi (v4.1)

| Qadam | Holat | Qayerda |
| :--- | :--- | :--- |
| **Rate limiting** | ✅ Bajarildi | `dashboard/app.py` RateLimitMiddleware (IP+yo'l bo'yicha, login uchun 10/min) |
| **Xodim avans hisoboti** | ✅ Bajarildi | `models.ExpenseReport`, `crud.create_expense_report`, bot + `/api/expenses/*` + Web UI |
| **Yoqilg'i nazorati** | ✅ Bajarildi | `models.FuelLog`, `crud.get_fuel_efficiency` (L/100km, me'yor tekshiruvi), bot + `/api/fuel/*` + Web UI |
| **Picking list / yig'ish varaqasi** | ✅ Bajarildi | `models.PickingList`, bot + `/api/picking/*` + Web UI (sektor bilan) |
| **Docker + CI/CD** | ✅ Bajarildi | `Dockerfile`, `docker-compose.yml` (api/web/bot), `.github/workflows/ci.yml` (pytest + Node + build) |
| **Shubhali harakat detektori** | ✅ Bajarildi | `models.SuspiciousActivity` + `/api/security/*` + Web UI |
| **Sotuvchilar reytingi** | ✅ Bajarildi | `crud.get_seller_ratings` + `/api/sellers/ratings` + Web UI |
| **Xodim ish vaqti** | ✅ Bajarildi | `handlers/employees.py` (kirish/chiqish, overtime) |
| **Web UI (operatsion modullar)** | ✅ Bajarildi | `web/public/index.html` + `app.js` — 5 ta yangi sahifa |

---

## 6.1 🔮 v5.5 — TZ 3.9–3.12: AI tahlil, IoT sensorlar, audit log, feature flags

> To'liq qayta audit natijasi: TZ 3-bo'limning **3.9–3.12** qismlari hujjatda
> "roadmap" sifatida qolgan edi — endi API + Web UI darajasida amalga oshirildi.

| TZ talabi | Nima qo'shildi | Qayerda |
| :--- | :--- | :--- |
| **Sotuv prognozi** (3.9) | Trend + mavsumiylik + hafta omilli 7/30 kunlik prognoz, ishonch % | `crud_v55.sales_forecast`, `/api/ai/sales-forecast`, web "🔮 AI tahlil" |
| **Mijoz segmentatsiyasi** (3.9) | 5 klaster (VIP/Sodiqlangan/Potentsial/Xavfli qarzdor/Uzoq kelmagan) + marketing tavsiyalari | `crud_v55.customer_segments`, `/api/ai/customer-segments` |
| **Dinamik narxlash** (3.9) | Qoldiq vs kunlik talab → ±3–5% narx tavsiyasi (direktor tasdig'i) | `crud_v55.dynamic_pricing_suggestion`, `/api/ai/dynamic-pricing` |
| **Mijozga tavsiya** (3.9) | O'xshash mijozlar (Jaccard) collaborative filtering | `crud_v55.recommend_products_for_customer`, `/api/ai/recommend/{id}` |
| **Yetkazib berish ETA** (3.9) | Mashina + haydovchi tajribasi + mavsumiy omil bilan ETA | `crud_v55.delivery_eta`, `/api/ai/delivery-eta` |
| **IoT sensorlar** (3.10) | Harorat/namlik/vazn o'lchovlari; me'yor buzilsa alert + audit; `sensor_readings` jadvali | `crud_v55.add_sensor_reading`, `/api/sensors`, web "📡 IoT sensorlar" |
| **Audit log** (3.11) | SystemLog asosida filtrlanadigan append-only jurnal (module/action) | `crud_v55.audit_log`, `/api/audit-log`, web "🕰️ Audit log" |
| **Feature flags** (3.12) | CRUD + foizli rollout + xatoda avto-o'chirish; `feature_flags` jadvali; `utils/feature_flags.py` keshli tekshiruv | `/api/feature-flags`, web "🚩 Feature flags" |

**Natija:** 674 ta test o'tdi (648 + 26 yangi `tests/test_api/test_v55.py`).
Eski DB avtomatik migratsiya qilinadi (2 yangi jadval, ma'lumot o'chirilmaydi).

## 7. 📊 v4.0/4.1 natijalari

- **568 ta test o'tdi** (v4 bot-auth testlari bilan birga)
- Bot: `/login`, `/sessiya`, `/logout`, `/parol` — sessiya 5–30 daqiqa, tugaganda barcha darajalar bekor
- Web: qisqa muddatli access token + refresh (sliding) + idle timeout + logout revoke
- Operatsion modullar endi bot, API va Web dashboard'da bir xil ishlaydi
- Docker + GitHub Actions CI loyihaga qo'shildi

---

## 8. 🔢 v4.2 — 2FA: Google Authenticator (TZ: "Direktor va kassir uchun")

| Qadam | Holat | Qayerda |
| :--- | :--- | :--- |
| **TOTP yadro (RFC 6238)** | ✅ Bajarildi | `utils/totp.py` — secret, kod, tekshirish (±30s oyna), otpauth URI, QR (qrcode) |
| **DB ustunlari** | ✅ Bajarildi | `Employee.otp_secret`/`otp_enabled` + `EXTRA_COLUMNS` migratsiyasi |
| **Bot `/2fa`** | ✅ Bajarildi | Yoqish: QR rasm + secret, kod bilan tasdiqlash; o'chirish: joriy kod talab |
| **Bot `/login`** | ✅ Bajarildi | 2FA yoqilgan xodim paroldan keyin `waiting_otp` bosqichida kod kiritadi |
| **Web `/login`** | ✅ Bajarildi | Parol -> `issue_2fa_pending_token` (5 daq) -> otp formasi -> sessiya |
| **API `/api/login`** | ✅ Bajarildi | 2FA yoqilgan bo'lsa `otp_code` talab (kodsiz 428, noto'g'ri 401) |
| **API `/api/auth/2fa/*`** | ✅ Bajarildi | `setup` (secret+QR), `enable`, `disable` — kod bilan; `/api/me` da `two_fa_enabled` |
| **Web UI** | ✅ Bajarildi | Login'da 2-bosqich forma; Xavfsizlik sahifasida yoqish/o'chirish (QR modal) |
| **Testlar** | ✅ Bajarildi | `tests/test_api/test_2fa.py` — 14 test (TOTP + API + web login) |

**Natija: 582 ta test o'tdi** (568 + 14 yangi).

---

## 9. 🔍 v5 — Spec'ning REST API ro'yxati va qolgan funksiyalar to'liq tekshirildi

> Audit: `construction_factory_bot.md` (9 457 qator) ning barcha funksional bo'limlari
> kod bilan solishtirildi; **etishmayotgan REST API endpointlari, narx tarixi,
> web UI sahifalari va PWA qo'shildi.**

### 9.1 Yangi qo'shilgan qismlar

| Modul | Nima qo'shildi | Qayerda |
| :--- | :--- | :--- |
| **REST API (spec 2-bo'lim)** | `dashboard/api_v5.py` — spec'ga mos 70+ endpoint | `/api/*` |
| **Narx tarixi (TZ: "Sana bo'yicha")** | `ProductPriceHistory` jadvali, `record_price_change`, API + bot "💱 Narx tarixi" | `models`, `crud_v5`, `api_v5`, `handlers/warehouse` |
| **Omborlar (Warehouses CRUD)** | `Warehouse` jadvali + GET/POST/PUT `/api/warehouses` | `models`, `crud_v5`, `api_v5` |
| **Web UI — 6 ta yangi sahifa** | 💰 Sotuv (POS), 🏭 Ishlab chiqarish, 🚚 Yetkazib berish, ↩️ Qaytarish, 💵 Smena, 🛒 Do'kon buyurtmalari | `web/public/app_v5.js` |
| **PWA (TZ: Mobil versiya)** | `manifest.json` + `sw.js` (offline rejim, network-first) | `web/public/` |

### 9.2 Spec API ro'yxati bo'yicha holat

| Spec endpoint guruhi | Holat |
| :--- | :--- |
| Auth (`/api/auth/login|logout|refresh|profile|register|verify-2fa`) | ✅ `api_v5` |
| Users (CRUD + status + parol) | ✅ `api_v5` |
| Products (CRUD, search, import, price→tarix, stock, low-stock, top-selling) | ✅ `api_v5` |
| Categories (CRUD) | ✅ `api_v5` |
| Customers (update, credit, debtors, orders) | ✅ `api_v5` |
| Orders (sotuv yaratish, status, reserve, cancel) | ✅ `api_v5` |
| Payments (list, create, daily) | ✅ `api_v5` |
| Inventory (list, product, adjust, history) | ✅ `api_v5` |
| Deliveries (imzo/signature) | ✅ `api_v5` |
| Reports (daily/weekly/monthly/yearly/PL/debt/top-customers/category/export) | ✅ `api_v5` |
| Suppliers (update, purchases) | ✅ `api_v5` |
| Production (list, create, status) | ✅ `api_v5` |
| Warehouses (CRUD) | ✅ `api_v5` |

### 9.3 Natija

- **603 ta test o'tdi** (582 + 21 yangi `tests/test_api/test_api_v5.py`)
- Barcha modullar import toza, `node --check` toza
- Router tartibi: `api_v5` avval ro'yxatdan o'tadi — literal yo'llar
  (`/customers/debtors`, `/orders/sales`, `/inventory/history`) parametrli
  yo'llardan ustun turadi
- `CostVisibilityMiddleware` tannarx maydonlarini `see_cost=False` rollar uchun
  kesishda davom etadi (yangi endpointlarda ham)

### 9.4 Roadmap (spec'ning tashqi infratuzilma qismlari)

Spec'dagi quyidagi bo'limlar bulut infratuzilmasi (K8s, Terraform, Helm,
ArgoCD, Istio, OPA, monitoring stack) uchun namunaviy kodlar — ular mahalliy
SQLite/PostgreSQL tizimiga tegishli emas va `PROJECT_GUIDE.md` "Kelajak"
ro'yxatida saqlanadi. Ularni talab qilsangiz, alohida loyiha sifatida ishlab
berish mumkin.

## 10. 🔖 v5.1 — Qolgan TZ bo'shliqlari: Tranzaksiya kodi, avans fotosi, mijoz shifrlash

> Qayta to'liq audit: `construction_factory_bot.md` ning "20+ nozik holat"
> (A–H bo'limlari) va yakuniy tekshiruv ro'yxatlari kod bilan solishtirildi;
> uchta aniq bo'shliq yopildi.

| TZ talabi | Nima qo'shildi | Qayerda |
| :--- | :--- | :--- |
| **Tranzaksiya kodi** (A-bo'lim: "Har bir operatsiyaga unikal 16 xonali kod") | `transaction_code` (16 xonali, YYMMDD+10 raqam) `sales`, `return_acts`, `warehouse_transactions` jadvallarida; yangi qatorlarda avtomatik, eski qatorlarga `upgrade_schema` backfill; bot cheki va qaytarish aktida ko'rinadi | `models`, `utils/transaction_codes.py` |
| **Hujjatni kod orqali topish** ("soliqchilar tekshiruvida 1 daqiqada") | `GET /api/documents/lookup?code=...` — sotuv/qaytarish/ombor harakatini topadi; web POS'da "🔍 Hujjat izlash" kartasi | `api_v5`, `app_v5.js` |
| **Avans hisoboti fotosurati** (A-bo'lim: "fotosurat bilan yuklaydi") | `ExpenseReport.photo_path` ustuni; bot'da ixtiyoriy rasm qadami (Telegram'dan yuklab saqlaydi), direktor "🖼 rasmi" tugmasi orqali ko'radi | `models`, `handlers/operations.py` |
| **Mijozlar ma'lumotlari shifrlash** (F-bo'lim: "sotuvchi faqat ism va qarzni ko'radi") | `mask_customer_dict` — direktor/haydovchi to'liq; qolgan rollar: telefon maskalanadi (`+998 ** *** ** 45`), manzil/izoh yashiriladi (server tomonda) | `auth.py`, `api_v3`, `api_v5` |

### 10.1 Natija

- **613 ta test o'tdi** (603 + 10 yangi `tests/test_api/test_v51.py`)
- Barcha modullar import toza, `node --check` toza
- Tranzaksiya kodi bot chekida (`🔖 Tranzaksiya`), qaytarish aktida va
  web POS'da ko'rinadi; API orqali `orders` javoblarida ham bor
- Bot'da avans hisoboti endi ixtiyoriy chek fotosuratini qabul qiladi
  (direktor tasdiqlashdan oldin ko'radi)

### 10.2 Eslatma

- Web API orqali `POST /api/expenses` foto yuborish uchun mo'ljallanmagan
  (web'da yuklash UI yo'q) — foto oqimi Telegram bot orqali ishlaydi.
- Bot'dagi sotuvchilar mijoz telefonini ko'rishda davom etadi (mijoz bilan
  bevosita aloqa uchun zarur); shifrlash web/API qatlamida qo'llanadi.

## 11. 🆕 v5.2 — Spec yangi 3-bo'limi: mijoz narxlari, min_stock, partiya

> Remote'da `construction_factory_bot.md` yangilandi (+638 qator): boshida
> yangi "📦 3. FUNKSIONAL MODULLAR (BATAFSIL)" (3.1–3.15) va oxirida bulut
> infratuzilmasi (HPA, cost optimization). Yangi bo'lim kod bilan
> solishtirildi — funksional bo'shliqlar qo'shildi, AI/IoT/cloud qismlari
> roadmap'ga yozildi.

| TZ talabi (3-bo'lim) | Nima qo'shildi | Qayerda |
| :--- | :--- | :--- |
| **Maxsus mijoz narxlari** (3.1) | Yangi `customer_prices` jadvali; `GET/PUT/DELETE /api/customers/{id}/prices`; sotuvda `unit_price` berilmasa maxsus narx avtomatik qo'llanadi | `models`, `crud_v5`, `api_v5` |
| **Minimal zaxira** (3.1) | `Product.min_stock` ustuni; `product_to_dict`'da ko'rinadi; `GET /api/products/low-stock` har mahsulotning o'z chegarasini ishlatadi | `models`, `api_v5` |
| **Partiya va sertifikat** (3.2) | `RawMaterial.batch_number/certificate_number/expiry_date`; qabul aktida (`create_supplier_delivery`) avtomatik yoziladi, API javobida va bot aktida ko'rinadi | `models`, `crud`, `api_v3`, `handlers/suppliers.py` |

### 11.1 Natija

- **621 ta test o'tdi** (613 + 8 yangi `tests/test_api/test_v52.py`)
- Barcha modullar import toza
- Eski DB avtomatik migratsiya qilinadi (ustunlar + yangi `customer_prices` jadvali)

## 12. 🚗 v5.3 — Qolgan TZ bo'shliqlari: Transport, max_stock, what-if, amal muddati, smena kalendari, ochiq operatsiyalar, trening

> Qayta to'liq audit: `construction_factory_bot.md` (10 085 qator) ning
> "16 ta kelajak bo'limi" (Gen AI, Edge, Blockchain, AR/VR, Biometrik,
> Avtonom, Kvant, Self-healing, DID, Carbon, Voice, Predictive, Digital
> Twins, Low-code, Kripto, ESG) DAN TASHQARI barcha bo'limlari kod bilan
> solishtirildi; oxirgi aniqlangan 7 ta bo'shliq yopildi.

| TZ talabi | Nima qo'shildi | Qayerda |
| :--- | :--- | :--- |
| **Transport vositalari** (ERD: `vehicles` jadvali — raqam, haydovchi, sig'im, yoqilg'i turi) | Yangi `vehicles` jadvali + CRUD (`GET/POST/PUT/DELETE /api/vehicles`); `fuel_logs.vehicle_id` va `deliveries.vehicle_id` bog'lanishlari; bot'da "🚗 Transport" menyusi (direktor qo'shadi, haydovchi ko'radi) + web "🚗 Transport" sahifasi | `models`, `crud_v5`, `api_v53`, `handlers/training.py`, `app_v5.js` |
| **Ortiqcha zaxira** (ERD: `max_stock`; "Rangli ombor xaritasi") | `Product.max_stock` ustuni; `GET /api/products/over-stock` (chegaradan oshganlar); `GET /api/warehouses/fill-levels` — yashil/sariq/qizil to'liqlik darajasi | `models`, `crud_v5`, `api_v53`, `app_v5.js` |
| **"Nima bo'lsa?" tahlili** (E-bo'lim: narx 5% tushsa sotuv qanchaga oshadi) | `GET /api/analytics/what-if` (price_down/price_up/discount, o'tgan 90 kun asosida konservativ prognoz); bot "🤔 Nima bo'lsa?" + web sahifa | `crud_v5`, `api_v53`, `handlers/training.py`, `app_v5.js` |
| **Amal muddati eslatmasi** (3.1/3.2: amal qilish muddati) | `GET /api/inventory/expiring?days=30` — yaqinlashgan/o'tgan xom ashyolar; bot "⏳ Amal muddati" + web sahifa | `crud_v5`, `api_v53`, `handlers/training.py`, `app_v5.js` |
| **Xodimlar smenasi kalendari** (E-bo'lim) | `GET /api/work-schedule?month=YYYY-MM` — kunlar/soatlar/qo'shimcha vaqt/ta'til; bot "📅 Smena kalendari" + web sahifa | `crud_v5`, `api_v53`, `handlers/training.py`, `app_v5.js` |
| **Xodim ishdan ketmoqchi — ochiq operatsiyalar** (H-bo'lim) | `GET /api/employees/{id}/open-operations` — tugallanmagan nasiya, faol yetkazib berish, ochiq yig'ish varaqalari, jarayondagi ishlab chiqarish, ochiq kassa smenasi | `crud_v5`, `api_v53` |
| **Trening simulyatori** ("Eng muhim taklif": 15 daqiqalik interaktiv trening, sertifikat) | Bot'da "🎓 Trening" — 4 mavzu (sotuv, ombor, yetkazib berish, xavfsizlik), har birida 3 savol, izohlar va yakunda SERTIFIKAT xabari | `handlers/training.py`, `main_menu.py` |

### 12.1 Natija

- **636 ta test o'tdi** (621 + 15 yangi `tests/test_api/test_v53.py`) — regressiya yo'q
- Barcha modullar import toza, `node --check` toza
- Eski DB avtomatik migratsiya qilinadi: `vehicles` jadvali, `products.max_stock`,
  `fuel_logs.vehicle_id`, `deliveries.vehicle_id`
- Rol matritsasiga yangi modullar kiritildi: `vehicles` (direktor/haydovchi),
  `schedule` (direktor), `analytics` (direktor/buxgalter), `training` (barcha)

## 13. 🚚 v5.4 — Yetkazib berishda transport vositasi tanlash

> TZ ERD: `deliveries.vehicle_id` — haydovchi va menejer mashina tanlaydi.

| Qism | Nima qo'shildi | Qayerda |
| :--- | :--- | :--- |
| `crud_v54` | `create_delivery_with_vehicle` (topshiriq + faol mashina), `set_delivery_vehicle` (haydovchi GPS boshlashda tanlaydi), `delivery_with_vehicle_dict` (API javobiga `vehicle_id`/`vehicle_number`) | `database/crud_v54.py` |
| API | `POST /api/deliveries` `vehicle_id` qabul qiladi (noto'g'ri/faol bo'lmagan mashina → 400); `GET /api/deliveries` javobida mashina ko'rinadi | `api_v3.py` |
| Bot | Menejer: haydovchi → mashina tanlash qadami ("🚫 Mashinasiz" ham bor); Haydovchi: GPS boshlashda mashina tayinlanmagan bo'lsa, o'zi tanlaydi; topshiriq matnida "🚛 Mashina" qatori | `handlers/delivery.py` |
| Web | Yangi topshiriq formasida "🚛 Transport vositasi" select; jadvalda mashina ustuni | `app_v5.js` |

### 13.1 Natija

- **648 ta test o'tdi** (636 + 12 yangi: `test_delivery_vehicle.py` 9 ta,
  `test_v53.py`'ga qo'shilgan 3 ta API test) — regressiya yo'q
- Barcha modullar import toza, `node --check` toza

### 12.2 Roadmap (funksional emas — arxitektura takliflari)

Spec'dagi "16 ta kelajak bo'limi" (Gen AI, Edge, Blockchain, AR/VR, biometrik,
avtonom dronlar, kvant xavfsizligi, self-healing, DID, carbon, voice commerce,
predictive analytics, digital twins, low-code, kripto, ESG) va bulut qismlari
(K8s, Terraform, Helm, ArgoCD, Istio, OPA, monitoring) — infratuzilma/strategiya
tavsiyalari; ular `PROJECT_GUIDE.md` "Kelajak" ro'yxatida saqlanadi.

### 11.2 Roadmap (funksional emas — arxitektura takliflari)

Yangi 3-bo'limning 3.9–3.15 qismlari (AI/ML bashoratlar, IoT sensorlar,
Event Sourcing/CQRS, Feature Flags, ChatOps, SLO, Multi-Cloud) va oxirgi
bulut bo'limlari (HPA, Spot/Reserved) — mavjud tizim uchun infratuzilma/
strategiya tavsiyalari; ular `PROJECT_GUIDE.md` "Kelajak" ro'yxatida saqlanadi.
Hozirgi tizimda 3.9'ning talab bashorati/narx optimizatsiyasi qismi allaqachon
`handlers/ai_predict.py` + `utils/ai_prediction.py` orqali mavjud.
---

## 13. Web frontend: 3D splash, landing va production sozlamalari

**Sana:** 2026-11-01

### 13.1 3D yuklanish ekrani (yangi)

- `web/public/splash.css` — sof CSS 3D (`transform-style: preserve-3d`) blueprint
  kub animatsiyasi. Tashqi kutubxona yo'q, offline (PWA) rejimda ham ishlaydi.
  `prefers-reduced-motion` hurmat qilinadi.
- `web/public/splash.js` — interfeys tayyor bo'lganda splash'ni yumshoq yashiradi:
  minimal ko'rsatish 900 ms, maksimal kutish 7 s (backend javob bermasa ham
  foydalanuvchi login ekranini ko'radi). Splash DOM'dan butunlay olib tashlanadi.

### 13.2 Landing (login ekrani)

- `index.html` — `#login-view` ichiga `.login-shell` + `.login-hero` qo'shildi:
  3D kub, sarlavha, tavsif va modul chiplari. 860 px dan tor ekranda hero
  yashiriladi, forma to'liq kenglikda qoladi.

### 13.3 Tuzatilgan xatolar

- **`.hidden` global qoidasi yo'q edi.** `style.css` da faqat `.modal.hidden`,
  `.toast.hidden`, `.login-view.hidden`, `.form-error.hidden` bor edi.
  Natijada `#otp-form`, `#reset-view`, `#user-chip`, `#btn-logout`
  (ular `class="hidden"` bilan boshlanadi) doim ko'rinib turardi.
  Endi `.hidden { display: none !important; }` global qoidasi qo'shildi.
- `.btn-link` uslubi yo'q edi — "Parolni unutdingizmi?" tugmasi brauzerning
  standart (sariq) ko'rinishida chiqardi. Endi brend rangida.
- `index.html` da `viewport` meta ikki marta takrorlangan edi — olib tashlandi.

### 13.4 `web/server.js` production sozlamalari

- **ETag + 304** (`If-None-Match`) — takroriy yuklashda trafik tejaydi.
- **gzip** (`zlib`) — matnli fayllar uchun; `app.js` 71 KB dan ~17.6 KB ga tushdi.
- **Xavfsizlik headerlari:** `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`.
- **Cache-Control:** HTML — `no-cache`, CSS/JS — `max-age=0, must-revalidate`
  (fayl nomlarida hash yo'q, shuning uchun tez yangilanish muhim).
- SPA fallback va path-traversal himoyasi saqlab qolindi.

### 13.5 Service Worker

- `sw.js`: `CACHE_NAME` `v1` -> `v2`, `SHELL` ro'yxatiga `splash.css`,
  `splash.js` qo'shildi (aks holda offline rejimda splash uslubsiz ko'rinardi).

### 13.6 Tekshiruv

- `node --check` — `server.js`, `splash.js`, `sw.js` toza.
- `chromium --headless` bilan tekshirildi: splash 350 ms da ko'rinadi,
  ~1 s da yashiriladi, JS konsol xatosi yo'q.
- Desktop (1400x900) va mobil (390x844) skrinshotlar tekshirildi.
- `curl` tekshiruvi: `/`, `/index.html`, `/splash.css`, `/splash.js`,
  `/style.css`, `/app.js`, `/shop.html`, `/health` — hammasi 200;
  gzip `Content-Encoding: gzip`, ETag bilan 304 ishlaydi.

---

## 14. Deploy va mobil ko'rinish tuzatishlari

### 14.1 `docker-compose.yml` — YAML sintaksis xatosi (compose umuman ishlamasdi)

- `event-worker` xizmatining `command:` qismi ikki qatorli `"..."` (double-quoted
  YAML skalari) sifatida yozilgan edi. Unda `logger.info('Read model\'lar ...')`
  ichidagi `\'` — YAML uchun **noto'g'ri escape**. Shu sababli
  `docker compose ps` / `up` `yaml: line 108: could not find expected ':'`
  xatosi bilan to'xtardi.
- Qo'shimcha muammo: double-quoted skalarda YAML qatorlarni probelga buklaydi,
  ya'ni escape tuzatilganda ham Python kodi bitta qatorga aylanib sintaksis
  xato berardi.
- Yechim: `command: |` blok skalari (qatorlar saqlanadi), apostrof muammosi yo'q.
  Tekshirildi: `docker compose config` toza, `event-worker` konteynerda ishlaydi
  (`Read modellar yangilandi` logi).

### 14.2 `requirements.txt` — `jinja2` yo'q edi (API konteyneri crash-loop)

- `dashboard/app.py` `Jinja2Templates` ishlatadi, lekin `jinja2` requirements'da
  yo'q edi. Natijada `api` konteyneri ishga tushishda yiqilardi:
  `AssertionError: jinja2 must be installed to use Jinja2Templates`.
- `jinja2==3.1.6` qo'shildi. Image ichidagi barcha third-party importlar
  tekshirildi: `jinja2`, `multipart`, `itsdangerous` yo'q edi.
- **`python-multipart` ham yetishmasdi:** `POST /login` (dashboard/app.py) va
  `POST /api/payments/click` (dashboard/payments.py) `await request.form()`
  ishlatadi; kutubxonasiz bu chaqiruv xato beradi va `/login` **har doim 400**
  qaytaradi (xato `except Exception` ichida yutiladi). `python-multipart==0.0.6`
  qo'shildi.
- `itsdangerous` ishlatilmaydi (`SessionMiddleware` yo'q), shuning uchun
  qo'shilmadi.
- Testlar uchun: `httpx==0.27.2` (FastAPI `TestClient`). Usiz
  `pytest` 17 ta modulni yig'a olmay yiqilardi.

### 14.3 Mobil dashboard — sidebar siqilib ko'rinmas bo'lib qolardi

- `.sidebar` da `flex-shrink` cheklovi yo'q edi: flex konteynerda 250px dan
  ~24px gacha siqilib, menyu butunlay ko'rinmay qolardi.
- Desktop: `flex: 0 0 250px` (siqilmaydi).
- `max-width: 900px`: sidebar **gorizontal navigatsiya paneliga** aylanadi
  (brand + scroll bo'ladigan nav + footer), `.main` `max-width: 100%`.
  Ilgari `font-size: 0` bilan matn ham, emoji ham o'chib ketardi.
- `max-width: 640px`: topbar ustun ko'rinishida, `#api-status` yashiriladi
  (telefonda joy egallamasin), kartochkalar bir ustunda.

### 14.4 Login oynasi matni

- Landing'da foydalanuvchiga qaratilmagan ichki ko'rsatma
  (`python -m dashboard.auth set-password`) olib tashlandi; o'rniga
  "Kirish faqat korxona xodimlari uchun..." matni.

### 14.5 Tekshiruv (real login bilan)

- `+998901234567` xodimi uchun parol hujjatlashtirilgan CLI orqali o'rnatildi:
  `python -m dashboard.auth set-password --phone +998901234567 --password parol1234`
  (rol: direktor).
- Headless Chromium (CDP) bilan: noto'g'ri parol -> "Telefon yoki parol
  noto'g'ri"; to'g'ri parol -> login yashiriladi, dashboard ma'lumotlari
  (9 mahsulot, 17 xom ashyo, 12 xodim, 56 015 000 so'm ombor qiymati),
  user-chip "Azizov Sardor · 👑 Direktor", token saqlanadi, reload'dan keyin
  sessiya saqlanadi, konsol xatosi yo'q.
- Mobil 390x844: gorizontal nav, `scrollWidth == 390` (gorizontal scroll yo'q),
  kartochkalar bir ustunda. Planshet 768x900 va desktop 1440x900 tekshirildi.

### 14.6 Docker konteynerlarida tekshiruv

- `docker compose build` -> `construction-factory-bot:latest` muvaffaqiyatli.
- `api` konteyneri **healthy**, `web` **healthy**, `event-worker` ishlayapti
  (`Read modellar yangilandi`), `bot` handlerlarni ro'yxatdan o'tkazadi.
- `web` konteyneridagi `/health`: `python_api` bilan aloqa bor.
- Konteyner orqali real login: `POST /api/login` -> 200,
  `Azizov Sardor | direktor`.
- Headless Chromium (konteyner stack, port 3000): splash 350 ms da ko'rinadi,
  1 s da yashiriladi; login -> dashboard (3 blok, kartochkalar, user-chip),
  token saqlanadi; mobil 390x844 da gorizontal scroll yo'q; konsol xatosi yo'q.
- gzip + ETag + xavfsizlik headerlari konteynerda ham ishlaydi.

### 14.7 Testlar va eski HTML login

- `requirements.txt` ga qo'shildi: `jinja2==3.1.6`, `python-multipart==0.0.6`,
  `httpx==0.27.2`. Usiz image ichida `pytest` 17 ta modulni yig'a olmasdi va
  `POST /login` har doim 400 qaytarardi.
- Image ichida (Python 3.11, barcha dependency'lar bilan) to'liq to'plam:
  **700 passed** (7 daqiqa 27 soniya). Kod regressiyasi yo'q.
- Konteynerda tekshirildi: `POST /login` (form) -> 303 va `web_token` cookie,
  `GET /` -> 200 ("Qurilish Korxonasi Dashboard"), SPA `POST /api/login` -> 200.

### 14.8 Ma'lum cheklovlar

- `bot` konteyneri `.env` dagi namuna `BOT_TOKEN` (1234567890...) bilan
  ishga tushadi va Telegram `Unauthorized` beradi — haqiqiy token kiritilishi kerak.
- Hostda 8000-portni boshqa jarayon egallagani uchun tekshiruv vaqtida API
  `8010:8000` mapping bilan ko'tarildi (konteynerlar ichida `api:8000` o'zgarmagan).

---

## 15. 🐞 Xatolar tahlili, mobil PWA va ishga tushirish qo'llanmasi

Ushbu bosqichda tizim qayta ko'zdan kechirildi: **17 ta xato** topilib tuzatildi,
mobil PWA poydevori (login + rol ekranlari) qurildi va to'liq ishga tushirish
qo'llanmasi (`run_instruksiya.md`) yozildi. Kod regressiyasi yo'q:
**700 passed** (Python 3.11, Docker image).

### 15.1 Backend / API

1. **Mobil API ulanmagan edi.** `dashboard/api_mobile.py` fayli mavjud bo'lsa-da
   `dashboard/app.py` da `include_router` chaqirilmagan → `/api/mobile/*`
   har doim **404**. Endi router `shop` routeridan keyin ro'yxatdan o'tadi.
2. **Router prefiksi noto'g'ri.** `APIRouter(prefix="/mobile")` da `/api` yo'q
   edi; endpoint `/mobile/bootstrap` bo'lardi. `/api/mobile` ga o'girildi.
3. **Mobil kartochkalar mantig'i xato.** `_home_cards` barcha kartochkalarni
   `reports` ruxsatiga bog'lagan edi: **buxgalter** (reports+warehouse, lekin
   production/employees yo'q) mahsulot va xodim raqamlarini ko'rar, **ishchi**
   esa noto'g'ri to'plam olardi. Endi har bir kartochka o'z moduli bo'yicha
   tekshiriladi; `warehouse_value` qo'shimcha `see_cost` bilan cheklangan.
   Tekshiruv (barcha 8 rol): direktor 9, sotuvchi 5, kassir 2, omborchi 3,
   haydovchi 4, buxgalter 3, ishchi 3, yuklovchi 3 kartochka.
4. **Yetkazish hisobida noto'g'ri maydon.** “Bugun yetkazildi”
   `Delivery.created_at` (yaratilgan vaqt) bo'yicha hisoblanardi — to'g'risi
   `delivered_at`.
5. **Bot cheksiz crash-loop.** Namuna `BOT_TOKEN` bilan Telegram
   `Unauthorized` berib, konteyner tushunarsiz traceback bilan qayta-qayta
   ishga tushardi. Endi `validate_config()` namuna/bo'sh tokenni erta aniqlab,
   aniq xabar yozadi va `exit(2)` qiladi.
6. **Token logga tushardi.** `main.py` `BOT_TOKEN[:10]` ni logga yozardi
   (sir oshkor). Endi faqat “belgilangan / YO'Q”.
7. **`/events/stats` 422 qaytarardi.** `api_v6.py` da `/events/{event_id}`
   (parametrli) `/events/stats` (literal) dan **oldin** ro'yxatdan o'tgan edi;
   “stats” `event_id` deb o'qilib `int_parsing` xatosi chiqardi. Frontend
   (`.catch(() => ({}))`) xatoni yutib, CQRS sahifasi bo'sh statistika
   ko'rsatardi. Literal yo'l yuqoriga ko'chirildi → endi 200 + haqiqiy ma'lumot
   (`total_events`, `event_types`, `aggregates`).

### 15.2 Node.js web server (`web/server.js`)

8. **Buzilgan URL serverni o'ldirardi.** `/%E0%A4%A` kabi noto'g'ri
   percent-encoding `decodeURIComponent` da exception berib butun Node.js
   jarayonini yiqitardi (konteyner `000` javob qaytarib restart bo'lardi).
   Endi `try/catch` → 400, plus so'rov ishlovida umumiy `try/catch`.
9. **404 o'rniga 200 HTML.** Mavjud bo'lmagan statik fayl (`/app.js`) so'ralganda
   `index.html` 200 bilan qaytardi — brauzer JS/CSS o'rniga HTML olib,
   keshlarni buzardi. Endi kengaytmali yo'l uchun **404**, fallback faqat
   kengaytmasiz SPA navigatsiyasi uchun.
10. **Path traversal himoyasi zaif.** `filePath.startsWith(PUBLIC_DIR)` qardosh
    papkani (`publicfoo/`) ham o'tkazardi. Endi `PUBLIC_DIR + path.sep`.
11. **`.webmanifest` MIME yo'q.** PWA manifesti `application/octet-stream`
    bilan berilardi va brauzer uni rad etardi. `application/manifest+json`.
12. **`/m` marshruti yo'q edi.** `/m` desktop `index.html` ni ko'rsatardi;
    endi `/m` → **301** `/m/`, `/m/*` → mobil qobiq (mavjud bo'lmasa 404).
13. **Offline rejim ishlamasdi.** `/m` (slashsiz) URL SW scope `/m/` ichiga
    tushmaydi → SW sahifani boshqarmaydi → offline navigatsiya ishlamaydi.
    301 redirect + SW `clients.claim()` dan keyin bir marta qayta yuklash bilan
    hal qilindi. Natija: offline holatda sahifa qayta yuklansa ham ilova
    qobig'i va **9 ta keshlangan kartochka** ko'rsatiladi.

### 15.3 Mobil PWA poydevori

`web/public/m/` — alohida scope va o'z service worker'i bilan:

- `index.html` — splash (3D kub), login, 2FA/OTP, ilova qobig'i, tab bar,
  modal, toast.
- `m.css` — desktop `style.css` bilan bir xil palitra; `env(safe-area-inset-*)`
  hisobga olingan; `prefers-reduced-motion` qo'llab-quvvatlanadi.
- `m.js` — auth (`mb_token`/`mb_refresh` — desktop sessiyasidan mustaqil),
  refresh, 2FA, server-driven ekranlar, offline navbat (`mb_queue`),
  `bootstrap`/`home` javoblarini keshlash (`mb_boot`/`mb_home`).
- `manifest.webmanifest` — `scope: /m/`, `display: standalone`, `portrait`.
- `sw.js` — scope `/m/`: app shell kesh-birinchi, navigatsiya tarmoq→kesh,
  `/api/*` hech qachon keshlanmaydi.

Backend: `GET /api/mobile/bootstrap` (ilova, foydalanuvchi, rol, ruxsat etilgan
ekranlar, feature flaglar, sessiya siyosati) va `GET /api/mobile/home`
(rolga mos kartochkalar).

### 15.4 Docker / infra

14. **Portni sozlab bo'lmasdi.** `docker-compose.yml` da `ports: "8000:8000"`
    qattiq yozilgan, override fayl esa `ports` ro'yxatini **birlashtiradi**
    (almashtirmaydi) — 8000 baribir band bo'lib qolardi. Endi
    `"${API_PORT:-8000}:8000"` va `"${WEB_PORT:-3000}:3000"`:
    `API_PORT=8010 docker compose up -d`.

### 15.5 Testlar va yordamchi skriptlar

15. **Testlar production bazasiga yozardi.** `TEST_MODE=true` faqat rate-limit'ni
    o'chirar, bazani almashtirmasdi — `dashboard.app` import qilinishi bilan
    `get_db` haqiqiy `database/construction.db` ga ulanardi va TestClient orqali
    yaratilgan yozuvlar production bazada qolib ketardi. Bazada **9 ta
    “Test Employee” yozuvi** topildi. Endi `tests/conftest.py` `config`
    import qilinishidan oldin `SQLITE_DB_PATH` ni
    `/tmp/construction_test.db` ga yo'naltiradi. Tekshirildi: haqiqiy papkada
    **217 test** ishlagach production baza o'zgarmadi (12 xodim / 9 test yozuv).
16. **`run.sh` / `status.sh` / `stop.sh` ishlamasdi.** `run.sh`
    `construction_factory_bot/requirements.txt` (papka ikki marta) yo'lini
    ko'rsatar, backend'ni **Flask/gunicorn** deb **5000**-portda ishga tushirar
    edi (aslida `dashboard/app.py` — **FastAPI/ASGI**, 8000), `.env` ni
    `export $(grep ... | xargs)` bilan o'qib bo'shliqli qiymatlarni buzardi.
    Uchala skript qayta yozildi (venv, `set -a`, uvicorn 8000, node 3000,
    PID/log fayllar, port bo'shatish).
17. **`favicon.ico` yo'q edi.** Brauzer 404 olardi. Brendga mos 32×32 ICO
    yaratildi (`web/public/favicon.ico`), `index.html` ga icon linklar
    qo'shildi, desktop SW keshiga kiritildi (`v2` → `v3`).

### 15.6 Tekshiruv natijalari (Docker stek)

- `api` **healthy** (8010→8000), `web` **healthy** (3000), `event-worker` up,
  `bot` aniq xabar bilan to'xtaydi (token kutilmoqda).
- `GET /m` → 301 → `/m/` → 200; barcha mobil fayllar to'g'ri MIME bilan.
- Headless Chromium (390×844, Docker stek): login → ilova, rol “👑 Direktor”,
  5 tab + kartochka bosib yig'ish/mijozlar/yoqilg'i ekranlariga o'tish,
  gorizontal scroll yo'q (`scrollWidth == clientWidth == 390`), profil ekrani,
  **offline qayta yuklashda 9 ta keshlangan kartochka**, konsol xatosi yo'q.
- Desktop (1280×900) 33 sahifaning barchasi bosib ko'rildi: 4xx/5xx yo'q
  (faqat `/favicon.ico` 404 edi — tuzatildi).
- `/api/events/stats` → 200 (avval 422).

### 15.7 Qolgan ma'lum cheklovlar

- `bot` haqiqiy `BOT_TOKEN` kutilmoqda (namuna token bilan ishlamaydi).
- Docker stekda port band bo'lsa `API_PORT`/`WEB_PORT` ishlatiladi.
- `docker run --env-file .env` inline izohlarni tozalamaydi (Compose tozalaydi) —
  doim `docker compose` ishlatilsin.
- Production DB da qolgan 9 ta “Test Employee” yozuvi hali o'chirilmagan
  (buyruq `run_instruksiya.md` 11-bo'limida).
