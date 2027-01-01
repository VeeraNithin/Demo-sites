/* ============================================================================
 * NGI Universal Remote Software Guard (ngi-guard.js)
 * Drop-in 1-line Pause / Play / Payment Lock for any NGI Web App or Desktop EXE
 * Usage:
 *   <script src="https://veeranithin.github.io/Demo-sites/ngi-guard.js" data-client="your-client-id"></script>
 * Optional attributes:
 *   data-registry="https://raw.githubusercontent.com/VeeraNithin/Demo-sites/main/ngi-clients.json"
 *   data-fallback="https://veeranithin.github.io/Demo-sites/ngi-clients.json"
 * ============================================================================ */
(function () {
  "use strict";

  var scriptEl = document.currentScript || (function () {
    var list = document.getElementsByTagName("script");
    for (var i = list.length - 1; i >= 0; i--) {
      if (list[i].src && list[i].src.indexOf("ngi-guard.js") !== -1) return list[i];
    }
    return null;
  })();

  var clientId = (scriptEl && scriptEl.getAttribute("data-client")) || window.NGI_CLIENT_ID || "";
  if (!clientId) return;

  var REGISTRY_PRIMARY = (scriptEl && scriptEl.getAttribute("data-registry")) ||
    "https://raw.githubusercontent.com/VeeraNithin/Demo-sites/main/ngi-clients.json";
  var REGISTRY_FALLBACK = (scriptEl && scriptEl.getAttribute("data-fallback")) ||
    "https://veeranithin.github.io/Demo-sites/ngi-clients.json";

  var CACHE_KEY = "ngi_guard_cache_" + clientId;
  var CLOCK_KEY = "ngi_guard_clock_" + clientId;
  var POLL_MS = 30000;
  var OVERLAY_ID = "ngi-remote-lock-overlay";

  function todayIso() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function loadCache() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); } catch (e) { return null; }
  }

  function saveCache(obj) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(obj)); } catch (e) {}
  }

  function checkClockRollback() {
    var now = Date.now();
    var last = 0;
    try { last = Number(localStorage.getItem(CLOCK_KEY) || 0); } catch (e) {}
    if (last && now < last - 3600000) return true;
    if (now > last) {
      try { localStorage.setItem(CLOCK_KEY, String(now)); } catch (e) {}
    }
    return false;
  }

  async function sha256Hex(str) {
    if (!window.crypto || !window.crypto.subtle) return "";
    var buf = new TextEncoder().encode(String(str || "").trim());
    var hash = await window.crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(hash)).map(function (b) {
      return b.toString(16).padStart(2, "0");
    }).join("");
  }

  function removeOverlay() {
    var el = document.getElementById(OVERLAY_ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
    if (document.documentElement) document.documentElement.style.overflow = "";
  }

  function renderOverlay(client, reasonTitle, reasonBody) {
    if (!document.body) {
      document.addEventListener("DOMContentLoaded", function () {
        renderOverlay(client, reasonTitle, reasonBody);
      }, { once: true });
      return;
    }
    var existing = document.getElementById(OVERLAY_ID);
    if (existing) {
      var t = existing.querySelector("[data-ngi-title]");
      var b = existing.querySelector("[data-ngi-body]");
      if (t) t.textContent = reasonTitle;
      if (b) b.textContent = reasonBody;
      return;
    }

    var contactPhone = (client && client.supportPhone) || "+91 81878 27567";
    var waDigits = contactPhone.replace(/[^0-9]/g, "");
    var clientName = (client && client.name) || clientId;
    var waUrl = "https://wa.me/" + waDigits + "?text=" + encodeURIComponent(
      "Hello NGI Support, requesting license reactivation for " + clientName + " (" + clientId + ")."
    );

    var wrap = document.createElement("div");
    wrap.id = OVERLAY_ID;
    wrap.setAttribute("style", [
      "position:fixed;inset:0;z-index:2147483647;",
      "background:rgba(8,12,24,0.96);backdrop-filter:blur(10px);",
      "display:flex;align-items:center;justify-content:center;padding:24px;",
      "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f1f5f9;"
    ].join(""));

    wrap.innerHTML = [
      '<div style="max-width:460px;width:100%;background:#0f172a;border:1px solid rgba(148,163,184,0.25);border-radius:18px;padding:28px;box-shadow:0 24px 60px rgba(0,0,0,0.6);text-align:center;">',
      '  <div style="width:52px;height:52px;margin:0 auto 16px;border-radius:14px;background:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.35);display:flex;align-items:center;justify-content:center;font-size:24px;">&#128274;</div>',
      '  <div style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#94a3b8;font-weight:700;margin-bottom:6px;">NGI Software License Control</div>',
      '  <h2 data-ngi-title style="margin:0 0 10px;font-size:20px;font-weight:700;color:#ffffff;"></h2>',
      '  <p data-ngi-body style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#cbd5e1;"></p>',
      '  <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-bottom:16px;">',
      '    <a href="' + waUrl + '" target="_blank" rel="noopener" style="text-decoration:none;background:#16a34a;color:#fff;font-weight:600;font-size:13px;padding:10px 18px;border-radius:10px;">Contact NGI Support</a>',
      '    <button type="button" id="ngi-guard-retry" style="cursor:pointer;background:#1e293b;color:#e2e8f0;border:1px solid rgba(148,163,184,0.3);font-weight:600;font-size:13px;padding:10px 16px;border-radius:10px;">Re-check License</button>',
      '  </div>',
      '  <div id="ngi-key-box" style="display:none;margin-top:14px;padding-top:14px;border-top:1px solid rgba(148,163,184,0.2);">',
      '    <input id="ngi-key-input" type="text" placeholder="Enter NGI Lifetime Key" style="width:100%;box-sizing:border-box;padding:10px 12px;border-radius:8px;border:1px solid #334155;background:#020617;color:#fff;font-size:13px;margin-bottom:8px;" />',
      '    <button type="button" id="ngi-key-apply" style="cursor:pointer;width:100%;padding:9px;border-radius:8px;border:0;background:#2563eb;color:#fff;font-weight:600;font-size:13px;">Activate Lifetime Key</button>',
      '    <div id="ngi-key-msg" style="margin-top:6px;font-size:12px;color:#f87171;"></div>',
      '  </div>',
      '  <div style="margin-top:14px;font-size:11px;color:#64748b;">Powered by NGI &bull; ' + contactPhone + ' &bull; Press Ctrl+Shift+L for key</div>',
      '</div>'
    ].join("");

    wrap.querySelector("[data-ngi-title]").textContent = reasonTitle;
    wrap.querySelector("[data-ngi-body]").textContent = reasonBody;
    document.body.appendChild(wrap);
    document.documentElement.style.overflow = "hidden";

    var retryBtn = document.getElementById("ngi-guard-retry");
    if (retryBtn) retryBtn.addEventListener("click", function () { syncRemote(); });

    var applyBtn = document.getElementById("ngi-key-apply");
    if (applyBtn) {
      applyBtn.addEventListener("click", async function () {
        var inp = document.getElementById("ngi-key-input");
        var msg = document.getElementById("ngi-key-msg");
        var raw = (inp && inp.value || "").trim();
        var cached = loadCache() || {};
        var targetHash = (cached.client && cached.client.lifetimeKeyHash) || "";
        if (!targetHash) {
          if (msg) msg.textContent = "No offline key configured for this software.";
          return;
        }
        var h = await sha256Hex(raw);
        if (h && h === targetHash) {
          cached.lifetimeUnlocked = true;
          saveCache(cached);
          removeOverlay();
        } else if (msg) {
          msg.textContent = "Invalid activation key.";
        }
      });
    }
  }

  function evaluate(client, lastSyncedAt, offlineUnlocked) {
    if (offlineUnlocked) {
      removeOverlay();
      return;
    }
    if (!client) {
      removeOverlay();
      return;
    }
    var status = String(client.status || "active").toLowerCase();
    var msg = client.message || "System paused. Please pay due amount to resume access immediately.";

    if (status === "paid" || status === "active") {
      removeOverlay();
      return;
    }

    if (status === "suspended" || status === "paused") {
      renderOverlay(client, "System Paused — Pay Due Amount to Resume", msg);
      return;
    }

    if (checkClockRollback()) {
      renderOverlay(client, "System Clock Verification Required", "Please connect to the internet and verify your system date/time to continue.");
      return;
    }

    if (status === "provisional") {
      var exp = client.expiresOn || "";
      if (exp && todayIso() > exp) {
        renderOverlay(client, "Pay Due Amount to Resume", msg);
        return;
      }
      var graceDays = Number(client.allowOfflineDays || 3);
      if (navigator.onLine && lastSyncedAt && (Date.now() - lastSyncedAt) > graceDays * 86400000) {
        renderOverlay(client, "Online License Verification Required", "Offline grace period (" + graceDays + " days) reached. Connect to the internet to verify license.");
        return;
      }
      removeOverlay();
    }
  }

  async function fetchRegistry() {
    var bust = "?t=" + Date.now();
    var urls = [REGISTRY_PRIMARY + bust, REGISTRY_FALLBACK + bust];
    for (var i = 0; i < urls.length; i++) {
      try {
        var res = await fetch(urls[i], { cache: "no-store" });
        if (!res.ok) continue;
        var data = await res.json();
        if (data && Array.isArray(data.clients)) return data;
      } catch (e) {}
    }
    return null;
  }

  async function syncRemote() {
    var cached = loadCache() || {};
    var reg = await fetchRegistry();
    if (reg) {
      var found = reg.clients.find(function (c) { return c.id === clientId; });
      if (found) {
        cached.client = found;
        cached.lastSyncedAt = Date.now();
        saveCache(cached);
        evaluate(found, cached.lastSyncedAt, !!cached.lifetimeUnlocked);
        return;
      }
    }
    evaluate(cached.client, cached.lastSyncedAt, !!cached.lifetimeUnlocked);
  }

  window.addEventListener("keydown", function (ev) {
    if (ev.ctrlKey && ev.shiftKey && (ev.key === "L" || ev.key === "l")) {
      var box = document.getElementById("ngi-key-box");
      if (box) box.style.display = box.style.display === "none" ? "block" : "none";
    }
  });

  window.addEventListener("focus", syncRemote);
  window.addEventListener("online", syncRemote);

  var initial = loadCache();
  if (initial && initial.client) {
    evaluate(initial.client, initial.lastSyncedAt, !!initial.lifetimeUnlocked);
  }
  syncRemote();
  setInterval(syncRemote, POLL_MS);

  window.NGIGuard = {
    clientId: clientId,
    syncNow: syncRemote
  };
})();
