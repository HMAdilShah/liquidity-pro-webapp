/* liquiditypro-sw v24 — Home board is the scan; in-tab sound waits for the card */
import { handle as handleApi, symbolBook } from "./lib/observer.js";

const DB = "liquiditypro-alerts";
let deskBook = "";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      if (scopeBook()) await self.clients.claim();
    })(),
  );
});

function isGitHubPagesDeployment() {
  const host = String(self.location.hostname || "").toLowerCase();
  return host.endsWith("github.io");
}

function apiRequestFromEvent(event) {
  const url = new URL(event.request.url);
  const apiIndex = url.pathname.indexOf("/api/");
  const apiPath = url.pathname.slice(apiIndex);
  const desk = (url.pathname.match(/\/(focus2|wide1|wide2|focus)(?=\/)/) || [])[1] || scopeBook();
  if (desk && !url.searchParams.get("book") && !url.searchParams.get("pair_book")) {
    url.searchParams.set("book", desk);
  }
  return new Request(`${url.origin}${apiPath}${url.search}`, {
    method: event.request.method,
    headers: event.request.headers,
    body: event.request.method === "GET" || event.request.method === "HEAD" ? undefined : event.request.clone().body,
  });
}

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.pathname.indexOf("/api/") !== -1) {
    if (isGitHubPagesDeployment()) {
      event.respondWith(
        handleApi(apiRequestFromEvent(event)).catch(() =>
          new Response(
            JSON.stringify({
              detail: "Pages API worker failed. Close every LiquidityPro tab, then reopen the site.",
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
    const request = indexedDB.open(`liquiditypro-${scopeBook() || "root"}`, 1);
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

const FOUNDER_PUSH = "https://client-desk-ashen.vercel.app/api/founder/trade-signals";

function priceText(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? String(number) : "";
}

function founderPayload(alert) {
  const trailing = alert.manage_stage === "aim_be" || alert.manage_stage === "aim_tp3" || String(alert.id || "").includes(":trail:");
  const signalKey = String(alert.id || "").replace(/:trail:.*$/, "").slice(0, 160);
  const ticket = alert.ticket || alert;
  const style = alert.style || "liquidity";
  const stop = trailing ? (alert.manage_stop ?? alert.stop) : alert.stop;
  const desk = scopeBook() || "";
  const notes = [
    desk ? `Desk ${desk}` : "",
    alert.desk || style,
    alert.trust_short || "",
    trailing ? (alert.manage_stage === "aim_tp3" ? "UPDATE SL to TP1" : "UPDATE SL to break even") : "",
    alert.plan || alert.message || "",
    "Public print, not the Exness screen. You place the order. Nothing is sent to a broker.",
  ].filter(Boolean).join(" · ").slice(0, 2000);
  return {
    signalKey,
    symbol: alert.instrument_id,
    category: style,
    direction: alert.action,
    timeframe: style === "position" ? "1D" : style === "stoplevel" || style === "smc" ? "4H" : style === "trendline" ? (alert.timeframe || "15m") : "15m",
    orderType: ticket.limit_entry ? "limit" : "market",
    entry: priceText(alert.entry),
    sl: priceText(stop),
    tp1: priceText(alert.tp1) || null,
    tp2: priceText(alert.tp2) || null,
    tp3: priceText(alert.tp3) || null,
    risk: "manual",
    cancelIf: "Price has already reached TP1. This setup is too late to place.",
    notes,
    status: "pending",
  };
}

async function pushFounderSignals(db, alerts) {
  if (!scopeBook()) return;
  const pushed = (await read(db, "meta", "founderPushed")) || {};
  let changed = false;
  for (const alert of alerts || []) {
    const payload = founderPayload(alert);
    if (!payload.signalKey || !payload.symbol || !payload.direction || !payload.entry || !payload.sl) continue;
    const stamp = `${payload.signalKey}:${payload.sl}:${payload.tp1 || ""}:${payload.notes}`;
    if (pushed[payload.signalKey] === stamp) continue;
    try {
      const response = await fetch(FOUNDER_PUSH, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) continue;
      pushed[payload.signalKey] = stamp;
      changed = true;
    } catch (_) {
      // The desk keeps working if the founder dashboard is unreachable.
    }
  }
  if (changed) await write(db, "meta", "founderPushed", pushed);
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
    if (!["BTCUSD", "ETHUSD"].includes(alert.instrument_id)) return false;
  }
  if (alert.action !== "BUY" && alert.action !== "SELL") return false;
  // Trailing SL/TP updates stay live for open trades past the ready window.
  const trailing = alert.manage_stage === "aim_be" || alert.manage_stage === "aim_tp3" || String(alert.id || "").includes(":trail:");
  if (trailing) return true;
  const setup = Date.parse(alert.appeared_at || "");
  const position = alert.style === "position";
  const trendTf = String((config && config.trendlineTf) || alert.timeframe || "M15");
  const trendClose = trendTf === "M5" ? 5 * 60 * 1000 : trendTf === "M30" ? 30 * 60 * 1000 : trendTf === "H1" ? 60 * 60 * 1000 : trendTf === "H4" ? 4 * 60 * 60 * 1000 : trendTf === "D1" ? 24 * 60 * 60 * 1000 : 15 * 60 * 1000;
  const closeMs = position ? 24 * 60 * 60 * 1000 : alert.style === "trendline" ? trendClose : 15 * 60 * 1000;
  // Keep in sync with Home ready window so sirens and cards expire together.
  const readyMs = position || (alert.style === "trendline" && trendTf === "D1")
    ? 3 * 24 * 60 * 60 * 1000
    : alert.style === "trendline"
      ? Math.max(75 * 60 * 1000, trendClose * 5)
      : 75 * 60 * 1000;
  if (Number.isFinite(setup) && Date.now() - (setup + closeMs) > readyMs) return false;
  return true;
}

function deskFromUrl(value) {
  const match = String(value || "").match(/\/(focus2|wide1|wide2|focus)(?=\/|$|\?)/);
  return match ? match[1] : "";
}

function clientInThisDesk(client) {
  const mine = scopeBook();
  if (!mine) return false;
  return deskFromUrl(client && client.url) === mine;
}

async function paintBadge(count) {
  try {
    if (!self.navigator || !self.navigator.setAppBadge) return;
    if (count > 0) await self.navigator.setAppBadge(count);
    else if (self.navigator.clearAppBadge) await self.navigator.clearAppBadge();
  } catch (_) {}
}

function deskIcon() {
  const book = scopeBook();
  if (!book || !self.registration) return undefined;
  try {
    return new URL(`../icons/desk-${book}-192.png`, self.registration.scope).toString();
  } catch (_) {
    return undefined;
  }
}

async function tellClientsSignal(sound, ids) {
  const clients = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).filter(clientInThisDesk);
  if (!clients.length || !ids || !ids.length) return;
  // The page queues this and plays only after the matching card frame.
  const payload = { type: "signal-due", sound: sound || "siren", ids, book: scopeBook() };
  for (const client of clients) client.postMessage(payload);
}

let lastClientBoard = null;
let clientBoardAt = 0;

async function mergeDismissed(idOrIds) {
  const ids = (Array.isArray(idOrIds) ? idOrIds : [idOrIds]).filter(Boolean);
  if (!ids.length) return;
  const db = await openStore();
  const previous = (await read(db, "meta", "config")) || {
    enabled: ["liquidity", "price", "swing", "breakout", "trendline", "position", "stoplevel", "smc"],
    weekendSession: true,
    sound: "siren",
    dismissed: [],
  };
  const dismissed = new Set(Array.isArray(previous.dismissed) ? previous.dismissed : []);
  for (const id of ids) dismissed.add(id);
  let list = [...dismissed];
  if (list.length > 200) list = list.slice(-120);
  await write(db, "meta", "config", { ...previous, dismissed: list });
  for (const id of ids) await write(db, "seen", id, Date.now() + 365 * 24 * 60 * 60 * 1000);
}

function scopeBook() {
  const scope = String((self.registration && self.registration.scope) || "");
  const match = scope.match(/\/(focus2|wide1|wide2|focus)\/?$/);
  return match ? match[1] : "";
}

function apiUrl(path) {
  const clean = String(path || "").replace(/^\//, "");
  try {
    return new URL(clean, self.registration.scope).toString();
  } catch (_) {
    return `/${clean}`;
  }
}

async function publishWatchStatus(data, visibleCount, visibleAlerts = []) {
  const clients = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).filter(clientInThisDesk);
  const payload = {
    type: "watch-status",
    watching: true,
    ready_count: visibleCount,
    source: data && data.source,
    note: data && data.note,
    checked_at: data && data.checked_at ? data.checked_at : new Date().toISOString(),
    live_quotes: data && data.live_quotes,
    tickets: visibleAlerts.map((alert) => alert.ticket).filter(Boolean),
  };
  for (const client of clients) client.postMessage(payload);
}

function alertsFromBoardRows(rows) {
  const notices = [];
  for (const row of rows || []) {
    const action = row && row.action;
    const style = row && row.style || "liquidity";
    const manageUpdate = row && (row.manage_stage === "aim_be" || row.manage_stage === "aim_tp3");
    const ready = (action === "BUY" || action === "SELL") && row.order_valid === true && row.fresh === true;
    if (!ready && !(manageUpdate && (action === "BUY" || action === "SELL") && row.entry != null && row.stop != null)) continue;
    const appeared = row.setup_time || row.candle_time || row.entry;
    const baseId = `${style}:${row.instrument_id}:${action}:${appeared}`;
    notices.push({
      ...row,
      id: manageUpdate ? `${baseId}:trail:${row.manage_stage}` : baseId,
      style,
      type: manageUpdate ? `trail_${row.manage_stage}` : `signal_${String(action).toLowerCase()}`,
      appeared_at: row.setup_time || row.candle_time,
      appeared_label: row.signal_label,
      signal_label: row.candle_label,
      stop: manageUpdate ? (row.manage_stop ?? row.stop) : row.stop,
      manage_stop: row.manage_stop ?? row.stop,
      manage_aim: row.manage_aim ?? row.tp2 ?? row.tp1,
      ticket: row,
    });
  }
  return notices;
}

async function checkSignals() {
  // While Home is publishing a board, reuse it. A second full-universe fetch
  // was competing for the same Yahoo budget and delaying the next ticket.
  if (lastClientBoard && Date.now() - clientBoardAt < 12_000) {
    await deliverAlerts(lastClientBoard);
    return;
  }
  // Use the same full-universe board endpoint as Home. A separate /api/alerts
  // function duplicated the expensive scan and could exhaust serverless memory.
  const book = scopeBook();
  if (!book) return;
  const dbForTf = await openStore();
  const configForTf = (await read(dbForTf, "meta", "config")) || {};
  const trendlineTf = encodeURIComponent(configForTf.trendlineTf || "M15");
  const response = await fetch(apiUrl("api/observer?style=all&trail=1&shadow=0&tl_tf=" + trendlineTf + "&book=" + encodeURIComponent(book)), { cache: "no-store" });
  if (!response.ok) return;
  const data = await response.json();
  await deliverAlerts(data);
}

async function deliverAlerts(data) {
  const scoped = scopeBook();
  if (!scoped) {
    await paintBadge(0);
    return;
  }
  if (data && data.pair_book && data.pair_book !== scoped) {
    await paintBadge(0);
    return;
  }
  const ownRows = (data.rows || data.trades || []).filter((row) => symbolBook(row && row.instrument_id) === scoped);
  const alerts = alertsFromBoardRows(ownRows);
  data.alerts = alerts;
  data.source = "orderBoard";
  data.ready_count = alerts.length;
  data.live_quotes = data.symbols_live ?? data.live_quotes;
  data.checked_at = data.scoreboard_updated_at || data.checked_at;
  data.note = alerts.length
    ? `Home scan found ${alerts.length} placeable ticket${alerts.length === 1 ? "" : "s"}.`
    : "Home scan is responding. No current setup clears the accuracy and timing gates.";
  const db = await openStore();
  const config = (await read(db, "meta", "config")) || {
    enabled: ["liquidity", "price", "swing", "breakout", "trendline", "position", "stoplevel", "smc"],
    weekendSession: true,
    sound: "siren",
    dismissed: [],
  };
  let dismissedList = Array.isArray(config.dismissed) ? config.dismissed.filter(Boolean) : [];
  if (dismissedList.length > 200) {
    dismissedList = dismissedList.slice(-120);
    await write(db, "meta", "config", { ...config, dismissed: dismissedList });
  }
  const dismissed = new Set(dismissedList);
  const placedSides = new Set(Array.isArray(config.placedSides) ? config.placedSides : []);
  const visible = alerts.filter((alert) => {
    if (!isReadyNow(alert, config) || !alert.id || dismissed.has(alert.id)) return false;
    const trailing = alert.manage_stage === "aim_be" || alert.manage_stage === "aim_tp3" || String(alert.id || "").includes(":trail:");
    if (trailing) return true;
    return !placedSides.has(`${alert.instrument_id}:${alert.action}`);
  });
  await publishWatchStatus(data, visible.length, visible);
  await write(db, "meta", "lastCheck", {
    at: Date.now(),
    ready: visible.length,
    source: data.source || null,
  });
  const seeded = await read(db, "meta", "seeded");
  if (!seeded) {
    // First open: remember current tickets without blasting old ones.
    for (const alert of visible) await write(db, "seen", alert.id, Date.now());
    await write(db, "meta", "seeded", true);
    void pushFounderSignals(db, visible);
    return;
  }
  const nagMs = 12_000;
  const liveIds = new Set(visible.map((alert) => alert.id));
  for (const alert of visible) {
    const last = await read(db, "seen", alert.id);
    const due = last == null || (typeof last === "number" && Date.now() - last >= nagMs) || last === true;
    if (!due) continue;
    await write(db, "seen", alert.id, Date.now());
    const trust = alert.trust_short || alert.trust_label || "";
    const side =
      alert.action === "BUY" ? "BUY SIGNAL" : alert.action === "SELL" ? "SELL SIGNAL" : alert.action || "Plan";
    const trailing = alert.manage_stage === "aim_be" || alert.manage_stage === "aim_tp3" || String(alert.id || "").includes(":trail:");
    const trailLabel = alert.manage_stage === "aim_tp3" ? "UPDATE SL → TP1" : trailing ? "UPDATE SL → break even" : "";
    const title = trailing
      ? `${trailLabel} · ${side} · ${alert.instrument_id || ""}`.trim()
      : `${side} · ${alert.instrument_id || ""}`.trim();
    const trustLine = trust ? `${trust}${alert.desk ? ` · ${alert.desk}` : ""}. ` : (alert.desk ? `${alert.desk}. ` : "");
    const body = trailing
      ? `${side}. ${trailLabel}. New SL ${alert.manage_stop ?? alert.stop}${percent(alert.manage_stop ?? alert.stop, alert.entry)}  Next TP ${alert.manage_aim ?? alert.tp2 ?? alert.tp1}${percent(alert.manage_aim ?? alert.tp2 ?? alert.tp1, alert.entry)}`
      : `${side}. ${trustLine}Appeared ${alert.appeared_label || ""}. Entry ${alert.entry}  SL ${alert.stop}${percent(alert.stop, alert.entry)}  TP1 ${alert.tp1}${percent(alert.tp1, alert.entry)}  TP2 ${alert.tp2}${percent(alert.tp2, alert.entry)}  TP3 ${alert.tp3}${percent(alert.tp3, alert.entry)}`;
    const sound = config.sound || "siren";
    const openWindows = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).filter(clientInThisDesk);
    const deskVisible = openWindows.some((client) => client.visibilityState === "visible");
    // The open desk plays the siren after the card paints. A hidden tab keeps the OS sound.
    if (sound !== "mute") await tellClientsSignal(sound, [alert.id]);
    // A browser cannot raise a minimized Mac window by itself. Ask the open desk to come forward;
    // the notification click below is what macOS allows when the window is minimized.
    for (const client of openWindows) {
      try { await client.focus(); } catch (_) {}
    }
    const icon = deskIcon();
    await self.registration.showNotification(`${title}${trust && !trailing ? ` · ${trust}` : ""}`, {
      body,
      icon,
      badge: icon,
      tag: alert.id,
      renotify: true,
      silent: deskVisible || sound === "mute",
      requireInteraction: true,
      timestamp: Date.now(),
      vibrate: [400, 100, 400, 100, 400, 100, 700, 160, 700, 160, 700],
      data: { url: self.registration.scope || "/", sound, id: alert.id },
    });
  }
  // Close OS notices for tickets that expired or left ready.
  try {
    const open = await self.registration.getNotifications();
    for (const notice of open) {
      const id = notice.tag || (notice.data && notice.data.id);
      if (id && !liveIds.has(id) && !dismissed.has(id)) await notice.close();
    }
  } catch (_) {}
  await paintBadge(visible.length);
  // Push Ready tickets to the founder dashboard without holding the desk siren.
  void pushFounderSignals(db, visible);
  // Drop stale seen markers that are no longer live and older than two days.
  try {
    const cutoff = Date.now() - 2 * 24 * 60 * 60 * 1000;
    await new Promise((resolve, reject) => {
      const tx = db.transaction("seen", "readwrite");
      const store = tx.objectStore("seen");
      const req = store.openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) return;
        const value = cursor.value;
        const stamp = typeof value === "number" ? value : 0;
        if (!liveIds.has(cursor.key) && stamp < cutoff) cursor.delete();
        cursor.continue();
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (_) {}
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
  if (event.data && event.data.type === "book") {
    const scoped = scopeBook();
    const asked = String(event.data.book || "");
    if (scoped && asked === scoped) deskBook = asked;
    return;
  }
  if (event.data && event.data.type === "configure") {
    event.waitUntil(
      (async () => {
        const db = await openStore();
        const previous = (await read(db, "meta", "config")) || {};
        await write(db, "meta", "config", {
          enabled: Array.isArray(event.data.enabled) ? event.data.enabled : [],
          weekendSession: Boolean(event.data.weekendSession),
          sound: event.data.sound || "siren",
          trendlineTf: event.data.trendlineTf || previous.trendlineTf || "M15",
          dismissed: Array.isArray(previous.dismissed) ? previous.dismissed : [],
          placedSides: Array.isArray(previous.placedSides) ? previous.placedSides : [],
        });
      })(),
    );
    return;
  }
  if (event.data && event.data.type === "placed-sides") {
    event.waitUntil(
      (async () => {
        const db = await openStore();
        const previous = (await read(db, "meta", "config")) || {};
        const sides = Array.isArray(event.data.sides) ? event.data.sides.filter(Boolean) : [];
        await write(db, "meta", "config", { ...previous, placedSides: sides });
      })(),
    );
    return;
  }
  if (event.data && event.data.type === "dismiss") {
    // Always union — never replace — so a late Flutter sync cannot wipe a click dismiss.
    event.waitUntil(mergeDismissed(event.data.ids));
    return;
  }
  if (event.data && event.data.type === "board" && event.data.board) {
    const scoped = scopeBook();
    if (!scoped) return;
    if (!clientInThisDesk(event.source)) return;
    if (event.data.board.pair_book && event.data.board.pair_book !== scoped) return;
    lastClientBoard = event.data.board;
    clientBoardAt = Date.now();
    event.waitUntil((async () => {
      const clients = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).filter(clientInThisDesk);
      for (const client of clients) client.postMessage({ type: "board-snapshot", board: lastClientBoard });
      await deliverAlerts(lastClientBoard);
    })());
    return;
  }
  if (event.data && event.data.type === "check") event.waitUntil(runCheckSignals());
});

async function tellClientsDismissed(id) {
  const clients = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).filter(clientInThisDesk);
  for (const client of clients) {
    client.postMessage({ type: "dismissed", id });
  }
}

async function silenceNotification(id) {
  if (!id || id === "liquiditypro-enabled") return;
  await mergeDismissed(id);
  await tellClientsDismissed(id);
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const id = event.notification.tag || (event.notification.data && event.notification.data.id);
      await silenceNotification(id);
      const clients = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).filter(clientInThisDesk);
      if (clients.length) {
        await clients[0].focus();
      } else {
        await self.clients.openWindow(
          event.notification.data && event.notification.data.url ? event.notification.data.url : self.registration.scope || "/",
        );
      }
    })(),
  );
});

self.addEventListener("notificationclose", (event) => {
  const id = event.notification.tag || (event.notification.data && event.notification.data.id);
  event.waitUntil(silenceNotification(id));
});
