/*
 * 3D splash ekranini boshqarish.
 *
 * Vazifasi: interfeys tayyor bo'lguncha 3D yuklanish ekranini ko'rsatish,
 * so'ng yumshoq yashirish. Hech qanday kutubxonaga bog'liq emas.
 */
(function () {
  "use strict";

  var splash = document.getElementById("splash");
  if (!splash) return;

  var statusEl = document.getElementById("splash-status");
  var MIN_VISIBLE_MS = 900;   // juda tez "miltillash"ning oldini oladi
  var MAX_WAIT_MS = 7000;     // backend javob bermasa ham kirishga ruxsat
  var startedAt = Date.now();
  var hidden = false;

  var messages = [
    "Serverga ulanmoqda…",
    "Ma'lumotlar bazasi tekshirilmoqda…",
    "Interfeys yuklanmoqda…"
  ];
  var msgIndex = 0;

  function setStatus(text) {
    if (statusEl && text) statusEl.textContent = text;
  }

  var msgTimer = setInterval(function () {
    msgIndex = (msgIndex + 1) % messages.length;
    setStatus(messages[msgIndex]);
  }, 1400);

  /* Interfeys tayyorligini aniqlash:
     - login ekrani ko'rsatilgan (token yo'q), yoki
     - asosiy kontent yuklangan (".loading" yo'q). */
  function appIsReady() {
    var login = document.getElementById("login-view");
    if (login && !login.classList.contains("hidden")) return true;

    var content = document.getElementById("content");
    if (content && content.children.length > 0 && !content.querySelector(".loading")) {
      return true;
    }
    return false;
  }

  function hideSplash() {
    if (hidden) return;
    hidden = true;
    clearInterval(msgTimer);
    clearInterval(pollTimer);
    clearTimeout(deadlineTimer);

    setStatus("Tayyor");
    splash.classList.add("splash-hide");

    setTimeout(function () {
      if (splash && splash.parentNode) splash.parentNode.removeChild(splash);
    }, 500);
  }

  function tryHide() {
    if (Date.now() - startedAt < MIN_VISIBLE_MS) {
      setTimeout(tryHide, MIN_VISIBLE_MS - (Date.now() - startedAt));
      return;
    }
    hideSplash();
  }

  var pollTimer = setInterval(function () {
    if (appIsReady()) tryHide();
  }, 120);

  var deadlineTimer = setTimeout(hideSplash, MAX_WAIT_MS);

  window.addEventListener("load", function () {
    setTimeout(function () {
      if (appIsReady()) tryHide();
    }, MIN_VISIBLE_MS);
  });
})();
