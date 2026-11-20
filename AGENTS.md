## Asosiy Tizim Ma'lumotlari (Core System Information)

*   **Arxitektura:** Telegram Bot (aiogram), FastAPI (backend API), Node.js (Web Frontend). Database: SQLite (default) / PostgreSQL.
*   **Muhim Fayllar:**
    *   `construction_factory_bot.md`: To'liq texnik topshiriq.
    *   `construction_factory_bot/README.md`: Qo'llanma va API ro'yxati.
    *   `construction_factory_bot/TAHLIL.md`: Bosqichma-bosqich tahlil natijalari (changelog).
    *   `construction_factory_bot/config.py`: Barcha sozlamalar va `.env` parametrlari.
    *   `construction_factory_bot/Dockerfile`: Docker konteyner konfiguratsiyasi.
    *   `construction_factory_bot/docker-compose.yml`: API, Web, Bot va Event Worker xizmatlari.

## Ishga Tushirish (Getting Started)

*   **Lokal (Python backend + bot):**
    ```bash
    cd construction_factory_bot
    python -m venv venv && source venv/bin/activate
    pip install -r requirements.txt
    cp .env.example .env # BOT_TOKEN, ADMIN_IDS, API_SECRET_KEY ni to'ldirish
    python -m uvicorn dashboard.app:app --host 0.0.0.0 --port 8000 &
    python main.py
    ```
*   **Web frontend (Node.js):**
    ```bash
    cd construction_factory_bot/web
    PORT=3000 PY_API_URL=http://127.0.0.1:8000 node server.js
    ```
    (Brauzerda: `http://localhost:3000`)
*   **Docker (barchasi birdan):**
    ```bash
    cd construction_factory_bot
    cp .env.example .env # BOT_TOKEN, ADMIN_IDS, API_SECRET_KEY ni to'ldirish
    docker-compose up -d --build
    ```

## Parollar va Xavfsizlik (Passwords & Security)

*   **Direktor paroli o'rnatish (CLI):**
    ```bash
    python -m dashboard.auth set-password --phone +998901234567 --password parol1234
    ```
*   `WEB_ADMIN_PASSWORD` `.env` orqali admin parolini o'rnatadi.
*   `ADMIN_IDS` ga kiritilgan adminlar uchun `ALLOW_UNLINKED_ADMIN_BYPASS` flag `true` bo'lsa, /login qilmasdan ishlashi mumkin. **Productionda `false` qoldirish tavsiya etiladi.**
*   **2FA (Google Authenticator) mavjud.** `/2fa` buyrug'i orqali yoqish/o'chirish.
*   `mask_customer_dict` mijoz ma'lumotlarini rol bo'yicha yashiradi.

## Testlash (Testing)

*   **Barcha testlarni ishga tushirish:**
    ```bash
    cd construction_factory_bot
    pytest
    ```
*   Testlar soni `TAHLIL.md` da 674, `AGENTS.md` da esa ~700 deb berilgan. Taxminan 700 ta test bor.

## Muhim Qoidalar (Important Notes)

*   **Versiyalar:** Python 3.11 (CI, Docker), Python 3.12-3.13 (venv). Node.js v20.x.
*   **Schema migratsiyasi:** `upgrade_schema()` yangi jadvallar (`create_all`) va ustunlar (`EXTRA_COLUMNS`)ni qo'shadi. Ma'lumotlar yo'qolmaydi.
*   **Tannarx ko'rinishi:** `CostVisibilityMiddleware` va `ROLES` konfiguratsiyasi `see_cost=False` bo'lgan rollar uchun tannarxni yashiradi.
*   **Qarz SMS eslatmalari, sekin sotiladigan zaxira, avtomatik backup** `utils/notifications.py` ichidagi `notification_background_task()` orqali bitta loopda ishlaydi.
*   `shablon_info/` runtime qismi emas (ChatGPT eksporti).
*   `chaos-runner` xizmati `chaos` profile bilan ishga tushiriladi (`docker compose --profile chaos up chaos-runner`).
*   `event-worker` CQRS read modelsni yangilaydi (har 5 daqiqada).
*   `STRICT_STOCK_CHECK` omborda qoldiqdan ortiq sotishni cheklaydi.
*   `RETURN_PERIOD_DAYS` qaytarish muddati 7 kun.
*   **Tranzaksiya kodi:** Har bir sotuv/qaytarish/ombor harakatiga 16 xonali unikal kod beriladi. `GET /api/documents/lookup?code=...` orqali topish mumkin.
*   `pip install pytest-timeout` talab qilinmaydi, chunki `requirements.txt`da mavjud.
*   `pandas>=2.2.0` va `Pillow>=12.0.0` Python 3.13 uchun talab qilinadi.
