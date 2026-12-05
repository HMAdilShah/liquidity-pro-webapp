/* liquiditypro-sw v7 — fast alert path + local Pages API */
import { handle as handleApi } from "./lib/observer.js";

const DB = "liquiditypro-alerts";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

async function warmAlertApi() {
  const base = self.registration.scope;
  const paths = String(self.location.hostname || "").endsWith("github.io")
    ? ["api/health", "api/alerts", "api/observer?style=all&trail=1"]
    : ["api/alerts"];
  for (const path of paths) {
    try {
      await handleApi(new Request(new URL(path, base)));
    } catch (_) {
      try {
        await fetch(new URL(path, base), { cache: "no-store" });
      } catch (_) {}
    }
  }
}

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.clients.claim();
      await warmAlertApi();
      await runCheckSignals();
    })(),
  );
});

function isGitHubPages() {
  return String(self.location.hostname || "").endsWith("github.io");
}

function apiRequestFromEvent(event) {
  const url = new URL(event.request.url);
  const apiIndex = url.pathname.indexOf("/api/");
  const apiPath = url.pathname.slice(apiIndex);
  return new Request(`${url.origin}${apiPath}${url.search}`, {
    method: event.request.method,
    headers: event.request.headers,
    body: event.request.method === "GET" || event.request.method === "HEAD" ? undefined : event.request.clone().body,
  });
}

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.pathname.indexOf("/api/") !== -1) {
    if (isGitHubPages()) {
      event.respondWith(
        handleApi(apiRequestFromEvent(event)).catch((error) =>
          new Response(
            JSON.stringify({
              detail: "Pages API worker failed. Close every LiquidityPro tab, then reopen the site.",
              error: String(error && error.message ? error.message : error),
              orders_sent: false,
            }),
            { status: 502, headers: { "content-type": "application/json", "cache-control": "no-store" } },
          ),
        ),
      );
      return;
    }
    event.respondWith(fetch(event.request));
    return;
  }
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
});

function openStore() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("seen")) db.createObjectStore("seen");
      if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function read(db, store, key) {
  return new Promise((resolve) => {
    const tx = db.transaction(store, "readonly");
    const get = tx.objectStore(store).get(key);
    get.onsuccess = () => resolve(get.result);
    get.onerror = () => resolve(undefined);
  });
}

function write(db, store, key, value) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    tx.objectStore(store).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function percent(level, entry) {
  if (level == null || entry == null || !isFinite(level) || !isFinite(entry) || entry === 0) return "";
  const value = ((level - entry) / entry) * 100;
  const sign = value > 0 ? "+" : "";
  return ` ${sign}${value.toFixed(2)}%`;
}

function isWeekendPkt() {
  const pkt = new Date(Date.now() + 5 * 60 * 60 * 1000);
  return pkt.getUTCDay() == 0 || pkt.getUTCDay() == 6;
}

function isReadyNow(alert, config) {
  if (!config.enabled.includes(alert.style)) return false;
  if (isWeekendPkt()) {
    if (!config.weekendSession) return false;
    if (!["XAUUSD247", "BTCUSD", "ETHUSD"].includes(alert.instrument_id)) return false;
  }
  const setup = Date.parse(alert.appeared_at || "");
  const position = alert.style === "position";
  const closeMs = position ? 24 * 60 * 60 * 1000 : 15 * 60 * 1000;
  const readyMs = position ? 3 * 24 * 60 * 60 * 1000 : 20 * 60 * 1000;
  if (Number.isFinite(setup) && Date.now() - (setup + closeMs) > readyMs) return false;
  return alert.action === "BUY" || alert.action === "SELL";
}

async function tellClientsToPlay(sound) {
  const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  for (const client of clients) {
    client.postMessage({ type: "play-alert", sound: sound || "siren" });
  }
}

function apiUrl(path) {
  const clean = String(path || "").replace(/^\//, "");
  try {
    return new URL(clean, self.registration.scope).toString();
  } catch (_) {
    return `/${clean}`;
  }
}

async function checkSignals() {
  const response = await fetch(apiUrl("api/alerts"), { cache: "no-store" });
  if (!response.ok) return;
  const data = await response.json();
  const alerts = data.alerts || [];
  const db = await openStore();
  const config = (await read(db, "meta", "config")) || {
    enabled: ["liquidity", "price", "swing", "position"],
    weekendSession: true,
    sound: "siren",
  };
  const visible = alerts.filter((alert) => isReadyNow(alert, config));
  const seeded = await read(db, "meta", "seeded");
  if (!seeded) {
    for (const alert of visible) {
      if (alert.id) await write(db, "seen", alert.id, true);
    }
    await write(db, "meta", "seeded", true);
    return;
  }
  for (const alert of visible) {
    if (!alert.id || (await read(db, "seen", alert.id))) continue;
    await write(db, "seen", alert.id, true);
    const title = `${alert.action || "Plan"} ${alert.instrument_id || ""}`.trim();
    const body = `Appeared ${alert.appeared_label || ""}. Entry ${alert.entry}  SL ${alert.stop}${percent(alert.stop, alert.entry)}  TP1 ${alert.tp1}${percent(alert.tp1, alert.entry)}  TP2 ${alert.tp2}${percent(alert.tp2, alert.entry)}  TP3 ${alert.tp3}${percent(alert.tp3, alert.entry)}`;
    const sound = config.sound || "siren";
    // Sound first, then OS notification — minimize time-to-ear.
    await tellClientsToPlay(sound);
    await self.registration.showNotification(`Ready ${title}`, {
      body,
      tag: alert.id,
      renotify: true,
      silent: false,
      requireInteraction: true,
      timestamp: Date.now(),
      vibrate: [300, 120, 300, 120, 300, 120, 600, 200, 600, 200, 600],
      data: { url: self.registration.scope || "/", sound },
    });
    // Repeat once so a muted first pass still catches the desk.
    setTimeout(() => {
      tellClientsToPlay(sound);
    }, 12000);
  }
}

self.addEventListener("periodicsync", (event) => {
  if (event.tag === "signal-check") event.waitUntil(checkSignals());
});

let checking = false;
let checkQueued = false;

async function runCheckSignals() {
  if (checking) {
    checkQueued = true;
    return;
  }
  checking = true;
  try {
    await checkSignals();
  } finally {
    checking = false;
    if (checkQueued) {
      checkQueued = false;
      await runCheckSignals();
    }
  }
}

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "configure") {
    event.waitUntil(
      (async () => {
        const db = await openStore();
        await write(db, "meta", "config", {
          enabled: Array.isArray(event.data.enabled) ? event.data.enabled : [],
          weekendSession: Boolean(event.data.weekendSession),
          sound: event.data.sound || "siren",
        });
      })(),
    );
    return;
  }
  if (event.data && event.data.type === "check") event.waitUntil(runCheckSignals());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.openWindow(
      event.notification.data && event.notification.data.url ? event.notification.data.url : self.registration.scope || "/",
    ),
  );
});
