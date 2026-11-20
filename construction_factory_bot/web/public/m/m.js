/*
 * Qurilish CRM — Mobil PWA (/m) mijozi
 *
 * Poydevor (TZ 11-D): login + 2FA, rol bo'yicha ekranlar, offline navbat.
 * Ekranlar ro'yxati serverdan keladi (`/api/mobile/bootstrap`) — config.ROLES
 * yagona manba bo'lib qoladi, ilovani qayta yig'ish shart emas.
 *
 * Desktop ilova bilan bir xil API ishlatiladi (/api/login, /api/refresh,
 * /api/logout). Tokenlar alohida kalitlarda (mb_*) saqlanadi — shu sababli
 * bitta brauzerda ham desktop, ham mobil sessiya mustaqil ishlaydi.
 */
(() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const API = "/api";

  /* ---------- Holat ---------- */
  let TOKEN = localStorage.getItem("mb_token") || "";
  let REFRESH = localStorage.getItem("mb_refresh") || "";
  let ME = null;
  let BOOT = null;              // bootstrap javobi
  let HOME = null;              // home javobi
  let ACTIVE = "home";
  let deferredInstall = null;   // beforeinstallprompt hodisasi
  let splashTimer = null;

  const QUEUE_KEY = "mb_queue";

  /* ---------- Yordamchilar ---------- */
  function toast(msg, ms = 2200) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add("hidden"), ms);
  }

  function show(view) {
    ["#splash", "#login-view", "#otp-view", "#app-view"].forEach((s) => $(s).classList.add("hidden"));
    if (view) $(view).classList.remove("hidden");
  }

  function setLoading(btn, on) {
    btn.classList.toggle("loading", !!on);
    btn.disabled = !!on;
  }

  /* ---------- Offline navbat (keyingi modullar uchun poydevor) ---------- */
  // Yozish so'rovlari tarmoq bo'lmaganda navbatga tushadi va ulanish
  // tiklanganda avtomatik yuboriladi. Hozircha faqat poydevor: hech qanday
  // modul hali navbatga yozmaydi, lekin mexanizm tayyor va profilda ko'rinadi.
  function queueRead() {
    try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]") || []; }
    catch { return []; }
  }

  function queueWrite(items) {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(items.slice(-50)));
  }

  function enqueue(path, method, body) {
    const q = queueRead();
    q.push({ path, method, body, at: new Date().toISOString() });
    queueWrite(q);
    updateNetBadge();
  }

  async function flushQueue() {
    const q = queueRead();
    if (!q.length || !navigator.onLine) return;
    const rest = [];
    for (const item of q) {
      try {
        const res = await fetch(API + item.path, {
          method: item.method || "POST",
          headers: authHeaders(),
          body: item.body ? JSON.stringify(item.body) : undefined,
        });
        if (!res.ok && res.status !== 401) rest.push(item); // keyinroq qayta urinamiz
      } catch {
        rest.push(item); // tarmoq yana uzildi
      }
    }
    queueWrite(rest);
    if (q.length !== rest.length) toast(`${q.length - rest.length} ta so'rov yuborildi`);
    updateNetBadge();
  }

  /* ---------- Sessiya / token ---------- */
  function saveTokens(t, r) {
    TOKEN = t || "";
    REFRESH = r || "";
    if (t) localStorage.setItem("mb_token", t); else localStorage.removeItem("mb_token");
    if (r) localStorage.setItem("mb_refresh", r); else localStorage.removeItem("mb_refresh");
  }

  function clearSession() {
    saveTokens("", "");
    ME = null; BOOT = null; HOME = null;
    // Boshqa foydalanuvchi kirmasligi uchun keshlangan ma'lumotni ham tozalaymiz
    ["mb_boot", "mb_home", "mb_sync_at"].forEach((k) => localStorage.removeItem(k));
  }

  function authHeaders(extra) {
    const h = { "Content-Type": "application/json", ...(extra || {}) };
    if (TOKEN) h["Authorization"] = "Bearer " + TOKEN;
    return h;
  }

  async function tryRefresh() {
    if (!REFRESH) return false;
    try {
      const res = await fetch(API + "/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: REFRESH }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body || !body.token) return false;
      saveTokens(body.token, body.refresh_token);
      ME = body.user;
      return true;
    } catch { return false; }
  }

  async function api(path, options = {}, retried = false) {
    const res = await fetch(API + path, { ...options, headers: authHeaders(options.headers) });
    let body = null;
    try { body = await res.json(); } catch { /* bo'sh javob */ }
    if (res.status === 401 && !retried) {
      if (await tryRefresh()) return api(path, options, true);
      clearSession();
      showLogin("Sessiya tugadi. Qayta kiring.");
      throw new Error("401");
    }
    if (!res.ok) {
      const msg = (body && (body.error || body.detail)) || `HTTP ${res.status}`;
      throw new Error(typeof msg === "string" ? msg : JSON.stringify(msg));
    }
    return body;
  }

  /* ---------- Tarmoq indikatori ---------- */
  function updateNetBadge() {
    const badge = $("#net-badge");
    if (!badge) return;
    const pending = queueRead().length;
    if (!navigator.onLine) {
      badge.textContent = pending ? `offline · ${pending}` : "offline";
      badge.className = "m-badge";
    } else if (pending) {
      badge.textContent = `navbat · ${pending}`;
      badge.className = "m-badge online";
    } else {
      badge.className = "m-badge hidden";
    }
  }

  /* ================= LOGIN ================= */
  function showLogin(msg) {
    show("#login-view");
    const err = $("#login-error");
    if (msg) { err.textContent = msg; err.classList.remove("hidden"); }
    else err.classList.add("hidden");
  }

  async function doLogin(phone, password, otpCode) {
    const payload = { phone, password };
    if (otpCode) payload.otp_code = otpCode;
    const res = await fetch(API + "/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await res.json().catch(() => null);
    if (res.status === 428) return { otpRequired: true };
    if (!res.ok) {
      const msg = (body && (body.error || body.detail)) || `HTTP ${res.status}`;
      throw new Error(typeof msg === "string" ? msg : "Kirishda xatolik");
    }
    saveTokens(body.token, body.refresh_token);
    ME = body.user;
    await enterApp();
    return { ok: true };
  }

  /* ================= ILOVA ================= */
  async function enterApp() {
    show("#app-view");
    try {
      const [boot, home] = await Promise.all([
        api("/mobile/bootstrap"),
        api("/mobile/home"),
      ]);
      BOOT = boot;
      HOME = home;
      if (boot.user) ME = boot.user;
      // Offline rejim uchun oxirgi muvaffaqiyatli javobni saqlaymiz —
      // TZ: "offline rejimda katalog va buyurtma saqlaydi".
      localStorage.setItem("mb_boot", JSON.stringify(boot));
      localStorage.setItem("mb_home", JSON.stringify(home));
      localStorage.setItem("mb_sync_at", new Date().toISOString());
    } catch (e) {
      BOOT = BOOT || readCache("mb_boot") || {
        user: ME,
        role: ME && { key: ME.role, label: ME.role_label },
        screens: [
          { key: "home", label: "Asosiy", icon: "🏠", tab: true },
          { key: "profile", label: "Profil", icon: "👤", tab: true },
        ],
        app: { version: "—" },
      };
      HOME = HOME || readCache("mb_home") || { cards: [] };
      if (String(e.message) !== "401") {
        const at = localStorage.getItem("mb_sync_at");
        const when = at ? new Date(at).toLocaleString("uz-UZ") : "—";
        toast(`Oflayn: oxirgi ma'lumot ${when}`);
      }
    }
    renderTabs();
    render();
    updateNetBadge();
    flushQueue();
  }

  function readCache(key) {
    try { return JSON.parse(localStorage.getItem(key) || "null"); }
    catch { return null; }
  }

  function renderTabs() {
    const bar = $("#tabbar");
    bar.innerHTML = "";
    (BOOT.screens || []).filter((s) => s.tab).forEach((s) => {
      const b = document.createElement("button");
      b.className = "m-tab" + (s.key === ACTIVE ? " active" : "");
      b.dataset.screen = s.key;
      b.innerHTML = `<span class="m-tab-icon">${s.icon || "•"}</span><span>${s.label}</span>`;
      b.addEventListener("click", () => navigate(s.key));
      bar.appendChild(b);
    });
  }

  function screenMeta(key) {
    return (BOOT && BOOT.screens || []).find((s) => s.key === key) || { key, label: "—", icon: "•" };
  }

  function navigate(key) {
    ACTIVE = key;
    $("#btn-back").classList.toggle("hidden", key === "home" || key === "profile");
    renderTabs();
    render();
    $(".m-content").scrollTop = 0;
  }

  function render() {
    const meta = screenMeta(ACTIVE);
    $("#screen-title").textContent = meta.label;
    const role = (BOOT && BOOT.role && BOOT.role.label) || (ME && ME.role_label) || "—";
    $("#topbar-role").textContent = role;

    const host = $("#screen-host");
    if (ACTIVE === "home") return renderHome(host);
    if (ACTIVE === "profile") return renderProfile(host);
    return renderModule(host, meta);
  }

  function metricCard(card, screenKey) {
    const wide = String(card.value).length > 7 ? " wide" : "";
    const hint = card.hint ? `<span class="m-metric-hint">${card.hint}</span>` : "";
    const tappable = screenKey ? ` data-screen="${screenKey}"` : "";
    return `<div class="m-metric${wide}"${tappable}>
      <span class="m-metric-icon">${card.icon || "•"}</span>
      <span class="m-metric-value">${fmt(card.value)}</span>
      <span class="m-metric-label">${card.label}</span>
      ${hint}
    </div>`;
  }

  function fmt(v) {
    if (typeof v === "number") return v.toLocaleString("uz-UZ");
    return v == null ? "—" : String(v);
  }

  function renderHome(host) {
    const role = (BOOT && BOOT.role && BOOT.role.label) || "—";
    const cards = (HOME && HOME.cards) || [];
    if (!cards.length) {
      host.innerHTML = `<div class="m-empty">
        <div class="m-empty-icon">🗂️</div>
        <h2>Bugun uchun ma'lumot yo'q</h2>
        <p>${role} roli uchun ko'rsatiladigan kartochkalar hozircha bo'sh.</p>
      </div>`;
      return;
    }
    // Kartochka moduli uchun mobil ekran mavjud bo'lsa — bosilganda o'sha ekranga o'tadi.
    // Shu yo'l bilan tab'da ko'rinmaydigan modullar (yig'ish, mijozlar, yoqilg'i)
    // ham ochiladi.
    const screenKeys = new Set((BOOT.screens || []).map((s) => s.key));
    host.innerHTML = `
      <div class="m-section-title">Bugungi ko'rsatkichlar</div>
      <div class="m-cards">${cards.map((c) => metricCard(c, screenKeys.has(c.module) ? c.module : null)).join("")}</div>`;
    host.querySelectorAll(".m-metric[data-screen]").forEach((el) => {
      el.style.cursor = "pointer";
      el.addEventListener("click", () => navigate(el.dataset.screen));
    });
  }

  function renderModule(host, meta) {
    const cards = ((HOME && HOME.cards) || []).filter((c) => c.module === meta.key);
    const numbers = cards.length
      ? `<div class="m-section-title">Hozirgi holat</div>
         <div class="m-cards">${cards.map((c) => metricCard(c)).join("")}</div>`
      : "";
    host.innerHTML = `
      ${numbers}
      <div class="m-empty">
        <div class="m-empty-icon">${meta.icon || "•"}</div>
        <h2>${meta.label} moduli</h2>
        <p>Bu ekran poydevorga ulangan. To'liq funksiyalar (ma'lumotlar ro'yxati,
           amallar, skaner) keyingi bosqichda shu yerga qo'shiladi.</p>
      </div>`;
  }

  function renderProfile(host) {
    const u = (BOOT && BOOT.user) || ME || {};
    const pol = (BOOT && BOOT.session_policy) || {};
    const perms = u.permissions || {};
    const initial = (u.full_name || "?").trim().charAt(0).toUpperCase();
    const pending = queueRead().length;
    const mins = (s) => (s ? Math.round(s / 60) + " daqiqa" : "—");

    host.innerHTML = `
      <div class="m-card m-profile-head">
        <div class="m-avatar">${initial}</div>
        <div>
          <div class="m-profile-name">${u.full_name || "—"}</div>
          <div class="m-profile-role">${u.role_label || "—"}</div>
        </div>
      </div>

      <div class="m-section-title">Hisob</div>
      <div class="m-list">
        <div class="m-row"><span class="m-row-key">Telefon</span><span class="m-row-val">${u.phone || "—"}</span></div>
        <div class="m-row"><span class="m-row-key">2FA</span><span class="m-row-val">${u.two_fa_enabled ? "Yoqilgan" : "O'chirilgan"}</span></div>
        <div class="m-row"><span class="m-row-key">Tannarxni ko'rish</span><span class="m-row-val">${perms.see_cost ? "Ha" : "Yo'q"}</span></div>
        <div class="m-row"><span class="m-row-key">Chegirma chegarasi</span><span class="m-row-val">${perms.discount_limit != null ? perms.discount_limit + "%" : "—"}</span></div>
      </div>

      <div class="m-section-title">Sessiya</div>
      <div class="m-list">
        <div class="m-row"><span class="m-row-key">Token amal muddati</span><span class="m-row-val">${mins(pol.access_ttl_seconds)}</span></div>
        <div class="m-row"><span class="m-row-key">Harakatsizlik chegarasi</span><span class="m-row-val">${mins(pol.idle_timeout_seconds)}</span></div>
        <div class="m-row"><span class="m-row-key">Tarmoq</span><span class="m-row-val">${navigator.onLine ? "Onlayn" : "Oflayn"}</span></div>
        <div class="m-row"><span class="m-row-key">Navbatdagi so'rovlar</span><span class="m-row-val">${pending}</span></div>
        <div class="m-row"><span class="m-row-key">Ilova versiyasi</span><span class="m-row-val">${(BOOT && BOOT.app && BOOT.app.version) || "—"}</span></div>
      </div>

      <div class="m-section-title">Amallar</div>
      <div class="m-list">
        <button class="m-row tappable" id="row-install"><span class="m-row-key">📲 Ilovani o'rnatish</span><span class="m-row-val">${deferredInstall ? "Mavjud" : "—"}</span></button>
        <button class="m-row tappable" id="row-flush"><span class="m-row-key">🔄 Navbatni yuborish</span><span class="m-row-val">${pending}</span></button>
        <button class="m-row tappable" id="row-refresh"><span class="m-row-key">↻ Ma'lumotlarni yangilash</span><span class="m-row-val">›</span></button>
        <button class="m-row tappable danger" id="row-logout"><span class="m-row-key">🔓 Hisobdan chiqish</span><span class="m-row-val">›</span></button>
      </div>`;

    $("#row-install").addEventListener("click", onInstall);
    $("#row-flush").addEventListener("click", async () => { await flushQueue(); render(); });
    $("#row-refresh").addEventListener("click", () => refresh().then(render));
    $("#row-logout").addEventListener("click", () => confirmLogout());
  }

  /* ---------- Amallar ---------- */
  async function refresh() {
    try {
      const [boot, home] = await Promise.all([api("/mobile/bootstrap"), api("/mobile/home")]);
      BOOT = boot; HOME = home;
      if (boot.user) ME = boot.user;
      toast("Yangilandi");
    } catch (e) {
      toast("Yangilanmadi: " + e.message);
    }
  }

  function onInstall() {
    if (deferredInstall) {
      deferredInstall.prompt();
      deferredInstall.userChoice.then(() => { deferredInstall = null; });
    } else {
      toast("Brauzer menyusidan «Ekranga qo'shish» ni tanlang");
    }
  }

  function confirmLogout() {
    const m = $("#modal");
    m.classList.remove("hidden");
    $("#modal-ok").onclick = async () => {
      m.classList.add("hidden");
      try {
        await fetch(API + "/logout", {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({ refresh_token: REFRESH }),
        });
      } catch { /* tarmoq bo'lmasa ham lokal sessiyani tozalaymiz */ }
      clearSession();
      ACTIVE = "home";
      showLogin();
    };
    $("#modal-cancel").onclick = () => m.classList.add("hidden");
  }

  /* ================= SPLASH ================= */
  function hideSplash() {
    const sp = $("#splash");
    if (!sp || sp.classList.contains("hidden")) return;
    sp.classList.add("fade");
    setTimeout(() => { sp.classList.add("hidden"); sp.setAttribute("aria-hidden", "true"); }, 380);
  }

  /* ================= ISHGA TUSHIRISH ================= */
  function registerSw() {
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("/m/sw.js", { scope: "/m/" }).then(() => {
        // Birinchi o'rnatishda sahifa hali SW tomonidan boshqarilmaydi, shu
        // sababli offline navigatsiya ishlamaydi. `clients.claim()` dan keyin
        // bir marta qayta yuklaymiz — shundan keyin offline rejim to'liq ishlaydi.
        navigator.serviceWorker.ready.then(() => {
          if (!navigator.serviceWorker.controller && !sessionStorage.getItem("mb_sw_reloaded")) {
            sessionStorage.setItem("mb_sw_reloaded", "1");
            location.reload();
          }
        });
      }).catch(() => {});
    }
  }

  async function boot() {
    registerSw();
    window.addEventListener("online", () => { updateNetBadge(); flushQueue(); toast("Onlayn"); });
    window.addEventListener("offline", () => { updateNetBadge(); toast("Offlayn rejim"); });
    window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredInstall = e; });

    $("#login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = $("#login-submit");
      setLoading(btn, true);
      $("#login-error").classList.add("hidden");
      try {
        const r = await doLogin($("#login-phone").value.trim(), $("#login-password").value);
        if (r && r.otpRequired) {
          show("#otp-view");
          $("#otp-error").classList.add("hidden");
          $("#otp-code").focus();
        }
      } catch (err) {
        showLogin(err.message);
      } finally {
        setLoading(btn, false);
      }
    });

    $("#otp-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = $("#otp-submit");
      setLoading(btn, true);
      $("#otp-error").classList.add("hidden");
      try {
        await doLogin($("#login-phone").value.trim(), $("#login-password").value, $("#otp-code").value.trim());
      } catch (err) {
        const el = $("#otp-error");
        el.textContent = err.message; el.classList.remove("hidden");
      } finally {
        setLoading(btn, false);
      }
    });

    $("#otp-back").addEventListener("click", () => showLogin());
    $("#btn-refresh").addEventListener("click", () => refresh().then(render));
    $("#btn-back").addEventListener("click", () => navigate("home"));
    $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") $("#modal").classList.add("hidden"); });

    updateNetBadge();

    // Sessiya bor bo'lsa to'g'ridan-to'g'ri ilovaga, aks holda login ekraniga
    if (TOKEN) {
      await enterApp();
    } else {
      showLogin();
    }
    hideSplash();
    // Xavfsizlik uchun: splash har qanday holatda ham yopiladi
    setTimeout(hideSplash, 5000);
  }

  document.addEventListener("DOMContentLoaded", boot);
})();