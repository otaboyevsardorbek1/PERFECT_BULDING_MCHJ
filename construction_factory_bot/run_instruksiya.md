# run_instruksiya.md — Tizimni to'liq ishga tushirish qo'llanmasi

**Loyiha:** Qurilish materiallari korxonasi boshqaruv tizimi
**Tarkibi:** Telegram bot (aiogram) + FastAPI backend + Node.js web frontend + mobil PWA + Event Worker
**Ma'lumotlar bazasi:** SQLite (default) yoki PostgreSQL

Ushbu hujjat tizimni **noldan to'liq ishga tushirish**ni ikki yo'l bilan ko'rsatadi:
**A) Docker** (tavsiya etiladi) va **B) lokal** (Docker'siz).

---

## 0. Tez boshlash (5 qadam, Docker)

```bash
cd construction_factory_bot

# 1) Sozlamalar faylini yaratish
cp .env.example .env

# 2) .env ni tahrirlash — kamida BOT_TOKEN va ADMIN_IDS ni to'ldiring
nano .env

# 3) Image yig'ish va ishga tushirish
docker compose up -d --build

# 4) Direktor parolini o'rnatish (web/mobil kirish uchun)
docker compose exec api python -m dashboard.auth set-password \
    --phone +998901234567 --password parol1234

# 5) Holatni tekshirish
docker compose ps
```

So'ng brauzerda:

| Manzil | Nima |
| :--- | :--- |
| `http://localhost:3000` | Desktop boshqaruv paneli |
| `http://localhost:3000/m/` | **Mobil ilova (PWA)** |
| `http://localhost:8000/docs` | API hujjati (Swagger) |
| `http://localhost:8000/health` | API salomatligi |

> **Port band bo'lsa** (8000 yoki 3000 allaqachon egallangan):
> ```bash
> API_PORT=8010 WEB_PORT=3001 docker compose up -d
> ```

---

## 1. Talablar

| Komponent | Versiya | Izoh |
| :--- | :--- | :--- |
| Docker + Compose | 24+ | **A variant** uchun |
| Python | 3.11 – 3.13 | **B variant** uchun (Docker ichida 3.11) |
| Node.js | 20.x yoki 22.x | **B variant** uchun |
| `docker compose` | v2 | `docker-compose` (v1) emas |

Docker o'rnatilganini tekshirish:

```bash
docker --version && docker compose version
```

---

## 2. `.env` faylini sozlash

`cp .env.example .env` dan so'ng **albatta** to'ldiriladigan qiymatlar:

| Kalit | Majburiy | Tavsif |
| :--- | :--- | :--- |
| `BOT_TOKEN` | ✅ | `@BotFather` dan olingan haqiqiy token (`1234:AA...`) |
| `ADMIN_IDS` | ✅ | Admin Telegram ID lari, vergul bilan: `111111,222222` |
| `API_SECRET_KEY` | ➖ | Bo'sh qolsa `.web_secret` faylida avtomatik yaratiladi |
| `WEB_ADMIN_PASSWORD` | ➖ | Berilsa, paroli yo'q adminlarga birinchi ishga tushishda o'rnatiladi |
| `USE_POSTGRESQL` | ➖ | `false` (SQLite) — default |
| `ALLOW_UNLINKED_ADMIN_BYPASS` | ➖ | Productionda **`false`** qoldiring |

> ⚠️ **Muhim:** namuna `BOT_TOKEN=1234567890:ABCDEF...` bilan bot **ishlamaydi**.
> Tizim endi buni aniqlab, tushunarli xabar bilan to'xtaydi:
> `❌ BOT_TOKEN hali namuna qiymat ... @BotFather dan haqiqiy token olib .env ga yozing.`

> ⚠️ **Inline izohlar:** `.env` da qiymatdan keyin `# izoh` yozilgan satrlar bor
> (masalan `BACKUP_UPLOAD=none  # none | telegram`). **Docker Compose** bunday
> izohlarni tozalaydi, ammo **`docker run --env-file .env`** tozalamaydi va qiymat
> buziladi. Shu sababli doim `docker compose` yoki `run.sh` dan foydalaning.

---

## 3. Variant A — Docker (tavsiya)

### 3.1 Ishga tushirish

```bash
cd construction_factory_bot
cp .env.example .env      # va tahrirlang
docker compose up -d --build
```

Ko'tariladigan xizmatlar:

| Xizmat | Vazifasi | Port |
| :--- | :--- | :--- |
| `api` | FastAPI REST API | `8000` → `API_PORT` |
| `web` | Node.js statik server + `/api` proxy | `3000` → `WEB_PORT` |
| `bot` | Telegram bot (aiogram, polling) | — |
| `event-worker` | CQRS read-model yangilash (har 5 daqiqa) | — |

### 3.2 Holat va loglar

```bash
docker compose ps                        # xizmatlar holati
docker compose logs -f api               # API loglari (jonli)
docker compose logs -f web               # web loglari
docker compose logs --tail=50 bot        # bot loglari
docker compose exec api curl -s localhost:8000/health   # health tekshiruv
```

`api` va `web` konteynerlari **healthy** bo'lishi kerak.
`bot` **restart loop** da bo'lsa — `.env` dagi `BOT_TOKEN` hali namuna.

### 3.3 To'xtatish / yangilash

```bash
docker compose down                      # to'xtatish (ma'lumotlar saqlanadi)
docker compose down -v                   # + volume'larni ham o'chirish (ehtiyot!)
docker compose up -d --build             # kodni yangilab qayta yig'ish
docker compose --profile chaos up chaos-runner   # chaos sinovlari
```

### 3.4 Zaxira (backup)

```bash
docker compose exec api python -c "
from utils.backup import create_backup
print(create_backup())
"
# yoki oddiy fayl nusxasi
cp database/construction.db backups/construction_$(date +%F).db
```

---

## 4. Variant B — Lokal (Docker'siz)

### 4.1 O'rnatish

```bash
cd construction_factory_bot

python3 -m venv venv
source venv/bin/activate            # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env                # va tahrirlang
```

### 4.2 Uchta terminalda ishga tushirish

```bash
# Terminal 1 — API (FastAPI)
python -m uvicorn dashboard.app:app --host 0.0.0.0 --port 8000

# Terminal 2 — Web (Node.js)
PORT=3000 PY_API_URL=http://127.0.0.1:8000 node web/server.js

# Terminal 3 — Telegram bot
python main.py
```

### 4.3 Yoki bitta buyruq bilan

```bash
./run.sh          # hammasini fonda ishga tushiradi (logs/ va pids/ ga yozadi)
./status.sh       # holatni ko'rsatadi
./stop.sh         # hammasini to'xtatadi
```

`run.sh` xizmatlarni fon rejimida ishga tushiradi:

| Xizmat | Log | PID |
| :--- | :--- | :--- |
| API | `logs/api.log` | `pids/api.pid` |
| Web | `logs/web.log` | `pids/web.pid` |
| Bot | `logs/bot.log` | `pids/bot.pid` |

> Port band bo'lsa: `API_PORT=8010 WEB_PORT=3001 ./run.sh`

---

## 5. Direktor parolini o'rnatish (web/mobil kirish uchun)

Web va mobil ilova **telefon + parol** bilan kiradi. Parolni CLI orqali o'rnating:

```bash
# Docker:
docker compose exec api python -m dashboard.auth set-password \
    --phone +998901234567 --password parol1234

# Lokal:
python -m dashboard.auth set-password \
    --phone +998901234567 --password parol1234
```

Mavjud foydalanuvchilar va parol holatini ko'rish:

```bash
docker compose exec api python -m dashboard.auth list-users
```

Natija namunasi:

```
Azizov Sardor   +998901234567   rol=direktor   parol:✅
Karimov Jasur   +998901234568   rol=ishchi     parol:❌ yo'q
```

---

## 6. Tekshirish (tez smoke-test)

```bash
# API sog'ligi
curl -s http://localhost:8000/health
# {"status":"ok","service":"qurilish-api","time":"..."}

# Web sog'ligi
curl -s http://localhost:3000/health
# {"status":"ok","node":true,"python_api":"http://api:8000",...}

# Login (token olish)
curl -s -X POST http://localhost:8000/api/login \
  -H 'Content-Type: application/json' \
  -d '{"phone":"+998901234567","password":"parol1234"}'
# {"token":"...","refresh_token":"...","user":{...}}

# Mobil konfiguratsiya (token kerak)
curl -s http://localhost:8000/api/mobile/bootstrap \
  -H "Authorization: Bearer <TOKEN>"

# Mobil bosh ekran
curl -s http://localhost:8000/api/mobile/home \
  -H "Authorization: Bearer <TOKEN>"

# Mobil ilova HTML
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/m/
```

---

## 7. Mobil ilova (PWA)

Mobil ilova **`/m/`** manzilida — desktop ilova bilan bir xil API'ni ishlatadi,
lekin o'z qobig'i, o'z service worker'i (`scope: /m/`) va offline rejimi bor.

### 7.1 Ochish

- Kompyuterda: `http://localhost:3000/m/`
- Telefonda (bir Wi-Fi tarmoqda): `http://<kompyuter-IP>:3000/m/`
  - IP ni bilib olish: `hostname -I`
  - ⚠️ Service worker (offline rejim) uchun HTTPS yoki `localhost` kerak.
    `http://192.168.x.x` da ilova ishlaydi, lekin SW/offline rejim brauzer
    tomonidan cheklanadi. Productionda HTTPS ishlatilsin.

### 7.2 O'rnatish (telefon ekraniga qo'shish)

- **Android/Chrome:** menyu → *“Ilovani o'rnatish”* yoki *“Ekranga qo'shish”*.
  Ilova ichida: **Profil → 📲 Ilovani o'rnatish**.
- **iOS/Safari:** *Ulashish* → *“Bosh ekranga qo'shish”*.

### 7.3 Rollar bo'yicha ekranlar (serverdan boshqariladi)

Ekranlar ro'yxati `config.ROLES` matritsasidan hisoblanadi — yangi rol qo'shilsa,
ilovani qayta yig'ish shart emas:

| Rol | Ekranlar |
| :--- | :--- |
| Direktor | Asosiy, Yetkazish, Ombor, Yig'ish, Sotuv, Mijozlar, Yoqilg'i, Profil |
| Omborchi | Asosiy, Ombor, Yig'ish, Profil |
| Yuklovchi | Asosiy, Ombor, Yig'ish, Profil |
| Haydovchi | Asosiy, Yetkazish, Ombor, Yig'ish, Yoqilg'i, Profil |
| Sotuvchi | Asosiy, Yetkazish, Ombor, Sotuv, Mijozlar, Profil |
| Kassir | Asosiy, Sotuv, Profil |
| Buxgalter | Asosiy, Ombor, Mijozlar, Yoqilg'i, Profil |
| Ishchi | Asosiy, Ombor, Profil |

### 7.4 Offline rejim

- Ilova qobig'i (HTML/CSS/JS) service worker keshlaydi.
- `bootstrap` va `home` javoblari `localStorage` da saqlanadi —
  tarmoq yo'q bo'lsa oxirgi ma'lumot ko'rsatiladi.
- Yozish so'rovlari uchun **navbat** (queue) mexanizmi tayyor
  (Profil → *Navbatdagi so'rovlar*); ulanish tiklanganda avtomatik yuboriladi.
- Offline holat yuqori panelda `offline` belgisi bilan ko'rsatiladi.

---

## 8. Testlarni ishga tushirish

```bash
# Lokal (venv ichida)
pytest                                  # pytest.ini bo'yicha (tests/ papkasi)
pytest -q                               # qisqa chiqish
pytest tests/test_api -q                # faqat API testlari
```

Docker image'ida `tests/` papkasi yo'q (`.dockerignore`), shuning uchun
testlar loyihani ulab ishga tushiriladi:

```bash
docker compose run --rm -v "$PWD:/app" api python -m pytest -q
```

> ✅ Testlar **vaqtinchalik bazada** ishlaydi (`conftest.py` `SQLITE_DB_PATH` ni
> `/tmp/construction_test.db` ga yo'naltiradi) va production
> `database/construction.db` ga **yozmaydi**.

Kutilgan natija (Python 3.11, Docker):

```
700 passed
```

---

## 9. Muammolarni bartaraf etish

| Alomat | Sabab | Yechim |
| :--- | :--- | :--- |
| `Bind for 0.0.0.0:8000 failed: port is already allocated` | 8000-port band | `API_PORT=8010 docker compose up -d` |
| `bot` “Restarting” holatida | `.env` dagi `BOT_TOKEN` namuna/bo'sh | `@BotFather` dan haqiqiy token |
| `AssertionError: jinja2 must be installed` | `jinja2` yo'q | `pip install -r requirements.txt` (endi kiritilgan) |
| `POST /login` → 400 | `python-multipart` yo'q | `pip install -r requirements.txt` |
| Login 401 “Telefon yoki parol noto'g'ri” | parol o'rnatilmagan | `python -m dashboard.auth set-password ...` |
| `/api/...` → 502 (web orqali) | API ishlamayapti | `docker compose ps`; `PY_API_URL` tekshirilsin |
| Mobil ilova offline ishlamaydi | `http://` (HTTPS emas) yoki `/m` (slashsiz) | HTTPS yoki `http://localhost` ishlatilsin; `/m/` (slash bilan) |
| Bot `Unauthorized` | token noto'g'ri | yangi token oling |
| `sqlite3.OperationalError: database is locked` | ko'p yozuv | qisqa muddat kutish yoki PostgreSQL'ga o'tish |
| Web 200 qaytaradi, lekin sahifa bo'sh | (eski xato) yo'q fayl uchun HTML berilardi | yangilangan `web/server.js` (endi 404) |

---

## 10. Ma'lumotlar xavfsizligi

- `.env`, `.web_secret`, `database/*.db` — **repo'ga qo'shilmaydi** va
  Docker image'iga tushmaydi (`.dockerignore`).
- Productionda `ALLOW_UNLINKED_ADMIN_BYPASS=false` bo'lsin.
- Zaxira: `docker compose exec api python -c "from utils.backup import create_backup; print(create_backup())"`
- PostgreSQL'ga o'tish: `.env` da `USE_POSTGRESQL=true` va `DB_*` larni to'ldiring.

---

## 11. Ushbu tekshiruvda topilgan va tuzatilgan xatolar

Quyidagi xatolar haqiqiy sinov davomida aniqlandi va tuzatildi
(batafsil: `TAHLIL.md`, 15-bo'lim).

### Backend / API
1. **Mobil API ulanmagan** — `dashboard/api_mobile.py` mavjud edi, lekin
   `dashboard/app.py` da `include_router` chaqirilmagani uchun `/api/mobile/*`
   har doim **404** qaytarardi.
2. **Router prefiksi noto'g'ri** — `APIRouter(prefix="/mobile")` da `/api`
   yo'q edi; endpoint `/mobile/bootstrap` bo'lardi.
3. **Mobil kartochkalar mantig'i xato** — `_home_cards` barcha kartochkalarni
   `reports` ruxsatiga bog'lagan edi: buxgalter mahsulot/xodim raqamlarini
   ko'rardi, ishchi esa noto'g'ri to'plam olardi. Endi har bir kartochka
   o'z moduli (`products`→`production`, `materials`→`warehouse`, ...) bo'yicha
   tekshiriladi; `warehouse_value` esa `see_cost` bilan qo'shimcha cheklangan.
4. **Yetkazish hisobi noto'g'ri maydon** — “Bugun yetkazildi”
   `Delivery.created_at` (yaratilgan vaqt) bo'yicha hisoblanardi;
   to'g'risi `delivered_at` (topshirilgan vaqt).
5. **Bot cheksiz crash-loop** — namuna `BOT_TOKEN` bilan Telegram
   `Unauthorized` berib, konteyner tushunarsiz traceback bilan qayta-qayta
   qayta ishga tushardi. Endi `validate_config()` erta aniqlab, aniq xabar
   yozadi va `exit(2)` qiladi.
6. **Token logga tushardi** — `main.py` `BOT_TOKEN[:10]` ni logga yozardi.
   Endi faqat “belgilangan / YO'Q” ko'rsatiladi.

### Node.js web server (`web/server.js`)
7. **Buzilgan URL serverni o'ldirardi** — `/%E0%A4%A` kabi noto'g'ri
   percent-encoding `decodeURIComponent` da exception berib, **butun Node.js
   jarayonini yiqitardi** (konteyner restart bo'lardi). Endi `try/catch` + 400.
8. **404 o'rniga 200 HTML** — mavjud bo'lmagan statik fayl (`/app.js`) so'ralganda
   `index.html` 200 bilan qaytardi; brauzer JS o'rniga HTML olib, keshlarni
   buzardi. Endi kengaytmali yo'l uchun **404**, fallback faqat SPA
   navigatsiyasi (kengaytmasiz yo'l) uchun.
9. **Path traversal himoyasi zaif** — `filePath.startsWith(PUBLIC_DIR)` qardosh
   papkani (`publicfoo/`) ham o'tkazardi. Endi `PUBLIC_DIR + path.sep` tekshiriladi.
10. **`.webmanifest` MIME yo'q** — PWA manifesti `application/octet-stream`
    bilan berilardi va brauzer uni **rad etardi**. Endi
    `application/manifest+json`.
11. **`/m` marshruti yo'q** — `/m` desktop `index.html` ni ko'rsatardi.
12. **Offline rejim ishlamasdi** — `/m` (slashsiz) URL service worker scope
    `/m/` ichiga tushmaydi, shu sababli SW sahifani boshqarmaydi va offline
    navigatsiya ishlamaydi. Endi `/m` → **301** `/m/` ga yo'naltiriladi va
    SW qo'shimcha ravishda bir marta boshqaruvni oladi.
13. **Umumiy xato ushlagich yo'q** — so'rov ishloviga `try/catch` qo'shildi;
    endi kutilmagan xato serverni yiqitmaydi.

### Docker / infra
14. **Portni sozlab bo'lmasdi** — `docker-compose.yml` da `ports: "8000:8000"`
    qattiq yozilgan edi, override fayl esa `ports` ro'yxatini **birlashtiradi**
    (almashtirmaydi), natijada 8000 baribir band bo'lardi. Endi
    `"${API_PORT:-8000}:8000"` va `"${WEB_PORT:-3000}:3000"`.
15. **`event-worker` komandasi parse xatosi** — `command:` ikki qo'shtirnoqli
    satr ichida `\'` noto'g'ri escape qilgan edi; blok skalar (`|`) ga
    o'girilgan (avvalgi bosqichda tuzatilgan).

### Testlar va yordamchi skriptlar
16. **Testlar production bazasiga yozardi** — `TEST_MODE=true` faqat
    rate-limit'ni o'chirar, bazani almashtirmasdi. `dashboard.app` import
    qilinishi bilan `get_db` haqiqiy `database/construction.db` ga ulanar, va
    TestClient orqali yaratilgan yozuvlar production bazada qolib ketardi.
    Bazada **9 ta “Test Employee” yozuvi** aniqlandi. Endi `conftest.py`
    `SQLITE_DB_PATH` ni `/tmp/construction_test.db` ga yo'naltiradi.
    ⚠️ Mavjud 9 ta test yozuvini tozalash:
    ```bash
    cp database/construction.db /tmp/construction.db.bak   # avval zaxira!
    docker compose exec api python -c "
    from database.models import SessionLocal, Employee
    db = SessionLocal()
    n = db.query(Employee).filter(Employee.full_name.like('%Test%')).delete(synchronize_session=False)
    db.commit(); print('o\'chirildi:', n)
    "
    ```
17. **`run.sh` / `status.sh` / `stop.sh` ishlamasdi** — `run.sh`
    `construction_factory_bot/requirements.txt` (papka ikki marta) yo'lini
    ko'rsatar, backend'ni **Flask/gunicorn** deb 5000-portda ishga tushirar edi
    (aslida `dashboard/app.py` — **FastAPI/ASGI**, 8000-port), `.env` ni
    `export $(grep ... | xargs)` bilan o'qib bo'shliqli qiymatlarni buzardi.
    Uchala skript qayta yozildi va haqiqiy arxitekturaga moslandi.

---

## 12. Xizmatlar va portlar — qisqa jadval

| Xizmat | Port | Texnologiya | Ishga tushirish |
| :--- | :--- | :--- | :--- |
| API | 8000 | FastAPI + uvicorn | `python -m uvicorn dashboard.app:app --port 8000` |
| Web (desktop + `/m`) | 3000 | Node.js (`web/server.js`) | `node web/server.js` |
| Telegram bot | — | aiogram | `python main.py` |
| Event worker | — | Python (loop) | compose xizmati |
| PostgreSQL | 5432 | ixtiyoriy | `USE_POSTGRESQL=true` |