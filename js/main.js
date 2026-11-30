/* Thiệp cưới — tương tác: trang mở đầu, nhạc nền, form RSVP. */
(function () {
  "use strict";

  var toastEl = document.getElementById("toast");
  var toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-show"); }, 2600);
  }

  /* ---------- Nhạc nền ----------
     Trình duyệt chặn tự phát nhạc có tiếng khi khách chưa chạm vào trang,
     nên nhạc bắt đầu khi khách bấm "Mở thiệp" (hoặc nút nốt nhạc). */
  var audio = document.getElementById("bgm");
  var musicBtn = document.getElementById("musicToggle");
  var musicMissing = false;
  var userPaused = false;      // khách tự tắt → không tự bật lại
  var pausedByHidden = false;  // tạm dừng vì chuyển tab / khoá màn hình
  var started = false;

  var cfg = {
    volume: clamp(parseFloat(audio.dataset.volume), 0, 1, 0.6),
    start: Math.max(0, parseFloat(audio.dataset.start) || 0),
    fade: Math.max(0, parseInt(audio.dataset.fade, 10) || 0)
  };

  function clamp(v, min, max, fallback) {
    return isNaN(v) ? fallback : Math.min(max, Math.max(min, v));
  }

  function setPlaying(on) {
    musicBtn.classList.toggle("is-playing", on);
    musicBtn.setAttribute("aria-pressed", String(on));
  }

  var fadeTimer;
  function fadeIn() {
    clearInterval(fadeTimer);
    if (!cfg.fade) { audio.volume = cfg.volume; return; }
    audio.volume = 0;
    var t0 = Date.now();
    fadeTimer = setInterval(function () {
      var p = Math.min(1, (Date.now() - t0) / cfg.fade);
      audio.volume = cfg.volume * p;
      if (p >= 1 || audio.paused) { clearInterval(fadeTimer); audio.volume = cfg.volume; }
    }, 50);
  }

  function markMissing() {
    musicMissing = true;
    musicBtn.classList.add("is-missing");
  }
  audio.addEventListener("error", markMissing);
  audio.addEventListener("play", function () { setPlaying(true); });
  audio.addEventListener("playing", function () { started = true; fadeIn(); }); // nhạc thực sự đã chạy
  audio.addEventListener("pause", function () { setPlaying(false); });

  // Nhảy tới giây bắt đầu (data-start) — chỉ làm được khi đã đọc xong thông tin file
  function seekToStart() {
    if (started || !cfg.start) return;
    if (audio.readyState >= 1) {
      audio.currentTime = cfg.start;
    } else {
      audio.addEventListener("loadedmetadata", function () {
        if (audio.currentTime < cfg.start) audio.currentTime = cfg.start;
      }, { once: true });
    }
  }

  function playMusic() {
    if (musicMissing) return Promise.reject(new Error("missing"));
    if (!audio.paused) return Promise.resolve(); // đang phát rồi → không khởi động lại
    seekToStart();
    clearInterval(fadeTimer);
    audio.volume = cfg.fade ? 0 : cfg.volume; // tránh phát to nhất trong lúc chờ
    return Promise.resolve(audio.play()).catch(
      function (err) {
        // Không tải được file (404 / sai định dạng) — khác với bị chặn autoplay
        if (audio.error || (err && err.name === "NotSupportedError")) markMissing();
        throw err;
      }
    );
  }

  musicBtn.addEventListener("click", function () {
    if (!audio.paused) { userPaused = true; audio.pause(); return; }
    userPaused = false;
    playMusic().catch(function () {
      if (musicMissing) toast("Chưa có nhạc — thêm file assets/music/background.mp3");
    });
  });

  // Dừng nhạc khi khách chuyển tab / tắt màn hình, phát tiếp khi quay lại
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (!audio.paused) { pausedByHidden = true; audio.pause(); }
    } else if (pausedByHidden && !userPaused) {
      pausedByHidden = false;
      playMusic().catch(function () {});
    }
  });

  /* ---------- Trang mở đầu ----------
     Bấm "Mở thiệp" = thao tác của khách → trình duyệt cho phép phát nhạc.
     Tên khách lấy từ link: index.html?to=Anh%20Nam */
  var intro = document.getElementById("intro");
  var introBtn = document.getElementById("introOpen");
  var guestEl = document.getElementById("introGuest");

  var guest = new URLSearchParams(location.search).get("to");
  if (guest && guest.trim()) guestEl.textContent = guest.trim().slice(0, 60);

  introBtn.addEventListener("click", function () {
    playMusic().catch(function () {});
    intro.classList.add("is-open");
    document.body.classList.remove("is-locked");
    window.scrollTo(0, 0);
    setTimeout(function () { intro.hidden = true; }, 950); // sau hiệu ứng mờ dần
  });

  /* ---------- RSVP + Sổ lời chúc ----------
     Có data-endpoint (link Google Apps Script) → gửi & đọc lời chúc từ Google Sheets.
     Để trống → chế độ thử: lưu trên trình duyệt đang mở (localStorage). */
  var form = document.getElementById("rsvpForm");
  var statusEl = document.getElementById("rsvpStatus");
  var submitBtn = form.querySelector('button[type="submit"]');
  var rsvpSection = document.getElementById("rsvp");
  var endpoint = (rsvpSection.dataset.endpoint || "").trim();
  var showAttend = rsvpSection.dataset.showAttend === "true"; // tạm thời hiện ai đến / không đến
  var listEl = document.getElementById("wishesList");
  var countEl = document.getElementById("wishesCount");
  var emptyEl = document.getElementById("wishesEmpty");
  var noteEl = document.getElementById("wishesNote");
  var DEMO_KEY = "thiep-cuoi:loi-chuc-thu";
  var wishes = [];

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function formatTime(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    return pad(d.getHours()) + ":" + pad(d.getMinutes()) + " " +
      pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear();
  }

  function renderWishes() {
    // Bật showAttend: hiện cả khách chỉ xác nhận tham dự (không viết lời chúc)
    var shown = wishes.filter(function (w) {
      return w && w.name && (w.message || (showAttend && w.attend));
    });
    listEl.textContent = "";
    shown.forEach(function (w) {
      var li = document.createElement("li"); li.className = "wish";
      if (w.message) {
        var msg = document.createElement("p"); msg.className = "wish__msg"; msg.textContent = w.message;
        li.appendChild(msg);
      }
      var meta = document.createElement("p"); meta.className = "wish__meta";
      var who = document.createElement("span"); who.className = "wish__who";
      var name = document.createElement("strong"); name.textContent = w.name;
      who.appendChild(name);
      if (showAttend && (w.attend === "yes" || w.attend === "no")) {
        var badge = document.createElement("span");
        badge.className = "wish__attend wish__attend--" + w.attend;
        badge.textContent = w.attend === "yes" ? "Sẽ đến" : "Không đến được";
        who.appendChild(badge);
      }
      var when = document.createElement("time"); when.dateTime = w.time; when.textContent = formatTime(w.time);
      meta.appendChild(who); meta.appendChild(when);
      li.appendChild(meta);
      listEl.appendChild(li);
    });
    var nMsg = shown.filter(function (w) { return w.message; }).length;
    var nYes = shown.filter(function (w) { return w.attend === "yes"; }).length;
    var parts = [];
    if (nMsg) parts.push(nMsg + " lời chúc");
    if (showAttend && nYes) parts.push(nYes + " khách sẽ đến");
    countEl.textContent = parts.join(", ");
    emptyEl.hidden = shown.length > 0;
  }

  function readDemo() {
    try { return JSON.parse(localStorage.getItem(DEMO_KEY)) || []; } catch (e) { return []; }
  }

  function loadWishes() {
    if (!endpoint) {
      noteEl.hidden = false;
      wishes = readDemo();
      renderWishes();
      return;
    }
    emptyEl.textContent = "Đang tải lời chúc…";
    fetch(endpoint + (endpoint.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok) throw new Error("bad response");
        wishes = d.items || [];
        emptyEl.textContent = "Hãy là người đầu tiên gửi lời chúc nhé ♡";
        renderWishes();
      })
      .catch(function () {
        emptyEl.hidden = false;
        emptyEl.textContent = "Chưa tải được lời chúc, bạn tải lại trang thử nhé.";
      });
  }

  function sendWish(payload) {
    if (!endpoint) {
      var item = { name: payload.name, message: payload.message, attend: payload.attend, time: new Date().toISOString() };
      var all = readDemo(); all.unshift(item);
      try { localStorage.setItem(DEMO_KEY, JSON.stringify(all.slice(0, 200))); } catch (e) {}
      return Promise.resolve({ ok: true, item: item });
    }
    // Gửi dạng text/plain để Google Apps Script nhận được mà không bị chặn CORS
    return fetch(endpoint, { method: "POST", body: JSON.stringify(payload) })
      .then(function (r) { return r.json(); });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = new FormData(form);
    var name = String(data.get("name") || "").trim().slice(0, 60);
    var message = String(data.get("message") || "").trim().slice(0, 500);
    var attend = data.get("attend");

    statusEl.classList.remove("is-error");
    if (!name) {
      statusEl.textContent = "Bạn nhập tên giúp chúng mình nhé!";
      statusEl.classList.add("is-error");
      form.elements.name.focus();
      return;
    }
    if (!attend) {
      statusEl.textContent = "Bạn chọn có đến được không nha!";
      statusEl.classList.add("is-error");
      return;
    }

    var btnText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Đang gửi…";
    statusEl.textContent = "";

    sendWish({ name: name, message: message, attend: attend })
      .then(function (res) {
        if (!res || !res.ok) throw new Error("not ok");
        var item = res.item || { name: name, message: message, time: new Date().toISOString() };
        if (!item.attend) item.attend = attend;
        wishes.unshift(item);
        renderWishes();
        statusEl.textContent = attend === "yes"
          ? "Cảm ơn " + name + "! Hẹn gặp bạn ở tiệc cưới nhé ♡"
          : "Cảm ơn " + name + " đã gửi lời chúc tới chúng mình ♡";
        form.reset();
      })
      .catch(function () {
        statusEl.textContent = "Gửi chưa được, bạn kiểm tra mạng rồi thử lại giúp chúng mình nhé!";
        statusEl.classList.add("is-error");
      })
      .then(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = btnText;
      });
  });

  loadWishes();
})();
