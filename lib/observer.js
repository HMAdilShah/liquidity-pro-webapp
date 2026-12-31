function listed(vendor, name) {
  return { vendor, note: `Exness lists ${name}. Entry, stop, and targets are shifted onto the latest TradingView price so they match that chart. Candle history is the public feed, not the Exness quote.` };
}

// Published Exness instruments supported by this board (Yahoo is the public price mirror).
// Platform, account, and region availability still varies; see the source note on each row.
const FEEDS = {
  XAUUSD: listed("GC=F", "XAUUSD gold. Levels are shifted from COMEX gold onto a live spot print so they sit nearer TradingView XAUUSD than the futures quote."),
  XAUUSD247: {
    vendor: "GC=F+PAXG",
    note: "Exness lists XAUUSD247 for 24/7 gold with its own Special Price Offset. Public series: live Pax Gold weekend movement shifted onto the COMEX gold (GC=F) level so the price sits near Exness gold, not raw PAXG. Still not the Exness quote.",
  },
  XAGUSD: listed("SI=F", "XAGUSD silver. Levels are shifted from COMEX silver onto a live spot print."),
  XPTUSD: listed("PL=F", "XPTUSD platinum"),
  XPDUSD: listed("PA=F", "XPDUSD palladium"),
  XCUUSD: listed("HG=F", "XCUUSD copper"),
  EURUSD: listed("EURUSD=X", "EURUSD"),
  GBPUSD: listed("GBPUSD=X", "GBPUSD"),
  USDJPY: listed("USDJPY=X", "USDJPY"),
  USDCHF: listed("USDCHF=X", "USDCHF"),
  USDCAD: listed("USDCAD=X", "USDCAD"),
  AUDUSD: listed("AUDUSD=X", "AUDUSD"),
  NZDUSD: listed("NZDUSD=X", "NZDUSD"),
  EURGBP: listed("EURGBP=X", "EURGBP"),
  EURJPY: listed("EURJPY=X", "EURJPY"),
  EURCHF: listed("EURCHF=X", "EURCHF"),
  EURAUD: listed("EURAUD=X", "EURAUD"),
  EURCAD: listed("EURCAD=X", "EURCAD"),
  EURNZD: listed("EURNZD=X", "EURNZD"),
  GBPJPY: listed("GBPJPY=X", "GBPJPY"),
  GBPCHF: listed("GBPCHF=X", "GBPCHF"),
  GBPAUD: listed("GBPAUD=X", "GBPAUD"),
  GBPCAD: listed("GBPCAD=X", "GBPCAD"),
  GBPNZD: listed("GBPNZD=X", "GBPNZD"),
  AUDJPY: listed("AUDJPY=X", "AUDJPY"),
  AUDNZD: listed("AUDNZD=X", "AUDNZD"),
  AUDCAD: listed("AUDCAD=X", "AUDCAD"),
  AUDCHF: listed("AUDCHF=X", "AUDCHF"),
  NZDJPY: listed("NZDJPY=X", "NZDJPY"),
  NZDCAD: listed("NZDCAD=X", "NZDCAD"),
  NZDCHF: listed("NZDCHF=X", "NZDCHF"),
  CADJPY: listed("CADJPY=X", "CADJPY"),
  CADCHF: listed("CADCHF=X", "CADCHF"),
  CHFJPY: listed("CHFJPY=X", "CHFJPY"),
  // Crypto CFDs that stay on typical Exness Market Watch lists.
  // Dropped LTC/XRP/BCH — many accounts do not list them, and history must not keep them.
  BTCUSD: listed("BTC-USD", "BTCUSD"),
  ETHUSD: listed("ETH-USD", "ETHUSD"),
  USOIL: listed("CL=F", "USOIL"),
  UKOIL: listed("BZ=F", "UKOIL"),
  XNGUSD: listed("NG=F", "XNGUSD"),
  US30: listed("^DJI", "US30"),
  US500: listed("^GSPC", "US500"),
  USTEC: listed("^NDX", "USTEC, the Nasdaq-100"),
  UK100: listed("^FTSE", "UK100"),
  DE30: listed("^GDAXI", "DE30"),
  JP225: listed("^N225", "JP225"),
  FR40: listed("^FCHI", "FR40"),
  AUS200: listed("^AXJO", "AUS200"),
  HK50: listed("^HSI", "HK50"),
  STOXX50: listed("^STOXX50E", "STOXX50"),
};
// Desk 1 is this original list. Later catalogs are the other hosted desks.
const CORE_FEED_IDS = new Set(Object.keys(FEEDS));

// Exness publishes 8 major (including DXY), 22 minor, and 66 exotic FX instruments.
// Keep these in the catalog even when the public candle mirror has no data: those rows
// report unavailable and cannot emit a ready ticket until both history and a fresh quote exist.
const EXNESS_FX_CATALOG = `AUDDKK AUDMXN AUDNOK AUDPLN AUDSEK AUDSGD AUDZAR CADMXN CADNOK CADPLN CHFDKK CHFMXN CHFNOK CHFPLN CHFSEK CHFSGD CHFZAR DKKJPY DKKPLN DKKSGD DKKZAR EURDKK EURMXN EURNOK EURPLN EURSEK EURSGD EURZAR GBPDKK GBPILS GBPMXN GBPNOK GBPPLN GBPSEK GBPSGD GBPZAR HKDJPY MXNJPY NOKDKK NOKJPY NOKSEK NZDDKK NZDMXN NZDNOK NZDPLN NZDSEK NZDSGD NZDZAR PLNDKK PLNJPY PLNSEK SEKDKK SEKJPY SGDHKD SGDJPY USDCNH USDDKK USDHKD USDILS USDMXN USDNOK USDPLN USDSEK USDSGD USDTHB USDZAR ZARJPY DXY`.split(" ");
for (const id of EXNESS_FX_CATALOG) {
  if (Object.hasOwn(FEEDS, id)) continue;
  FEEDS[id] = listed(id === "DXY" ? "DX-Y.NYB" : `${id}=X`, `${id}${id === "DXY" ? " US Dollar Index" : " forex pair"}`);
}

function metalCross(metalVendor, quoteId, name) {
  return {
    vendor: metalVendor,
    crossQuote: quoteId,
    note: `Exness lists ${name}. Candles are ${metalVendor} divided by ${quoteId}, then shifted onto the TradingView price. Not the Exness quote.`,
  };
}

// Stocks, extra metals, and indices named in the Exness catalog. Same public-price
// mirror as the majors: a symbol stays listed even when its candle feed is empty.
const EXNESS_STOCKS = "AAPL ABBV ABT ADBE ADP AMD AMGN AMT AMZN AVGO BA BABA BAC BEKE BIDU BILI BIIB BMY C CHTR CMCSA CME COIN COST CRM CSCO CSX CVS CVX DIS EBAY EDU EQIX F FTNT FUTU GILD GOOGL HD IBM INTC INTU ISRG JD JNJ JPM KO LI LIN LLY LMT MA MCD MDLZ META MMM MO MRK MS MSFT NFLX NIO NKE NTES NVDA ORCL PDD PEP PFE PG PLTR PM PYPL QCOM REGN SBUX T TAL TME TMO TMUS TSLA TSM UNH UPS V VIPS VRTX VZ WFC WMT XOM XPEV YUMC ZTO".split(" ");
const EXNESS_INDICES = {
  US2000: ["^RUT", "US2000 Russell 2000"],
  INDIA50: ["^NSEI", "INDIA50 Nifty 50"],
  ES35: ["^IBEX", "ES35 Spain 35"],
  IT40: ["FTSEMIB.MI", "IT40 Italy 40"],
  CH20: ["^SSMI", "CH20 Switzerland 20"],
  SG20: ["^STI", "SG20 Singapore 20"],
  CHINA50: ["000016.SS", "CHINA50, using the SSE 50 public candle because the A50 index has no Yahoo series"],
  VIX: ["^VIX", "VIX"],
};
const EXNESS_METAL_CROSSES = {
  XAUEUR: metalCross("GC=F", "EURUSD", "XAUEUR gold in euro"),
  XAUGBP: metalCross("GC=F", "GBPUSD", "XAUGBP gold in pound"),
  XAUAUD: metalCross("GC=F", "AUDUSD", "XAUAUD gold in Australian dollar"),
  XAGEUR: metalCross("SI=F", "EURUSD", "XAGEUR silver in euro"),
  XAGGBP: metalCross("SI=F", "GBPUSD", "XAGGBP silver in pound"),
  XAGAUD: metalCross("SI=F", "AUDUSD", "XAGAUD silver in Australian dollar"),
  XALUSD: listed("ALI=F", "XALUSD aluminum"),
  XNIUSD: listed("NI=F", "XNIUSD nickel"),
  XZNUSD: listed("ZN=F", "XZNUSD zinc"),
  XPBUSD: listed("LED=F", "XPBUSD lead"),
};
const EXNESS_EXTRA_CRYPTO = {
  ETHBTC: listed("ETH-BTC", "ETHBTC"),
  BTCUSDT: listed("BTC-USD", "BTCUSDT, mirrored from the public BTC-USD candle"),
};
for (const id of EXNESS_STOCKS) {
  if (!Object.hasOwn(FEEDS, id)) FEEDS[id] = listed(id, `${id} stock CFD`);
}
for (const [id, spec] of Object.entries(EXNESS_INDICES)) {
  if (!Object.hasOwn(FEEDS, id)) FEEDS[id] = listed(spec[0], spec[1]);
}
for (const [id, spec] of Object.entries(EXNESS_METAL_CROSSES)) {
  if (!Object.hasOwn(FEEDS, id)) FEEDS[id] = spec;
}
for (const [id, spec] of Object.entries(EXNESS_EXTRA_CRYPTO)) {
  if (!Object.hasOwn(FEEDS, id)) FEEDS[id] = spec;
}
const EXNESS_INDEX_IDS = new Set(Object.keys(EXNESS_INDICES));

// Gold + silver are the desk priority: scanned first, refreshed faster, ranked ahead
// of equal-trust tickets. Accuracy gates stay the same for every symbol.
const METAL_FOCUS_IDS = ["XAUUSD", "XAGUSD"];

const PIN_IDS = [
  ...METAL_FOCUS_IDS,
  // Pull liquid FX forward so a late exotic or CFD request cannot hold up the
  // currencies most likely to produce a timely ticket.
  "EURUSD",
  "GBPUSD",
  "GBPCHF",
  "USDJPY",
  "AUDUSD",
  "NZDUSD",
  "USDCHF",
  "USDCAD",
  "AUDCAD",
  "AUDCHF",
  "AUDJPY",
  "AUDNZD",
  "CADCHF",
  "CADJPY",
  "CHFJPY",
  "EURAUD",
  "EURCAD",
  "EURCHF",
  "EURGBP",
  "EURJPY",
  "EURNZD",
  "GBPAUD",
  "GBPCAD",
  "GBPJPY",
  "GBPNZD",
  "HKDJPY",
  "NZDCAD",
  "NZDCHF",
  "NZDJPY",
  "BTCUSD",
  "ETHUSD",
  "USOIL",
  "XNGUSD",
  "DXY",
  "US30",
  "USTEC",
  "US500",
  "XPDUSD",
  "XCUUSD",
];

function isMetalFocus(id) {
  return METAL_FOCUS_IDS.includes(id);
}

function metalFocusRank(id) {
  const index = METAL_FOCUS_IDS.indexOf(id);
  return index === -1 ? METAL_FOCUS_IDS.length : index;
}

// The two desks that are used all day. Each list is short enough to scan in full
// on every pass. Desk 1 is only gold, silver, bitcoin, and USDJPY so those four
// are scored on every pass. Euro, pound, gas, the dollar index, and oil stay on
// Desk 2 so they are still scanned. US500 is the S&P 500. ANT is not an Exness
// symbol in this book, so it is not given a guessed price.
const FOCUS_A = ["XAUUSD", "XAGUSD", "BTCUSD", "USDJPY"];
const FOCUS_B = ["EURUSD", "GBPUSD", "XNGUSD", "DXY", "USOIL", "INTC", "AMD", "AUDNZD", "ETHUSD", "NVDA", "TSM", "TSLA", "US500"];
const FOCUS_IDS = new Set([...FOCUS_A, ...FOCUS_B]);

let requestBook = "";
let forcedBook = "";
let bookQueue = Promise.resolve();

function withBook(book, fn) {
  const run = bookQueue.then(async () => {
    forcedBook = book;
    try {
      return await fn();
    } finally {
      forcedBook = "";
    }
  });
  bookQueue = run.then(() => {}, () => {});
  return run;
}

function requestedBook() {
  let raw = "";
  try {
    if (typeof process !== "undefined" && process.env && process.env.PAIR_BOOK) {
      raw = String(process.env.PAIR_BOOK);
    } else if (typeof process !== "undefined" && process.env && process.env.LIQUIDITY_BOOK) {
      raw = String(process.env.LIQUIDITY_BOOK);
    }
  } catch (_) {
    raw = "";
  }
  if (!raw && requestBook) raw = requestBook;
  if (!raw) {
    try {
      if (typeof location !== "undefined" && location.search) {
        raw = new URLSearchParams(location.search).get("book") || "";
      }
    } catch (_) {
      raw = "";
    }
  }
  // No book selected (GitHub Pages, no Vercel env) opens Desk 1 so the first paint stays fast.
  if (!raw) raw = "focus";
  raw = raw.trim().toLowerCase();
  if (raw === "1" || raw === "focus" || raw === "focus1" || raw === "priority" || raw === "core" || raw === "majors") return "focus";
  if (raw === "2" || raw === "focus2" || raw === "priority2" || raw === "active") return "focus2";
  if (raw === "3" || raw === "wide1" || raw === "exotics" || raw === "fx") return "wide1";
  if (raw === "4" || raw === "wide2" || raw === "stocks" || raw === "cfd") return "wide2";
  return "all";
}

function activeBook() {
  return forcedBook || requestedBook();
}

function orderBoardCacheKey(trail, shadow = false) {
  return `orderBoard:${activeBook()}:${trail}${shadow ? ":shadow" : ""}:${trendlineTf}`;
}

function bookFromCacheKey(cacheKey) {
  const match = String(cacheKey).match(/^orderBoard:([^:]+):/);
  return match ? match[1] : activeBook();
}

function isFocusBook(book = activeBook()) {
  return book === "focus" || book === "focus2";
}

const WIDE_SPREAD_CCY = new Set(["DKK", "NOK", "SEK", "PLN", "MXN", "ZAR", "SGD", "HKD", "ILS", "CNH", "THB"]);
const WIDE_SPREAD_IDS = new Set([
  "XPTUSD", "XPDUSD", "XCUUSD", "XALUSD", "XNIUSD", "XPBUSD", "XZNUSD",
  "XAUAUD", "XAUEUR", "XAUGBP", "XAGAUD", "XAGEUR", "XAGGBP", "XAUUSD247",
  "ETHBTC", "BTCJPY", "BTCUSDT",
]);

function wideSpread(id) {
  if (WIDE_SPREAD_IDS.has(id)) return true;
  if (typeof id === "string" && id.length === 6) {
    return WIDE_SPREAD_CCY.has(id.slice(0, 3)) || WIDE_SPREAD_CCY.has(id.slice(3));
  }
  return false;
}

function bookLabel(book = activeBook()) {
  if (book === "focus") return "Desk 1 · gold, silver, bitcoin, USDJPY";
  if (book === "focus2") return "Desk 2 · euro, pound, gas, dollar, oil, US500, ETH, AUDNZD, AMD, INTC, NVDA, TSM, TSLA";
  if (book === "wide1") return "Desk 3 · rest of the book";
  if (book === "wide2") return "Desk 4 · rest of the book";
  return "All pairs";
}

let wideSplitCache = null;

function wideSplit() {
  if (wideSplitCache) return wideSplitCache;
  const ids = Object.keys(FEEDS).filter((id) => !FOCUS_IDS.has(id) && !wideSpread(id)).sort();
  const mid = Math.ceil(ids.length / 2);
  wideSplitCache = { a: new Set(ids.slice(0, mid)), b: new Set(ids.slice(mid)) };
  return wideSplitCache;
}

export function symbolBook(id) {
  if (!id || wideSpread(id) || !Object.hasOwn(FEEDS, id)) return "";
  if (FOCUS_A.includes(id)) return "focus";
  if (FOCUS_B.includes(id)) return "focus2";
  const split = wideSplit();
  if (split.a.has(id)) return "wide1";
  if (split.b.has(id)) return "wide2";
  return "";
}

function inActiveBook(id) {
  const owner = symbolBook(id);
  if (!owner) return false;
  const book = activeBook();
  if (book === "all") return true;
  return owner === book;
}

// Desk 2's alphabetical list starts with thin AUD crosses that Yahoo often
// returns empty. Scan indices, metal crosses, and liquid USD/EUR names first
// so a cold start can still publish a ticket.
const EXOTIC_SCAN_FIRST = [
  "US2000", "INDIA50", "ES35", "IT40", "CH20", "SG20", "CHINA50", "VIX",
  "XAUEUR", "XAUGBP", "XAUAUD", "XAGEUR", "XAGGBP", "XAGAUD", "XALUSD", "XZNUSD", "XPBUSD",
  "USDZAR", "USDMXN", "USDNOK", "USDSEK", "USDSGD", "USDPLN", "USDCNH", "USDTHB", "USDDKK", "USDHKD", "USDILS",
  "EURPLN", "EURNOK", "EURSEK", "EURSGD", "EURZAR", "EURMXN", "EURDKK",
  "GBPPLN", "GBPNOK", "GBPSEK", "GBPSGD", "GBPZAR", "GBPMXN", "GBPDKK",
  "DXY", "ETHBTC", "BTCUSDT",
];

function restScanRank(id) {
  if (isFocusBook()) return 0;
  const index = EXOTIC_SCAN_FIRST.indexOf(id);
  return index === -1 ? EXOTIC_SCAN_FIRST.length : index;
}

function feedIds() {
  const ids = Object.keys(FEEDS).filter(inActiveBook);
  const metals = METAL_FOCUS_IDS.filter((id) => ids.includes(id));
  const pin = PIN_IDS.filter((id) => ids.includes(id) && !metals.includes(id));
  const rest = ids.filter((id) => !metals.includes(id) && !pin.includes(id)).sort((a, b) => {
    const rank = restScanRank(a) - restScanRank(b);
    return rank || a.localeCompare(b);
  });
  return [...metals, ...pin, ...rest];
}

const WEEKEND_IDS = ["BTCUSD", "ETHUSD"];

function liveScanIds() {
  const ids = feedIds();
  if (!isWeekend()) return ids;
  return WEEKEND_IDS.filter((id) => ids.includes(id));
}

async function loadScan(id) {
  let source = await load(id);
  const weekendPair = id === "BTCUSD" || id === "ETHUSD";
  if (isWeekend() && weekendPair) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      if (source && source.status !== "unavailable" && Number(source.price) > 0) break;
      if (isStaticDeploymentRuntime() && relayBlocked()) await sleep(3500);
      else await sleep(2000);
      source = await load(id);
    }
  }
  source.trendline = await loadTrendline(id, source);
  return source;
}

function splitBook(ids) {
  const idSet = new Set(ids);
  const metals = METAL_FOCUS_IDS.filter((id) => idSet.has(id));
  const pin = PIN_IDS.filter((id) => idSet.has(id) && !metals.includes(id));
  const rest = ids.filter((id) => !metals.includes(id) && !pin.includes(id));
  return { metals, pin, rest };
}

const HEADERS = { "cache-control": "no-store" };

const RATE_BUCKETS = new Map();
const RATE_LIMITS = {
  // Desk polls ~8s; heavy Yahoo fan-out is gated by cache, budget, scan lock, and queue caps.
  heavy: { limit: 12, windowMs: 60_000 }, // shared by style=all + alerts + scanner
  alerts: { limit: 24, windowMs: 60_000 },
  observer_all: { limit: 16, windowMs: 60_000 },
  observer: { limit: 30, windowMs: 60_000 },
  dashboard: { limit: 16, windowMs: 60_000 },
  scanner: { limit: 6, windowMs: 60_000 },
  backtests: { limit: 2, windowMs: 60_000 },
  charts: { limit: 40, windowMs: 60_000 },
  default: { limit: 40, windowMs: 60_000 },
};

const RESPONSE_CACHE = new Map();
// Fresh for one poll cycle; alerts refresh faster so ready trades notify on time.
const RESPONSE_TTL_MS = {
  orderBoard: 5_000,
  board: 8_000,
  alerts: 10_000,
  alertBoard: 5_000,
  dashboard: 10_000,
  scanner: 10_000,
};
const RESPONSE_STALE_MS = 180_000;

// Hard cap concurrent Yahoo chart downloads across the whole worker.
const YAHOO_MAX_INFLIGHT = 3;
const YAHOO_MAX_WAITERS = 8;
const YAHOO_BUDGET = { limit: 90, windowMs: 60_000, count: 0, startedAt: 0 };
let yahooInflight = 0;
const yahooWaiters = [];
const yahooPayloadInflight = new Map();

// Only one full-universe scan (all symbols) at a time — prevents alert/home/scanner stampedes.
let scanTail = Promise.resolve();
let priorityTail = Promise.resolve();
let preferPriority = false;
// Gold and the pinned pairs download the new candle first. Once that pass has
// published, the rest of the book may fetch the same candle.
let releaseRestFetch = false;
let dailyCursor = 0;
let restCursor = 0;
let pinCursor = 0;
const BOARD_ROW_CACHE = new Map();

let restCursorSeeded = false;
let restFailStreak = 0;
const missedIds = [];

function takeRestSlice(rest, count = 24) {
  if (!rest.length || count <= 0) return [];
  // A fresh server starts part-way through the book. Otherwise every restart
  // sits on the same first names and later pairs never get a signal.
  if (!restCursorSeeded) {
    // Exotics are ordered with liquid names first, so a fresh server starts there.
    restCursor = activeBook() === "exotics" ? 0 : Math.floor(Date.now() / 60_000) % rest.length;
    restCursorSeeded = true;
  }
  const size = Math.min(count, rest.length);
  const out = [];
  for (let index = 0; index < size; index += 1) out.push(rest[(restCursor + index) % rest.length]);
  restCursor = (restCursor + size) % rest.length;
  return out;
}

function takePinSlice(pin, count) {
  if (!pin.length || count <= 0) return [];
  const size = Math.min(count, pin.length);
  const out = [];
  for (let index = 0; index < size; index += 1) out.push(pin[(pinCursor + index) % pin.length]);
  pinCursor = (pinCursor + size) % pin.length;
  return out;
}
const M15_MS = 15 * 60 * 1000;
const PRIORITY_WINDOW_MS = 120_000;

function inPriorityWindow(now = Date.now()) {
  // First two minutes after each 15-minute close: refresh the pairs that can
  // still be placed, and do not let the rest of the catalog hold them.
  return now % M15_MS < PRIORITY_WINDOW_MS;
}

function isPrioritySymbol(id) {
  return isMetalFocus(id) || PIN_IDS.includes(id);
}

function barBucketStale(cached, bucketSeconds) {
  const bars = cached?.value?.bars;
  if (!Array.isArray(bars) || !bars.length) return true;
  const stamp = Date.parse(bars[bars.length - 1].time);
  if (!Number.isFinite(stamp)) return true;
  const bucketMs = bucketSeconds * 1000;
  return Math.floor(stamp / bucketMs) < Math.floor(Date.now() / bucketMs);
}

function withLock(tailName, fn) {
  const current = tailName === "priority" ? priorityTail : scanTail;
  const run = current.then(fn, fn);
  const next = run.then(
    () => undefined,
    () => undefined,
  );
  if (tailName === "priority") priorityTail = next;
  else scanTail = next;
  return run;
}

function withScanLock(fn) {
  return withLock("full", fn);
}

function yahooBudgetRemaining() {
  const now = Date.now();
  if (!YAHOO_BUDGET.startedAt || now - YAHOO_BUDGET.startedAt >= YAHOO_BUDGET.windowMs) {
    return YAHOO_BUDGET.limit;
  }
  return Math.max(0, YAHOO_BUDGET.limit - YAHOO_BUDGET.count);
}

async function waitForYahooRoom() {
  while (yahooBudgetRemaining() <= 0) {
    const started = YAHOO_BUDGET.startedAt || Date.now();
    const remain = YAHOO_BUDGET.windowMs - (Date.now() - started);
    await sleep(Math.max(250, Math.min(remain + 40, 5_000)));
  }
}

function takeYahooBudget() {
  const now = Date.now();
  if (!YAHOO_BUDGET.startedAt || now - YAHOO_BUDGET.startedAt >= YAHOO_BUDGET.windowMs) {
    YAHOO_BUDGET.startedAt = now;
    YAHOO_BUDGET.count = 0;
  }
  YAHOO_BUDGET.count += 1;
  return YAHOO_BUDGET.count <= YAHOO_BUDGET.limit;
}

function canBackgroundYahooRefresh() {
  return yahooInflight < YAHOO_MAX_INFLIGHT && yahooWaiters.length === 0 && yahooBudgetRemaining() > 4;
}

function yahooSlotLimit() {
  // Four desks share one Yahoo address. Each desk stays at two downloads
  // so a burst of failures does not blank the section being used.
  return activeBook() === "all" ? YAHOO_MAX_INFLIGHT : 2;
}

function acquireYahoo() {
  if (yahooInflight < yahooSlotLimit()) {
    yahooInflight += 1;
    return Promise.resolve(true);
  }
  if (yahooWaiters.length >= YAHOO_MAX_WAITERS) {
    // Refuse unbounded queues — callers must fall back to cache/stale.
    return Promise.resolve(false);
  }
  // Waiters inherit the released slot; do not re-increment here.
  return new Promise((resolve) => yahooWaiters.push(() => resolve(true)));
}

function releaseYahoo() {
  const next = yahooWaiters.shift();
  if (next) {
    next();
    return;
  }
  yahooInflight = Math.max(0, yahooInflight - 1);
}

function corsHeaders(request) {
  // Same-origin only (plus loopback for local builds). No third-party origin allowlist.
  const origin = request && request.headers ? request.headers.get("origin") || "" : "";
  if (!origin || !request || !request.url) return {};
  try {
    const apiHost = new URL(request.url).hostname;
    const originUrl = new URL(origin);
    const originHost = originUrl.hostname;
    const loopback = (host) => host === "localhost" || host === "127.0.0.1";
    if (originHost !== apiHost && !(loopback(originHost) && loopback(apiHost))) return {};
    return {
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "Content-Type",
      vary: "Origin",
    };
  } catch (_) {
    return {};
  }
}

function rememberResponse(key, value) {
  RESPONSE_CACHE.set(key, { at: Date.now(), value: Promise.resolve(value), pending: null, refreshing: false });
  if (RESPONSE_CACHE.size > 80) {
    const cutoff = Date.now() - 5 * 60_000;
    for (const [entryKey, entry] of RESPONSE_CACHE) {
      if (entry.at < cutoff) RESPONSE_CACHE.delete(entryKey);
    }
  }
  return value;
}

function publishPartial(key, value) {
  // Expose an early board while a cold build is still finishing (alerts must not wait on daily).
  const hit = RESPONSE_CACHE.get(key);
  if (hit) {
    hit.value = Promise.resolve(value);
    hit.at = Date.now();
    return value;
  }
  return rememberResponse(key, value);
}

function refreshResponse(key, builder) {
  const hit = RESPONSE_CACHE.get(key);
  if (hit && hit.refreshing) return;
  if (!canBackgroundYahooRefresh()) return;
  if (hit) hit.refreshing = true;
  Promise.resolve()
    .then(builder)
    .then((value) => rememberResponse(key, value))
    .catch(() => {
      const current = RESPONSE_CACHE.get(key);
      if (current) current.refreshing = false;
    });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isCompleteBoard(value) {
  if (!value || typeof value !== "object") return false;
  const phase = value.scan_phase;
  // Single-desk boards have no phase. Universe scans must reach the non-metal symbols
  // before Home treats an empty gold slice as "nothing is ready".
  if (!phase) return true;
  return phase === "m15" || phase === "complete";
}

function refreshCachedRowQuote(row, cachedAt, now = Date.now()) {
  if (!row || typeof row !== "object") return row;
  if (row.order_valid) {
    const lateReason = lateEntryReason(row, row.price);
    if (lateReason) {
      return {
        ...row,
        action: "WAITING_FOR_CONFIRMATION",
        order_valid: false,
        held_by_gate: true,
        gate: "late",
        gate_detail: "price moved beyond the entry window",
        plan: lateReason,
      };
    }
    const style = deskStyle(row.style);
    const availableAt = signalAvailableAt(row, style);
    if (Number.isFinite(availableAt) && now - availableAt > readyDeliveryToleranceMs(style)) {
      const delayMinutes = Math.floor((now - availableAt) / 60_000);
      return {
        ...row,
        action: "WAITING_FOR_CONFIRMATION",
        order_valid: false,
        held_by_gate: true,
        gate: "late",
        gate_detail: `signal reached the board ${delayMinutes}m after confirmation`,
        plan: "This setup is hidden because it reached the board too late to place safely.",
      };
    }
  }
  const age = Number(row.age_seconds);
  if (!Number.isFinite(age)) return row;
  const checkedAt = Date.parse(row.quote_checked_at) || cachedAt;
  const currentAge = Math.max(age, age + Math.max(0, (now - checkedAt) / 1000));
  if (!row.order_valid) return { ...row, age_seconds: currentAge };
  // Keep a Ready ticket for the whole Home countdown. Aging it out after 90s
  // was deleting later pairs while gold was still on the card.
  const keepFor = isPosition(row.style) ? 10 * 60 * 60 : readyHorizonMs(deskStyle(row.style)) / 1000;
  if (currentAge <= keepFor) return { ...row, age_seconds: currentAge };
  return {
    ...row,
    action: "WAITING_FOR_CONFIRMATION",
    fresh: false,
    order_valid: false,
    held_by_gate: true,
    gate: "quote",
    gate_detail: `public quote is ${Math.floor(currentAge)}s old`,
    plan: "This setup is hidden because its public quote is too old to place a timely order.",
    age_seconds: currentAge,
  };
}

function refreshCachedBoardQuotes(board, cachedAt) {
  if (!board || typeof board !== "object") return board;
  const now = Date.now();
  const refreshRows = (rows) => Array.isArray(rows) ? rows.map((row) => refreshCachedRowQuote(row, cachedAt, now)) : rows;
  const next = { ...board };
  for (const key of ["rows", "trades", "ready", "quotes"]) {
    if (Array.isArray(board[key])) next[key] = refreshRows(board[key]);
  }
  if (Array.isArray(next.ready)) {
    next.ready = next.ready.filter((row) => row && row.order_valid && row.fresh && (row.action === "BUY" || row.action === "SELL"));
    next.qualified = next.ready.length;
    next.follow = next.ready[0] ? { ...next.ready[0], headline: `Follow ${next.ready[0].action} ${next.ready[0].instrument_id}` } : null;
  }
  if (board.follow) next.follow = refreshCachedRowQuote(board.follow, cachedAt, now);
  if (next.follow && (!next.follow.order_valid || !next.follow.fresh)) next.follow = null;
  return next;
}

function scanPhaseRank(value) {
  const phase = value && value.scan_phase;
  if (!phase) return value ? 4 : -1;
  if (phase === "complete") return 5;
  if (phase === "m15") return 4;
  if (phase === "rest") return 3;
  if (phase === "priority" || phase === "pins") return 2;
  if (phase === "metals") return 1;
  if (phase === "metals_quotes") return 0;
  return 1;
}

async function cachedResponse(key, ttlMs, builder) {
  const hit = RESPONSE_CACHE.get(key);
  const now = Date.now();
  if (hit && hit.value) {
    const snap = await hit.value;
    const complete = isCompleteBoard(snap);
    if (complete && now - hit.at < ttlMs) return refreshCachedBoardQuotes(snap, hit.at);
    if (complete && hit.pending) return refreshCachedBoardQuotes(snap, hit.at);
    // Serve a finished board immediately; refresh in the background so polls stay sharp.
    if (complete && now - hit.at < RESPONSE_STALE_MS) {
      refreshResponse(key, builder);
      return refreshCachedBoardQuotes(snap, hit.at);
    }
    // A gold-only partial must not stick for the stale window while FX is still scanning.
    if (hit.pending) return hit.pending;
  } else if (hit && hit.pending && now - hit.at < RESPONSE_STALE_MS) {
    return hit.pending;
  }
  const pending = Promise.resolve()
    .then(builder)
    .then((value) => rememberResponse(key, value))
    .catch((error) => {
      const previous = RESPONSE_CACHE.get(key);
      if (previous && previous.value) return previous.value;
      RESPONSE_CACHE.delete(key);
      throw error;
    });
  RESPONSE_CACHE.set(key, { at: now, value: hit && hit.value ? hit.value : null, pending, refreshing: true });
  return pending;
}

// Home/style=all can paint its first useful metals board while the wider universe scans.
async function awaitBoardOrPartial(key, ttlMs, builder, { waitPartialMs = 8_000, minRank = 1 } = {}) {
  const pending = cachedResponse(key, ttlMs, builder);
  const deadline = Date.now() + waitPartialMs;
  let best = null;
  while (Date.now() < deadline) {
    const raced = await Promise.race([
      pending.then((value) => ({ done: true, value })),
      sleep(100).then(() => ({ done: false })),
    ]);
    let snap = raced.done ? raced.value : null;
    if (!snap) {
      const current = RESPONSE_CACHE.get(key);
      if (current && current.value) {
        try {
          snap = await current.value;
        } catch (_) {
          snap = null;
        }
      }
    }
    const emptyPins = snap && snap.scan_phase === "pins" && !(Array.isArray(snap.rows) && snap.rows.length) && !(Array.isArray(snap.quotes) && snap.quotes.length);
    if (snap && !emptyPins && (best == null || scanPhaseRank(snap) >= scanPhaseRank(best))) best = snap;
    if (raced.done && raced.value && !(raced.value.scan_phase === "pins" && !(Array.isArray(raced.value.rows) && raced.value.rows.length) && !(Array.isArray(raced.value.quotes) && raced.value.quotes.length))) return raced.value;
    if (best && scanPhaseRank(best) >= minRank) return best;
  }
  if (best) return best;
  // A dedicated desk must answer even when the first charts are still downloading.
  // Waiting here was leaving the home screen on a request that never returned.
  if (activeBook() !== "all") {
    const current = RESPONSE_CACHE.get(key);
    if (current && current.value) {
      try {
        const snap = await current.value;
        if (snap) return snap;
      } catch (_) {
        // Fall through to a light board so the poll can try again.
      }
    }
    return {
      pair_book: activeBook(),
      book_label: bookLabel(),
      scan_phase: "pins",
      rows: [],
      trades: [],
      quotes: [],
      symbols_total: 0,
      symbols_live: 0,
      symbols_unavailable: 0,
    };
  }
  return pending;
}

function cachedOrNull(key) {
  const hit = RESPONSE_CACHE.get(key);
  if (!hit) return null;
  if (hit.value) return hit.value;
  if (hit.pending) return hit.pending;
  return null;
}

function clientKey(request) {
  const headers = request.headers;
  const forwarded = headers.get("x-forwarded-for") || headers.get("cf-connecting-ip") || headers.get("x-real-ip") || "";
  const ip = forwarded.split(",")[0].trim();
  return ip || "anonymous";
}

function rateBucketKey(route, request) {
  return `${route}:${clientKey(request)}`;
}

function takeRate(route, request) {
  const rule = RATE_LIMITS[route] || RATE_LIMITS.default;
  const key = rateBucketKey(route, request);
  const now = Date.now();
  let bucket = RATE_BUCKETS.get(key);
  if (!bucket || now - bucket.startedAt >= rule.windowMs) {
    bucket = { startedAt: now, count: 0 };
    RATE_BUCKETS.set(key, bucket);
  }
  if (RATE_BUCKETS.size > 4000) {
    for (const [entryKey, entry] of RATE_BUCKETS) {
      if (now - entry.startedAt >= 5 * 60_000) RATE_BUCKETS.delete(entryKey);
    }
  }
  bucket.count += 1;
  if (bucket.count > rule.limit) {
    const retryAfter = Math.max(1, Math.ceil((rule.windowMs - (now - bucket.startedAt)) / 1000));
    return { ok: false, retryAfter, limit: rule.limit };
  }
  return { ok: true, remaining: Math.max(0, rule.limit - bucket.count), limit: rule.limit };
}

function staleFromCache(cacheKey, request, reason = "rate_limit_stale") {
  if (!cacheKey) return null;
  const cached = RESPONSE_CACHE.get(cacheKey);
  if (!cached) return null;
  const bodyPromise = cached.value || cached.pending;
  if (!bodyPromise) return null;
  return Promise.resolve(bodyPromise).then((body) =>
    json(
      { ...refreshCachedBoardQuotes(body, cached.at), detail: undefined, cache: reason, orders_sent: false },
      200,
      request,
    ),
  );
}

function rateLimited(route, request, cacheKey = null) {
  const result = takeRate(route, request);
  if (result.ok) return null;
  // Prefer a slightly stale board over failing the desk when a client polls too fast.
  const stale = staleFromCache(cacheKey, request);
  if (stale) return stale;
  return new Response(JSON.stringify({ detail: "Too many requests. Slow down and try again.", orders_sent: false }), {
    status: 429,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
      "retry-after": String(result.retryAfter),
      "x-ratelimit-limit": String(result.limit),
      ...corsHeaders(request),
    },
  });
}

async function rateLimitedHeavy(route, request, cacheKey) {
  // Cap fan-out endpoints twice: per-route and a shared heavy bucket.
  const limited = await rateLimited(route, request, cacheKey);
  if (limited) return limited;
  const heavy = await rateLimited("heavy", request, cacheKey);
  return heavy;
}

const coldBuilders = new Map();

function boardPartialOptions(route, book = activeBook()) {
  if (route !== "observer_all") return undefined;
  if (book === "focus" || book === "focus2") return { waitPartialMs: 6_000, minRank: 2 };
  if (book === "all") return { waitPartialMs: 4_500, minRank: 1 };
  return { waitPartialMs: 6_000, minRank: 2 };
}

async function serveBoard(route, request, cacheKey, ttlMs, builder, { heavy = false } = {}) {
  // Cache-first: warm desks never burn the Yahoo budget or trip 429s.
  const hit = RESPONSE_CACHE.get(cacheKey);
  const now = Date.now();
  if (hit && hit.value && now - hit.at < RESPONSE_STALE_MS) {
    let snap = null;
    try {
      snap = await hit.value;
    } catch (_) {
      snap = null;
    }
    // A board that already contains a scanned phase is returned immediately.
    // Waiting here was holding Ready cards behind the next chart download.
    const emptyPassEarly = snap && snap.scan_phase === "pins" && !(Array.isArray(snap.rows) && snap.rows.length) && !(Array.isArray(snap.quotes) && snap.quotes.length);
    if (snap && scanPhaseRank(snap) >= 1 && !emptyPassEarly) {
      // Complete boards refresh on their normal TTL. A priority board stays
      // up for 20s so the candle-close pass is not downloaded again every poll.
      const emptyPass = snap.scan_phase === "pins" && !(Array.isArray(snap.rows) && snap.rows.length) && !(Array.isArray(snap.quotes) && snap.quotes.length);
      const holdMs = isCompleteBoard(snap) ? ttlMs : (emptyPass ? 3_000 : 20_000);
      // A scan that stops publishing must not freeze the desk on the first pairs.
      const pendingStuck = Boolean(hit.pending) && now - hit.at >= 20_000;
      if (pendingStuck) hit.pending = null;
      if ((now - hit.at >= holdMs && !hit.pending) || pendingStuck) void cachedResponse(cacheKey, ttlMs, builder);
      return json(refreshCachedBoardQuotes(snap, hit.at), 200, request);
    }
  }
  if (hit && hit.pending && !heavy) {
    return json(await cachedResponse(cacheKey, ttlMs, builder), 200, request);
  }
  // One cold builder per key — parallel callers share the same fan-out.
  let gate = coldBuilders.get(cacheKey);
  if (!gate) {
    gate = (async () => {
      const limited = heavy ? await rateLimitedHeavy(route, request, cacheKey) : await rateLimited(route, request, cacheKey);
      if (limited) return limited;
      // Metals (rank 1) return as soon as they publish. Home polls again for the rest.
      // Ready gates are unchanged — this only shortens how long the HTTP call waits.
      const partialOptions = boardPartialOptions(route, bookFromCacheKey(cacheKey));
      const body = heavy
        ? await awaitBoardOrPartial(cacheKey, ttlMs, builder, partialOptions)
        : await cachedResponse(cacheKey, ttlMs, builder);
      return json(body, 200, request);
    })().finally(() => {
      queueMicrotask(() => coldBuilders.delete(cacheKey));
    });
    coldBuilders.set(cacheKey, gate);
  } else if (heavy) {
    // Another caller already started the cold build — take a partial as soon as it lands.
    const partialOptions = boardPartialOptions(route, bookFromCacheKey(cacheKey));
    const body = await awaitBoardOrPartial(cacheKey, ttlMs, builder, partialOptions);
    return json(body, 200, request);
  }
  // Clone so every waiter can read the body safely.
  return (await gate).clone();
}

export async function handle(request) {
  if (request.method === "OPTIONS") {
    const headers = {
      "cache-control": "no-store",
      "access-control-max-age": "86400",
      ...corsHeaders(request),
    };
    if (!headers["access-control-allow-origin"]) {
      return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
    }
    return new Response(null, { status: 204, headers });
  }
  const url = new URL(request.url);
  requestBook = url.searchParams.get("book") || url.searchParams.get("pair_book") || "";
  trendlineTf = normalizeTrendlineTf(url.searchParams.get("tl_tf") || "M15");
  const parts = url.pathname.split("/").filter(Boolean);
  // Support project Pages paths like /liquidity-pro-webapp/api/observer.
  const apiAt = parts.indexOf("api");
  const api = apiAt === -1 ? parts : parts.slice(apiAt + 1);
  try {
    if (api[0] === "health") return json({ status: "ok", service: "liquiditypro", automated_execution: false, orders_sent: false, pair_book: activeBook(), book_label: bookLabel() }, 200, request);
    const trail = url.searchParams.get("trail") !== "0";
    const shadow = url.searchParams.get("shadow") === "1";
    const requested = url.searchParams.get("style");
    if (request.method !== "GET" && request.method !== "HEAD" && !(request.method === "POST" && api[0] === "backtests")) {
      return json({ detail: "Method not allowed", orders_sent: false }, 405, request);
    }
    if (requested === "all" && api[0] === "observer" && !api[1]) {
      const book = requestedBook();
      return serveBoard("observer_all", request, `orderBoard:${book}:${trail}${shadow ? ":shadow" : ""}:${trendlineTf}`, RESPONSE_TTL_MS.orderBoard, () => withBook(book, () => orderBoard(trail, shadow)), { heavy: true });
    }
    const style = deskStyle(requested);
    if (api[0] === "dashboard") {
      return serveBoard("dashboard", request, `dashboard:${trail}`, RESPONSE_TTL_MS.dashboard, () => dashboard(trail));
    }
    if (api[0] === "alerts") {
      // Alerts reuse the shared order board — rate-limit cold fan-out only.
      const book = requestedBook();
      return serveBoard("alerts", request, `alerts:${book}:${trail}`, RESPONSE_TTL_MS.alerts, () => withBook(book, () => alerts(trail)), { heavy: true });
    }
    if (api[0] === "observer" && api[1]) {
      const limited = await rateLimited("charts", request);
      if (limited) return limited;
      return json(await chart(decodeURIComponent(api[1]), url.searchParams.get("timeframe") || "M15", trail, style), 200, request);
    }
    if (api[0] === "observer") {
      return serveBoard("observer", request, `board:${style}:${trail}${shadow ? ":shadow" : ""}:${style === "trendline" ? trendlineTf : "M15"}`, RESPONSE_TTL_MS.board, () => board(trail, style, shadow));
    }
    if (api[0] === "charts" && api[1]) {
      const limited = await rateLimited("charts", request);
      if (limited) return limited;
      return json(await chart(decodeURIComponent(api[1]), url.searchParams.get("timeframe") || "M15", trail), 200, request);
    }
    if (api[0] === "scanner") {
      return serveBoard("scanner", request, "scanner", RESPONSE_TTL_MS.scanner, () => scanner(), { heavy: true });
    }
    if (request.method === "POST" && api[0] === "backtests") {
      const limited = await rateLimited("backtests", request);
      if (limited) return limited;
      const body = await request.json().catch(() => ({}));
      return json(await runBacktestSafe(body || {}), 200, request);
    }
    return json({ detail: "Not found" }, 404, request);
  } catch (error) {
    return json({ detail: "The public prices could not be read.", orders_sent: false }, 502, request);
  }
}

function json(body, status = 200, request = null) {
  const payload = body && typeof body === "object" && !Array.isArray(body)
    ? { ...body, server_sent_at: new Date().toISOString() }
    : body;
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "content-type": "application/json",
      ...HEADERS,
      ...corsHeaders(request),
    },
  });
}

function isWeekend() {
  // Match UI / SW weekend session: Saturday–Sunday in Asia/Karachi (PKT, UTC+5).
  const day = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Karachi", weekday: "short" }).format(new Date());
  return day === "Sat" || day === "Sun";
}

function deskStyle(value) {
  return value === "price" || value === "swing" || value === "position" || value === "breakout" || value === "trendline" || value === "stoplevel" || value === "smc" || value === "flow"
    ? value
    : "liquidity";
}

const DESK_STYLES = ["liquidity", "price", "swing", "breakout", "trendline", "position", "stoplevel", "smc"];

const DESK = {
  liquidity: {
    label: "Liquidity",
    instruction: "You place every trade. This desk follows a liquidity sweep where the heatmap shows stacked liquidity, then a close back through that level. Nothing is sent to a broker.",
  },
  price: {
    label: "Price action",
    instruction: "You place every trade. This desk waits for an engulfing candle that turns a short push, with EMA and swing confluence. A rejection wick alone is not an entry. Entry is that candle's close, and the stop sits beyond the candle. Nothing is sent to a broker.",
  },
  swing: {
    label: "Swing trades",
    instruction: "You place every trade. This desk follows a pullback to the last swing in the direction of the trend. The stop sits beyond that swing. Nothing is sent to a broker.",
  },
  breakout: {
    label: "Breakout",
    instruction: "You place every trade. This desk waits for a tight consolidation, then a strong close through the range with follow-through. Stop sits back inside the box. Nothing is sent to a broker.",
  },
  trendline: {
    label: "Trendline",
    instruction: "You place every trade. This desk draws the latest pivot trendline, then waits for a close through that line. A buy needs a close above a falling high line. A sell needs a close below a rising low line. The next candle must still hold beyond the line. Nothing is sent to a broker.",
  },
  position: {
    label: "Position trades",
    instruction: "You place every trade. This desk holds for about 3–6 months on the daily chart: EMA50/EMA200 trend filter, pullback to EMA20, and the last closed monthly candle must agree. Stop is structure/ATR. TP1 is 2R, TP2 is 3R, and TP3 is 5R. Nothing is sent to a broker.",
  },
  stoplevel: {
    label: "Stop entry",
    instruction: "You place every trade. This desk uses the 4-hour chart only. The swept level must already have been touched twice. The daily position trend and the last closed monthly candle must agree. After that 4-hour level is swept and reclaimed, the limit sits on that level. The stop is beyond the sweep extreme. The first target is the next real 4-hour level that pays at least twice the risk. Nothing is sent to a broker.",
  },
  smc: {
    label: "SMC BOS pullback",
    instruction: "You place every trade. SMC Multi-Timeframe BOS Pullback & Order Block. Weekly and daily structure must agree. A 4-hour or daily break of structure needs a displacement of at least 2 ATR. The order sits on the unmitigated order block in discount for a buy or premium for a sell, and only after a rejection or as a limit with a cancel. The stop is beyond the protected swing. TP1 is 2R, TP2 is 3R, and TP3 is the next daily or weekly pool. Nothing is sent to a broker.",
  },
  flow: {
    label: "Large orders",
    instruction: "You place every trade. This desk uses the last 1–2 hours of large public fills, the same feed as the large-order observer. A signal needs a clear buy or sell imbalance, and the 1-hour and 4-hour trend must agree. The stop sits beyond the latest swing. TP1 is 2R. Nothing is sent to a broker.",
  },
};

// Sample-maturity trust from the 26 Dec 2026 full-book replay of the current rules.
// These are measured public-candle results, not a profit promise and not Exness fills.
const DESK_TRUST = {
  liquidity: {
    score: 74,
    label: "Solid",
    tone: "solid",
    deep_win_rate: 0.592,
    deep_closed: 2685,
    note: "Full-book replay: 59.2% on 2685 closed trades, profit factor 3.69. Public candles, not Exness fills.",
  },
  swing: {
    score: 76,
    label: "Solid",
    tone: "solid",
    deep_win_rate: 0.605,
    deep_closed: 859,
    note: "Full-book replay: 60.5% on 859 closed trades, profit factor 4.29. Public candles, not Exness fills.",
  },
  position: {
    score: 46,
    label: "Unsettled",
    tone: "unsettled",
    deep_win_rate: 0.369,
    deep_closed: 569,
    note: "Full-book replay: 36.9% on 569 closed trades, profit factor 1.21. Win rate is unsettled.",
  },
  trendline: {
    score: 38,
    label: "Unsettled",
    tone: "unsettled",
    deep_win_rate: 0.364,
    deep_closed: 544,
    note: "31 Dec 2026 trendline-break replay on 15-minute public candles: 36.4% on 544 closed trades, profit factor 1.25. This is not a high win rate, and it is not an Exness fill.",
  },
  price: {
    score: 44,
    label: "Unsettled",
    tone: "unsettled",
    deep_win_rate: 0.379,
    deep_closed: 2057,
    note: "Full-book replay: 37.9% on 2057 closed trades, profit factor 1.59. Win rate is unsettled.",
  },
  breakout: {
    score: 45,
    label: "Thin sample",
    tone: "thin",
    deep_win_rate: 0.407,
    deep_closed: 81,
    note: "Full-book replay: 40.7% on 81 closed trades, profit factor 1.51. Sample is still thin.",
  },
  stoplevel: {
    score: 48,
    label: "Thin sample",
    tone: "thin",
    deep_win_rate: 0.393,
    deep_closed: 61,
    note: "Full-book replay: 39.3% on 61 closed trades, profit factor 2.02. Sample is still thin.",
  },
  smc: {
    score: 47,
    label: "Thin sample",
    tone: "thin",
    deep_win_rate: 0.352,
    deep_closed: 54,
    note: "Full-book replay: 35.2% on 54 closed trades, profit factor 2.32. Sample is still thin.",
  },
  flow: {
    score: 50,
    label: "Placement",
    tone: "unsettled",
    deep_win_rate: null,
    deep_closed: 0,
    note: "Large-fill desk. No separate deep sample, so this is not a measured win rate.",
  },
};

function deskTrust(style) {
  const key = deskStyle(style);
  const trust = DESK_TRUST[key] || DESK_TRUST.liquidity;
  return {
    trust_score: trust.score,
    trust_label: trust.label,
    trust_short: `${trust.label} ${trust.score}`,
    trust_tone: trust.tone,
    trust_note: trust.note,
    deep_win_rate: trust.deep_win_rate,
    deep_closed: trust.deep_closed,
  };
}

function isPosition(style) {
  return style === "position";
}

const TRENDLINE_TIMEFRAMES = {
  M5: { interval: "5m", range: "60d", deepRange: "60d", seconds: 5 * 60, label: "5m" },
  M15: { interval: "15m", range: "1mo", deepRange: "60d", seconds: 15 * 60, label: "15m" },
  M30: { interval: "30m", range: "60d", deepRange: "60d", seconds: 30 * 60, label: "30m" },
  H1: { interval: "60m", range: "6mo", deepRange: "1y", seconds: 60 * 60, label: "1h" },
  H4: { interval: "60m", range: "6mo", deepRange: "1y", seconds: 4 * 60 * 60, label: "4h", aggregate: 4 * 60 * 60 },
  D1: { interval: "1d", range: "2y", deepRange: "5y", seconds: 24 * 60 * 60, label: "1D" },
};

let trendlineTf = "M15";

function normalizeTrendlineTf(value) {
  const key = String(value || "").toUpperCase();
  if (key === "5M" || key === "M5") return "M5";
  if (key === "15M" || key === "M15") return "M15";
  if (key === "30M" || key === "M30") return "M30";
  if (key === "1H" || key === "H1" || key === "60M") return "H1";
  if (key === "4H" || key === "H4") return "H4";
  if (key === "1D" || key === "D1" || key === "D") return "D1";
  return "M15";
}

function trendlineSpec() {
  return TRENDLINE_TIMEFRAMES[trendlineTf] || TRENDLINE_TIMEFRAMES.M15;
}

function readyHorizonMs(style) {
  // Match Home / SW. 75m gives a confirmed ticket time to be placed before it drops to history.
  if (isPosition(style) || (style === "trendline" && trendlineTf === "D1")) return 3 * 24 * 60 * 60 * 1000;
  if (style === "trendline") return Math.max(75 * 60 * 1000, trendlineSpec().seconds * 5 * 1000);
  return 75 * 60 * 1000;
}

function readyDeliveryToleranceMs(style) {
  // Same window Home counts down. A full-book scan can reach a pair after the
  // candle has been closed for a while; that ticket still belongs on Home
  // until this window ends. lateEntryReason still hides it if price has
  // already reached TP1 or run too far from the entry.
  return readyHorizonMs(style);
}

function signalAvailableAt(row, style = deskStyle(row && row.style)) {
  const setupMs = Date.parse((row && (row.setup_time || row.candle_time)) || "");
  return Number.isFinite(setupMs) ? setupMs + candleCloseOffsetMs(style) : NaN;
}

// How many closed bars after confirmation a live ticket may still count as ready.
function liveReadyBars(style) {
  return isPosition(style) ? 2 : 8;
}

function confirmIsLive(closed, confirmIndex, style = "liquidity") {
  if (!closed.length || confirmIndex == null || confirmIndex < 0) return false;
  return closed.length - 1 - confirmIndex <= liveReadyBars(style);
}

function candleCloseOffsetMs(style) {
  if (isPosition(style)) return 24 * 60 * 60 * 1000;
  if (style === "trendline") return trendlineSpec().seconds * 1000;
  return 15 * 60 * 1000;
}

function poolConcurrency() {
  // Keep at or below the Yahoo slot limit so desks share one polite queue.
  return yahooSlotLimit();
}

async function board(trail = true, style = "liquidity", shadow = false) {
  // Single-desk boards must not wait behind Home's style=all scan lock — that was
  // starving the Home liquidity fallback and showing "Prices are not loading".
  return boardLocked(trail, style, shadow);
}

async function boardLocked(trail = true, style = "liquidity", shadow = false) {
  const ids = liveScanIds();
  const { metals, pin, rest } = splitBook(ids);
  const scanIds = [...metals, ...pin, ...rest];
  const fresh = (await mapPool(scanIds, poolConcurrency(), (id) => rowFor(id, trail, style, shadow))).filter(Boolean);
  const scanned = new Set(scanIds);
  const rememberedKey = `${style}:${trail ? 1 : 0}:${shadow ? 1 : 0}`;
  const remembered = BOARD_ROW_CACHE.get(rememberedKey) || [];
  const rows = [...fresh, ...remembered.filter((row) => row && !scanned.has(row.instrument_id))];
  BOARD_ROW_CACHE.set(rememberedKey, rows);
  const pinRank = (id) => {
    const index = PIN_IDS.indexOf(id);
    return index === -1 ? PIN_IDS.length : index;
  };
  rows.sort((a, b) => compareTradeRows(a, b) || pinRank(a.instrument_id) - pinRank(b.instrument_id) || rank(b) - rank(a) || weekendBias(b) - weekendBias(a) || a.instrument_id.localeCompare(b.instrument_id));
  for (const row of rows) delete row.moves;
  const ready = rows.filter((row) => (row.action === "BUY" || row.action === "SELL") && row.fresh && row.order_valid);
  ready.sort(compareTradeRows);
  const follow = ready[0] ? { ...ready[0], headline: `Follow ${ready[0].action} ${ready[0].instrument_id}` } : null;
  const marked = rows.filter((row) => row.entry != null && row.stop != null);
  const drawn = follow || (marked[0] ? { ...marked[0], headline: `${marked[0].instrument_id} plan` } : null);
  return {
    manual: true,
    orders_sent: false,
    title: DESK[style].label,
    style,
    style_label: DESK[style].label,
    instruction: DESK[style].instruction,
    weekend: isWeekend(),
    trail,
    qualified: ready.length,
    follow,
    drawn,
    ready,
    rows,
    record: sumRecords(rows),
    exness_only: true,
    pair_book: activeBook(),
    book_label: bookLabel(),
    ...scanMeta(ids.length, rows),
  };
}

function scanMeta(symbolsTotal, rows) {
  let symbolsLive = 0;
  let symbolsUnavailable = 0;
  let gatedCount = 0;
  const seen = new Set();
  for (const row of rows || []) {
    const id = row.instrument_id;
    if (id && !seen.has(id)) {
      seen.add(id);
      if (row.data_status === "unavailable" || row.quote_status === "unavailable") symbolsUnavailable += 1;
      else if (row.fresh || row.data_status === "live" || row.data_status === "delayed") symbolsLive += 1;
    }
    if (row.gate) gatedCount += 1;
  }
  return {
    symbols_total: symbolsTotal,
    symbols_live: symbolsLive,
    symbols_unavailable: symbolsUnavailable,
    gated_count: gatedCount,
  };
}

function compareTradeRows(a, b) {
  const trailA = a.manage_stage === "aim_be" || a.manage_stage === "aim_tp3" ? 1 : 0;
  const trailB = b.manage_stage === "aim_be" || b.manage_stage === "aim_tp3" ? 1 : 0;
  if (trailB !== trailA) return trailB - trailA;
  const metalA = isMetalFocus(a.instrument_id) ? 1 : 0;
  const metalB = isMetalFocus(b.instrument_id) ? 1 : 0;
  if (metalB !== metalA) return metalB - metalA;
  if (metalA && metalB) {
    const metalOrder = metalFocusRank(a.instrument_id) - metalFocusRank(b.instrument_id);
    if (metalOrder !== 0) return metalOrder;
  }
  const trust = (b.trust_score ?? 0) - (a.trust_score ?? 0);
  if (trust) return trust;
  const wr = (b.win_rate ?? -1) - (a.win_rate ?? -1);
  if (wr) return wr;
  return String(a.instrument_id).localeCompare(String(b.instrument_id));
}

function finishOrderBoard(trail, trades, buckets, meta = null, quotes = []) {
  const book = activeBook();
  trades = trades
    .filter((row) => row && inActiveBook(row.instrument_id))
    .map((row) => ({ ...row, symbol_book: symbolBook(row.instrument_id) }));
  quotes = (quotes || []).filter((row) => row && inActiveBook(row.instrument_id));
  if (book !== "all") {
    trades = trades.filter((row) => row.symbol_book === book);
  }
  trades.sort(compareTradeRows);
  const strategies = DESK_STYLES.map((style) => finishScore(style, buckets[style]));
  strategies.sort((a, b) => (b.quality_score ?? b.win_rate ?? -1) - (a.quality_score ?? a.win_rate ?? -1) || (b.win_rate ?? -1) - (a.win_rate ?? -1) || b.closed_trades - a.closed_trades || b.account_end - a.account_end);
  const totals = strategyTotals(strategies);
  const quoteRows = Array.isArray(quotes) ? quotes.slice() : [];
  quoteRows.sort((a, b) => metalFocusRank(a.instrument_id) - metalFocusRank(b.instrument_id) || String(a.instrument_id).localeCompare(String(b.instrument_id)));
  return {
    manual: true,
    orders_sent: false,
    style: "all",
    style_label: "All desks",
    title: "Open orders",
    instruction: "Gold and silver (XAUUSD / XAGUSD) are scanned and ranked first. A trade leaves this list when its time is out. Highest desk trust first, then win rate. Trust is sample maturity from deep backtests, not a profit promise.",
    metal_focus: METAL_FOCUS_IDS.slice(),
    weekend: isWeekend(),
    trail,
    qualified: trades.length,
    trades,
    rows: trades,
    // Full symbol quote list so Home always has prices even when nothing is ready.
    quotes: quoteRows,
    record: sumRecords(trades),
    best: strategies[0] || null,
    strategies,
    strategy_totals: totals,
    total_win_rate: totals.total_win_rate,
    scoreboard_updated_at: new Date().toISOString(),
    exness_only: true,
    pair_book: activeBook(),
    book_label: bookLabel(),
    ...(meta || {}),
  };
}

function warmDailyCached(id) {
  const key = id === "XAUUSD247" ? "xau247:1d" : `daily:${id}`;
  const hit = cache.get(key);
  if (!hit || !hit.value || !Array.isArray(hit.value.bars) || !hit.value.bars.length) return null;
  return hit.value;
}

async function buildAlertBoard(trail = true) {
  return withScanLock(() => buildAlertBoardLocked(trail));
}

function scoreAlertItem(item, trail, trades) {
  if (!item || !Array.isArray(item.bars)) return;
  for (const style of ["liquidity", "price", "swing", "breakout", "trendline"]) {
    try {
      const row = rowFromLoaded(item.id, style === "trendline" && item.trendline ? item.trendline : item, trail, style);
      delete row.moves;
      const update = row.manage_stage === "aim_be" || row.manage_stage === "aim_tp3";
      if (row.order_valid || update) trades.push(row);
    } catch (_) {}
  }
  try {
    const daily = warmDailyCached(item.id);
    if (!daily) return;
    const row = rowFromLoaded(item.id, daily, trail, "position");
    delete row.moves;
    const update = row.manage_stage === "aim_be" || row.manage_stage === "aim_tp3";
    if (row.order_valid || update) trades.push(row);
  } catch (_) {}
}

async function buildAlertBoardLocked(trail = true) {
  // Alert path: M15 only + already-warm daily cache. Never block sirens on fresh daily Yahoo.
  // Metals first so gold/silver ready tickets siren before the wider universe scan finishes.
  const ids = liveScanIds();
  const { metals, pin, rest: tail } = splitBook(ids);
  const restTail = inPriorityWindow() && !releaseRestFetch ? [] : tail;
  const rest = [...pin, ...restTail];
  const trades = [];
  const metalLoaded = (await mapPool(metals, poolConcurrency(), async (id) => {
    const source = await loadScan(id);
    return { id, ...source };
  })).filter(Boolean);
  await warmDaily(metalLoaded.map((item) => item.id));
  for (const item of metalLoaded) scoreAlertItem(item, trail, trades);
  if (trades.length) {
    trades.sort(compareTradeRows);
    publishPartial(`alertBoard:${activeBook()}:${trail}`, { rows: trades.slice(), trail, weekend: isWeekend(), alert_fast: true, metal_focus: METAL_FOCUS_IDS.slice() });
    publishPartial(`alerts:${trail}`, alertsPayload(trades.slice(), "alertBoard_metals", trail));
  }
  const restLoaded = (await mapPool(rest, poolConcurrency(), async (id) => {
    const source = await loadScan(id);
    return { id, ...source };
  })).filter(Boolean);
  await warmDaily(restLoaded.map((item) => item.id));
  for (const item of restLoaded) scoreAlertItem(item, trail, trades);
  trades.sort(compareTradeRows);
  return { rows: trades, trail, weekend: isWeekend(), alert_fast: true, metal_focus: METAL_FOCUS_IDS.slice() };
}

function alertsFromRows(rows) {
  const notices = [];
  for (const row of rows || []) {
    const style = deskStyle(row.style);
    const signalAge = Date.now() - signalAvailableAt(row, style);
    const tooLate = Number.isFinite(signalAge)
      && (signalAge > readyDeliveryToleranceMs(style) || signalAge > readyHorizonMs(style));
    const manageUpdate = row.manage_stage === "aim_be" || row.manage_stage === "aim_tp3";
    const quoteCheckedAt = Date.parse(row.quote_checked_at || "") || Date.now();
    const quoteAge = Number.isFinite(Number(row.age_seconds))
      ? Number(row.age_seconds) + Math.max(0, (Date.now() - quoteCheckedAt) / 1000)
      : Infinity;
    const maxAlertQuoteAge = isPosition(style) ? 10 * 60 * 60 : readyHorizonMs(style) / 1000;
    const readySignal = (row.action === "BUY" || row.action === "SELL") && row.fresh && row.order_valid && quoteAge <= maxAlertQuoteAge && !tooLate;
    if (!readySignal && !(manageUpdate && (row.action === "BUY" || row.action === "SELL") && row.entry != null && row.stop != null)) continue;
    const trust = deskTrust(style);
    const baseId = `${style}:${row.instrument_id}:${row.action}:${row.setup_time || row.candle_time || row.entry}`;
    notices.push({
      id: manageUpdate ? `${baseId}:trail:${row.manage_stage}` : baseId,
      style,
      desk: DESK[style].label,
      type: manageUpdate ? `trail_${row.manage_stage}` : `signal_${String(row.action).toLowerCase()}`,
      instrument_id: row.instrument_id,
      action: row.action,
      manage_stage: row.manage_stage || null,
      manage_stop: row.manage_stop ?? row.stop,
      manage_aim: row.manage_aim ?? row.tp2 ?? row.tp1,
      message: manageUpdate ? (row.trail || row.plan) : row.plan,
      entry: row.entry,
      stop: manageUpdate ? (row.manage_stop ?? row.stop) : row.stop,
      tp1: row.tp1,
      tp2: row.tp2,
      tp3: row.tp3,
      appeared_at: row.setup_time || row.candle_time,
      appeared_pkt: row.signal_pkt,
      appeared_label: row.signal_label,
      signal_label: row.candle_label,
      data_status: row.data_status,
      created_at: row.candle_time,
      trust_score: row.trust_score ?? trust.trust_score,
      trust_label: row.trust_label ?? trust.trust_label,
      trust_short: row.trust_short ?? trust.trust_short,
      trust_tone: row.trust_tone ?? trust.trust_tone,
      trust_note: row.trust_note ?? trust.trust_note,
      deep_win_rate: row.deep_win_rate ?? trust.deep_win_rate,
      deep_closed: row.deep_closed ?? trust.deep_closed,
      // Keep the complete board row with the alert so the web client can render
      // the exact ticket that triggered the background sound.
      ticket: row,
    });
  }
  notices.sort(compareTradeRows);
  return notices;
}

function alertsPayload(rows, source, trail = true) {
  const list = alertsFromRows(rows);
  return {
    alerts: list,
    alert_fast: true,
    source,
    ...alertDiagnostics(rows || [], list, source, trail),
  };
}

async function orderBoard(trail = true, shadow = false) {
  // Candle-close window uses its own lock so a long catalog scan cannot
  // delay gold, silver, and the pinned pairs.
  if (inPriorityWindow()) {
    preferPriority = true;
    return withLock("priority", () => orderBoardLocked(trail, shadow, { priorityOnly: true }));
  }
  preferPriority = false;
  return withScanLock(() => orderBoardLocked(trail, shadow, { priorityOnly: false }));
}

function carryRows(priorBoard, priorAt, trades, quotes, { skipIds = new Set(), style = null, exceptStyle = null } = {}) {
  // Use the board from before this scan. Partials published mid-scan must not
  // replace tickets for symbols that have not been refreshed yet.
  if (!priorBoard) return;
  const seen = new Set(trades.map((row) => `${row.style}:${row.instrument_id}:${row.action}:${row.setup_time || ""}`));
  for (const row of priorBoard.rows || []) {
    if (!row || skipIds.has(row.instrument_id)) continue;
    if (row.style === "flow") continue;
    if (style && row.style !== style) continue;
    if (exceptStyle && row.style === exceptStyle) continue;
    const id = `${row.style}:${row.instrument_id}:${row.action}:${row.setup_time || ""}`;
    if (seen.has(id)) continue;
    seen.add(id);
    trades.push(refreshCachedRowQuote(row, priorAt));
  }
  if (style) return;
  const quoteSeen = new Set(quotes.map((row) => row.instrument_id));
  for (const row of priorBoard.quotes || []) {
    if (!row || skipIds.has(row.instrument_id) || quoteSeen.has(row.instrument_id)) continue;
    quotes.push(refreshCachedRowQuote(row, priorAt));
  }
}

function priceOnlyQuote(id, loaded) {
  const price = loaded && Number.isFinite(loaded.price) ? loaded.price : null;
  return {
    instrument_id: id,
    display_name: id,
    action: "NO_TRADE",
    entry: price,
    stop: null,
    tp1: null,
    tp2: null,
    tp3: null,
    price,
    data_status: loaded?.status || "unavailable",
    quote_status: loaded?.status || "unavailable",
    fresh: loaded?.status === "live" || loaded?.status === "delayed",
    style: "liquidity",
    style_label: "Liquidity",
    order_valid: false,
    orders_sent: false,
    source: "yahoo_finance",
    vendor_symbol: loaded?.vendor || FEEDS[id]?.vendor || null,
    age_seconds: loaded?.ageSeconds ?? null,
    note: FEEDS[id]?.note || null,
    record: { closed: 0, wins: 0, win_rate: null },
  };
}

function scoreLoadedItems(loaded, trail, buckets, trades, gateRows, quotes, shadow = false) {
  for (const item of loaded) {
    if (!item || !Array.isArray(item.bars) || !item.bars.length) continue;
    const shadowResult = shadow ? supportResistanceShadow(item.bars) : null;
    for (const style of DESK_STYLES) {
      if (isPosition(style)) continue;
      try {
        const row = rowFromLoaded(item.id, style === "trendline" && item.trendline ? item.trendline : item, trail, style);
        if (style === "liquidity" && shadowResult) {
          row.sr_shadow = shadowResult.candidate;
          row.sr_shadow_stats = shadowResult.stats;
        }
        foldScore(buckets[style], row);
        const moves = row.moves;
        delete row.moves;
        if (style === "liquidity") {
          const existing = quotes.findIndex((quote) => quote.instrument_id === item.id);
          if (existing >= 0) quotes[existing] = { ...row, moves: undefined };
          else quotes.push({ ...row });
        }
        if (row.gate) gateRows.push(row);
        const update = row.manage_stage === "aim_be" || row.manage_stage === "aim_tp3";
        // Include gate-held and real waiting tickets so Home can show what is behind Ready.
        const waitingPlan = row.action === "WAITING_FOR_CONFIRMATION" && row.entry != null && row.stop != null && !row.projected;
        if (row.order_valid || update || row.gate || waitingPlan) trades.push(row);
        void moves;
      } catch (_) {
        // Keep the rest of the board when one symbol/style fails.
      }
    }
    const daily = warmDailyCached(item.id);
    if (!daily) continue;
    try {
      const row = rowFromLoaded(item.id, daily, trail, "position");
      foldScore(buckets.position, row);
      delete row.moves;
      if (row.gate) gateRows.push(row);
      const update = row.manage_stage === "aim_be" || row.manage_stage === "aim_tp3";
      const waitingPlan = row.action === "WAITING_FOR_CONFIRMATION" && row.entry != null && row.stop != null && !row.projected;
      if (row.order_valid || update || row.gate || waitingPlan) trades.push(row);
    } catch (_) {
      // Daily cache is optional. The M15 tickets above still stand.
    }
  }
}

async function priorPositionScore(trail) {
  try {
    // Only a board that has already been published. Waiting on the in-flight
    // scan here deadlocks Desk 2, which has no gold slice to publish first.
    const hit = RESPONSE_CACHE.get(orderBoardCacheKey(trail));
    if (!hit || !hit.value) return null;
    const view = await hit.value;
    if (!view) return null;
    return (view.strategies || []).find((row) => row && row.style === "position" && !row.pending && (row.closed_trades || 0) > 0) || null;
  } catch (_) {
    return null;
  }
}

async function orderBoardLocked(trail = true, shadow = false, { priorityOnly = false } = {}) {
  releaseRestFetch = false;
  const boardKey = orderBoardCacheKey(trail, shadow);
  let priorBoard = null;
  let priorAt = Date.now();
  const existingBoard = RESPONSE_CACHE.get(boardKey);
  if (existingBoard && existingBoard.value) {
    priorAt = existingBoard.at || priorAt;
    try {
      priorBoard = await existingBoard.value;
    } catch (_) {
      priorBoard = null;
    }
  }
  const ids = liveScanIds();
  const split = splitBook(ids);
  const metals = split.metals;
  // The two active desks own a short list, so they scan every name on this pass.
  // The wider desks still walk their pins in a short slice so one pass can finish.
  const pin = activeBook() === "all" || isFocusBook() ? split.pin : takePinSlice(split.pin, 6);
  const rest = split.rest;
  const trades = [];
  const gateRows = [];
  const quotes = [];
  const buckets = {
    liquidity: emptyScore(),
    price: emptyScore(),
    swing: emptyScore(),
    breakout: emptyScore(),
    trendline: emptyScore(),
    position: emptyScore(),
    stoplevel: emptyScore(),
    smc: emptyScore(),
  };

  // Phase 0: gold + silver first so Home and sirens see metals before the wider board.
  const metalLoaded = (await mapPool(metals, poolConcurrency(), async (id) => {
    const source = await loadScan(id);
    return { id, ...source };
  })).filter(Boolean);
  for (const item of metalLoaded) {
    if (!item) continue;
    quotes.push(priceOnlyQuote(item.id, item));
  }
  const metalBootstrapMeta = {
    ...scanMeta(ids.length, metalLoaded.map((item) => ({ instrument_id: item.id, data_status: item.status, quote_status: item.status, fresh: item.status === "live" || item.status === "delayed" }))),
    gated_count: 0,
    position_pending: true,
    scan_phase: "metals_quotes",
    metal_focus: METAL_FOCUS_IDS.slice(),
  };
  const metalBootstrap = finishOrderBoard(trail, [], {
    liquidity: emptyScore(),
    price: emptyScore(),
    swing: emptyScore(),
    breakout: emptyScore(),
    trendline: emptyScore(),
    position: emptyScore(),
    stoplevel: emptyScore(),
    smc: emptyScore(),
  }, metalBootstrapMeta, quotes.slice());
  metalBootstrap.strategies = (metalBootstrap.strategies || []).map((row) => ({ ...row, pending: true }));
  if (!metals.length) {
    // Start the downloads before the response goes out. Otherwise the host
    // freezes this pass on the empty answer and the next pairs never load.
    const previewCount = isFocusBook() ? 0 : Math.min(2, rest.length);
    const preview = [];
    for (let index = 0; index < previewCount; index += 1) preview.push(rest[(restCursor + index) % rest.length]);
    for (const id of preview) void load(id);
  }
  if (metals.length) {
    publishPartial(boardKey, metalBootstrap);
  } else if (!isFocusBook()) {
    // No gold on this desk. Keep the tickets already found, and answer at once
    // so the next pairs can load without the home poll waiting on them.
    const carriedRows = priorBoard && Array.isArray(priorBoard.rows) ? priorBoard.rows : [];
    const carriedQuotes = priorBoard && Array.isArray(priorBoard.quotes) ? priorBoard.quotes : [];
    publishPartial(boardKey, {
      ...(priorBoard || {}),
      pair_book: activeBook(),
      book_label: bookLabel(),
      scan_phase: "pins",
      rows: carriedRows,
      trades: priorBoard && Array.isArray(priorBoard.trades) ? priorBoard.trades : [],
      quotes: carriedQuotes,
      symbols_total: ids.length,
      symbols_live: priorBoard && priorBoard.symbols_live || 0,
      symbols_unavailable: priorBoard && priorBoard.symbols_unavailable || 0,
    });
  }
  await sleep(0);
  await warmDaily(metalLoaded.map((item) => item.id));
  scoreLoadedItems(metalLoaded, trail, buckets, trades, gateRows, quotes, shadow);

  let positionEarly = emptyScore();
  let positionPending = true;
  const prior = await priorPositionScore(trail);
  if (prior) {
    positionEarly = {
      sl: prior.sl_hit || 0,
      tp: prior.tp_hit || 0,
      tp1: prior.tp1_hit || 0,
      tp2: prior.tp2_hit || 0,
      tp3: prior.tp3_hit || 0,
      open: prior.open || 0,
      wins: prior.wins || 0,
      closed: prior.closed_trades || 0,
      moves: [],
      _prior: prior,
    };
    positionPending = false;
  }
  const metalsMeta = {
    ...scanMeta(ids.length, [...metalLoaded.map((item) => ({ instrument_id: item.id, data_status: item.status, quote_status: item.status, fresh: item.status === "live" || item.status === "delayed" })), ...gateRows]),
    gated_count: gateRows.length,
    position_pending: positionPending,
    scan_phase: "metals",
    metal_focus: METAL_FOCUS_IDS.slice(),
  };
  const metalsBoard = finishOrderBoard(trail, trades.slice(), {
    liquidity: buckets.liquidity,
    price: buckets.price,
    swing: buckets.swing,
    breakout: buckets.breakout,
    trendline: buckets.trendline,
    position: positionEarly,
  }, metalsMeta, quotes.slice());
  if (positionEarly._prior) {
    metalsBoard.strategies = (metalsBoard.strategies || []).map((row) => (row.style === "position" ? { ...positionEarly._prior } : row));
  } else {
    metalsBoard.strategies = (metalsBoard.strategies || []).map((row) => (row.style === "position" ? { ...row, pending: true } : row));
  }
  if (metals.length) {
    publishPartial(boardKey, metalsBoard);
    publishPartial(`alertBoard:${activeBook()}:${trail}`, { rows: metalsBoard.rows, trail, weekend: metalsBoard.weekend, alert_fast: true });
    publishPartial(`alerts:${trail}`, alertsPayload(metalsBoard.rows, "orderBoard_metals", trail));
  }
  await sleep(0);

  // Phase 1: publish high-priority FX in small groups. A slow pair must not hold
  // the first Ready tickets until the entire pin list has finished downloading.
  const pinLoaded = [];
  for (let offset = 0; offset < pin.length; offset += poolConcurrency()) {
    const batch = pin.slice(offset, offset + poolConcurrency());
    const batchLoaded = (await mapPool(batch, poolConcurrency(), async (id) => {
      const source = await loadScan(id);
      return { id, ...source };
    })).filter(Boolean);
    for (const item of batchLoaded) quotes.push(priceOnlyQuote(item.id, item));
    pinLoaded.push(...batchLoaded);
    await warmDaily(batchLoaded.map((item) => item.id));
    scoreLoadedItems(batchLoaded, trail, buckets, trades, gateRows, quotes, shadow);

    const earlyMeta = {
      ...scanMeta(ids.length, [...metalLoaded, ...pinLoaded].map((item) => ({ instrument_id: item.id, data_status: item.status, quote_status: item.status, fresh: item.status === "live" || item.status === "delayed" })).concat(gateRows)),
      gated_count: gateRows.length,
      position_pending: positionPending,
      scan_phase: "pins",
      metal_focus: METAL_FOCUS_IDS.slice(),
    };
    const early = finishOrderBoard(trail, trades.slice(), {
      liquidity: buckets.liquidity,
      price: buckets.price,
      swing: buckets.swing,
      breakout: buckets.breakout,
      trendline: buckets.trendline,
      position: positionEarly,
    }, earlyMeta, quotes.slice());
    if (positionEarly._prior) {
      early.strategies = (early.strategies || []).map((row) => (row.style === "position" ? { ...positionEarly._prior } : row));
    } else {
      early.strategies = (early.strategies || []).map((row) => (row.style === "position" ? { ...row, pending: true } : row));
    }
    publishPartial(boardKey, early);
    publishPartial(`alertBoard:${activeBook()}:${trail}`, { rows: early.rows, trail, weekend: early.weekend, alert_fast: true });
    publishPartial(`alerts:${trail}`, alertsPayload(early.rows, "orderBoard_partial", trail));
    await sleep(0);
  }

  const refreshedIds = new Set([...metals, ...pinLoaded.map((item) => item.id)]);
  const priorityTrades = trades.slice();
  carryRows(priorBoard, priorAt, priorityTrades, quotes, { skipIds: refreshedIds });
  const priorityMeta = {
    ...scanMeta(ids.length, [...metalLoaded, ...pinLoaded].map((item) => ({ instrument_id: item.id, data_status: item.status, quote_status: item.status, fresh: item.status === "live" || item.status === "delayed" })).concat(gateRows)),
    gated_count: gateRows.length,
    position_pending: positionPending,
    scan_phase: "priority",
    metal_focus: METAL_FOCUS_IDS.slice(),
  };
  const priorityBoard = finishOrderBoard(trail, priorityTrades, {
    liquidity: buckets.liquidity,
    price: buckets.price,
    swing: buckets.swing,
    breakout: buckets.breakout,
    trendline: buckets.trendline,
    position: positionEarly,
  }, priorityMeta, quotes.slice());
  if (positionEarly._prior) {
    priorityBoard.strategies = (priorityBoard.strategies || []).map((row) => (row.style === "position" ? { ...positionEarly._prior } : row));
  }
  publishPartial(boardKey, priorityBoard);
  publishPartial(`alertBoard:${activeBook()}:${trail}`, { rows: priorityBoard.rows, trail, weekend: priorityBoard.weekend, alert_fast: true });
  publishPartial(`alerts:${trail}`, alertsPayload(priorityBoard.rows, "orderBoard_priority", trail));
  // Pins are on the board. The rest of the book can take the new candle now.
  releaseRestFetch = true;

  // One chunk of the remaining book, then return. The next poll continues the
  // cursor, so every pair is checked without holding the candle-close scan
  // until the whole catalog finishes. TP1 is still applied in rowFromLoaded.
  const restBudget = yahooBudgetRemaining();
  // A dedicated desk only owns one section, so it keeps a full chunk even in
  // the candle-close window. The shared app still walks the catalog in smaller
  // slices so gold is not held. The cursor continues on the next poll.
  const restCount = isFocusBook()
    ? (restBudget > 0 ? rest.length : 0)
    : activeBook() === "all"
    ? (priorityOnly || inPriorityWindow()
      ? (restBudget >= 12 ? 18 : restBudget >= 3 ? Math.min(12, restBudget) : 0)
      : (restBudget >= 24 ? 36 : restBudget >= 12 ? 24 : restBudget > 0 ? Math.min(12, restBudget) : 0))
    : (restBudget >= 24
      ? Math.min(24, restBudget, rest.length)
      : restBudget >= 12
        ? Math.min(12, restBudget, rest.length)
        : Math.min(6, restBudget, rest.length));
  const scheduled = takeRestSlice(rest, restCount);
  const retryIds = missedIds.splice(0, Math.min(2, missedIds.length)).filter((id) => rest.includes(id));
  const restSlice = [...new Set([...retryIds, ...scheduled])];
  const restLoaded = [];
  for (let offset = 0; offset < restSlice.length; offset += poolConcurrency()) {
    const batch = restSlice.slice(offset, offset + poolConcurrency());
    const batchLoaded = (await mapPool(batch, poolConcurrency(), async (id) => {
      const source = await loadScan(id);
      return { id, ...source };
    })).filter(Boolean);
    restLoaded.push(...batchLoaded);
    for (const item of batchLoaded) quotes.push(priceOnlyQuote(item.id, item));
    await warmDaily(batchLoaded.map((item) => item.id));
    scoreLoadedItems(batchLoaded, trail, buckets, trades, gateRows, quotes, shadow);
    const coveredNow = new Set([...metals, ...pinLoaded.map((item) => item.id), ...restLoaded.map((item) => item.id)]);
    const shown = trades.slice();
    carryRows(priorBoard, priorAt, shown, quotes, { skipIds: coveredNow, exceptStyle: "position" });
    const restMeta = {
      ...scanMeta(ids.length, [...metalLoaded, ...pinLoaded, ...restLoaded].map((item) => ({ instrument_id: item.id, data_status: item.status, quote_status: item.status, fresh: item.status === "live" || item.status === "delayed" })).concat(gateRows)),
      gated_count: gateRows.length,
      position_pending: positionPending,
      scan_phase: "rest",
    };
    publishPartial(boardKey, finishOrderBoard(trail, shown, {
      liquidity: buckets.liquidity,
      price: buckets.price,
      swing: buckets.swing,
      breakout: buckets.breakout,
      trendline: buckets.trendline,
      position: positionEarly,
    }, restMeta, quotes.slice()));
  }
  const sliceMissed = restSlice.length > 0 && restSlice.every((id) => {
    const item = restLoaded.find((row) => row && row.id === id);
    return !item || !Array.isArray(item.bars) || !item.bars.length;
  });
  if (sliceMissed) {
    restFailStreak += 1;
    for (const id of restSlice) {
      if (!missedIds.includes(id)) missedIds.push(id);
    }
    if (missedIds.length > 40) missedIds.splice(0, missedIds.length - 40);
  } else {
    restFailStreak = 0;
  }
  const coveredIds = new Set([...metals, ...pinLoaded.map((item) => item.id), ...restLoaded.map((item) => item.id)]);
  carryRows(priorBoard, priorAt, trades, quotes, { skipIds: coveredIds, exceptStyle: "position" });
  const loaded = [...metalLoaded, ...pinLoaded, ...restLoaded];

  const midMeta = {
    ...scanMeta(ids.length, [...loaded.map((item) => ({ instrument_id: item.id, data_status: item.status, quote_status: item.status, fresh: item.status === "live" || item.status === "delayed" })), ...gateRows]),
    gated_count: gateRows.length,
    position_pending: positionPending,
    scan_phase: "m15",
  };
  const mid = finishOrderBoard(trail, trades.slice(), {
    liquidity: buckets.liquidity,
    price: buckets.price,
    swing: buckets.swing,
    breakout: buckets.breakout,
    trendline: buckets.trendline,
    position: positionEarly,
  }, midMeta, quotes.slice());
  if (positionEarly._prior) {
    mid.strategies = (mid.strategies || []).map((row) => (row.style === "position" ? { ...positionEarly._prior } : row));
  } else {
    mid.strategies = (mid.strategies || []).map((row) => (row.style === "position" ? { ...row, pending: true } : row));
  }
  publishPartial(boardKey, mid);
  publishPartial(`alertBoard:${activeBook()}:${trail}`, { rows: mid.rows, trail, weekend: mid.weekend, alert_fast: true });
  publishPartial(`alerts:${trail}`, alertsPayload(mid.rows, "orderBoard_m15", trail));

  // M15 Ready is already published. Daily Position bars update a few symbols
  // per pass so they cannot hold the next 15-minute signal.
  if (inPriorityWindow() || preferPriority) {
    carryRows(priorBoard, priorAt, trades, quotes, { style: "position" });
    const kept = finishOrderBoard(trail, trades, buckets, { ...midMeta, scan_phase: "m15" }, quotes);
    kept.strategies = mid.strategies;
    publishPartial(boardKey, kept);
    return kept;
  }
  const dailyIds = ids;
  const batchSize = activeBook() !== "all"
    ? (isStaticDeploymentRuntime() ? 1 : 2)
    : 6;
  const slice = [];
  if (dailyIds.length) {
    const start = dailyCursor % dailyIds.length;
    for (let index = 0; index < batchSize && index < dailyIds.length; index += 1) {
      slice.push(dailyIds[(start + index) % dailyIds.length]);
    }
    dailyCursor = (start + slice.length) % dailyIds.length;
  }
  carryRows(priorBoard, priorAt, trades, quotes, { style: "position", skipIds: new Set(slice) });
  const dailyLoaded = (await mapPool(slice, 1, async (id) => {
    const source = await loadDaily(id);
    return { id, ...source };
  })).filter(Boolean);
  const dailyById = new Map(dailyLoaded.map((item) => [item.id, item]));
  for (const id of slice) {
    try {
      const source = dailyById.get(id);
      if (!source || !Array.isArray(source.bars)) continue;
      let already = false;
      for (let index = trades.length - 1; index >= 0; index -= 1) {
        const existing = trades[index];
        if (existing && existing.style === "position" && existing.instrument_id === id) {
          trades.splice(index, 1);
          already = true;
        }
      }
      const row = rowFromLoaded(id, source, trail, "position");
      if (!already) foldScore(buckets.position, row);
      delete row.moves;
      if (row.gate) gateRows.push(row);
      const update = row.manage_stage === "aim_be" || row.manage_stage === "aim_tp3";
      const waitingPlan = row.action === "WAITING_FOR_CONFIRMATION" && row.entry != null && row.stop != null && !row.projected;
      if (row.order_valid || update || row.gate || waitingPlan) trades.push(row);
    } catch (_) {
      // Keep the rest of the board when one symbol fails.
    }
  }
  const dailyReady = ids.length > 0 && ids.every((id) => {
    const daily = warmDailyCached(id);
    return daily && Array.isArray(daily.bars) && daily.bars.length;
  });
  const meta = {
    ...scanMeta(ids.length, [...loaded.map((item) => ({ instrument_id: item.id, data_status: item.status, quote_status: item.status, fresh: item.status === "live" || item.status === "delayed" })), ...gateRows]),
    gated_count: gateRows.length,
    position_pending: ids.length > 0 && !dailyReady,
    scan_phase: dailyReady || !ids.length ? "complete" : "daily",
  };
  const finalBoard = finishOrderBoard(trail, trades, buckets, meta, quotes);
  publishPartial(`alertBoard:${activeBook()}:${trail}`, { rows: finalBoard.rows, trail, weekend: finalBoard.weekend, alert_fast: true });
  publishPartial(`alerts:${trail}`, alertsPayload(finalBoard.rows, "orderBoard", trail));
  return finalBoard;
}

function emptyScore() {
  return { sl: 0, tp: 0, tp1: 0, tp2: 0, tp3: 0, open: 0, wins: 0, closed: 0, moves: [] };
}

function foldScore(score, row) {
  const record = row.record || {};
  for (const key of ["sl", "tp", "tp1", "tp2", "tp3", "open", "wins", "closed"]) score[key] += record[key] || 0;
  for (const move of row.moves || []) score.moves.push(move);
}

function finishScore(style, score) {
  if (!score || !Array.isArray(score.moves)) score = emptyScore();
  const moves = score.moves.slice().sort((a, b) => String(a.time).localeCompare(String(b.time)));
  let account = 1000;
  let equity = 0;
  let peak = 0;
  let maxDrop = 0;
  let grossWin = 0;
  let grossLoss = 0;
  let rewardSum = 0;
  let rewardCount = 0;
  for (const move of moves) {
    const percent = Number(move.percent);
    const reward = Number(move.r);
    if (Number.isFinite(reward)) {
      rewardSum += reward;
      rewardCount += 1;
    }
    if (!Number.isFinite(percent)) continue;
    equity += percent;
    peak = Math.max(peak, equity);
    maxDrop = Math.max(maxDrop, peak - equity);
    account *= 1 + percent / 100;
    if (account < 0) account = 0;
    if (percent > 0) grossWin += percent;
    else if (percent < 0) grossLoss += Math.abs(percent);
  }
  const winRate = score.closed ? score.wins / score.closed : null;
  const losses = Math.max(0, (score.closed || 0) - (score.wins || 0));
  const tp1Rate = score.closed ? (score.tp1 || 0) / score.closed : null;
  const profitFactor = grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? 99 : null;
  // Prefer high WR with enough sample when ranking desks.
  const qualityScore = winRate == null || !score.closed
    ? null
    : winRate * Math.min(1, Math.sqrt(score.closed / 40)) + (expectancyBoost(equity, score.closed));
  return {
    style,
    style_label: DESK[style].label,
    ...deskTrust(style),
    win_rate: winRate,
    // Explicit total achieved so far across watched Exness-listed symbols.
    total_win_rate: winRate,
    total_wins: score.wins || 0,
    total_losses: losses,
    closed_trades: score.closed,
    wins: score.wins,
    sl_hit: score.sl,
    tp_hit: score.tp,
    tp1_hit: score.tp1,
    tp2_hit: score.tp2,
    tp3_hit: score.tp3,
    tp1_rate: tp1Rate,
    open: score.open,
    account_start: 1000,
    account_end: account,
    expectancy: score.closed ? equity / score.closed : null,
    expectancy_r: rewardCount ? rewardSum / rewardCount : null,
    net_profit: score.closed ? equity : null,
    profit_factor: profitFactor,
    quality_score: qualityScore,
    max_drawdown_fraction: peak > 0 ? maxDrop / peak : equity < 0 ? 1 : 0,
  };
}

function expectancyBoost(equity, closed) {
  if (!closed) return 0;
  const avg = equity / closed;
  if (avg >= 0.2) return 0.04;
  if (avg >= 0.1) return 0.02;
  if (avg <= 0) return -0.04;
  return 0;
}

function strategyTotals(strategies) {
  let wins = 0;
  let closed = 0;
  for (const row of strategies || []) {
    if (row && row.pending) continue;
    wins += row.wins || row.total_wins || 0;
    closed += row.closed_trades || 0;
  }
  return {
    wins,
    closed_trades: closed,
    losses: Math.max(0, closed - wins),
    total_win_rate: closed ? wins / closed : null,
    win_rate: closed ? wins / closed : null,
  };
}

async function dashboard(trail = true) {
  const view = await cachedResponse(`board:liquidity:${trail}`, RESPONSE_TTL_MS.board, () => board(trail));
  return {
    broker: { connected: false, provider: "exness", reason: "The published observer does not send broker orders." },
    data_feed: { status: "live", source: "yahoo_finance", live: true, broker: "not_exness", note: "Public prices from Yahoo Finance. Not an Exness quote." },
    automated_execution: false,
    orders_sent: false,
    kill_switch: false,
    qualified: view.qualified,
    follow: view.follow,
    drawn: view.drawn,
    ready: view.ready,
    instruction: view.instruction,
    macro: { status: "unavailable", reason: "No macroeconomic feed is configured." },
    positioning: { status: "unavailable", reason: "No positioning feed is configured." },
    order_book: { status: "unavailable", reason: "No order-book feed is connected." },
  };
}

function watchPulseFromWarm(trail = true) {
  // Snapshot majors from warm M15 cache so /api/alerts proves the watcher is alive
  // even when nothing clears ready gates (e.g. BTC moved but desks are waiting).
  const majors = ["XAUUSD", "XAGUSD", "XAUUSD247", "BTCUSD", "ETHUSD", "EURUSD", "GBPUSD", "USDJPY", "US30", "USTEC"]
    .filter((id) => Object.hasOwn(FEEDS, id))
    .filter((id) => !isWeekend() || id === "BTCUSD" || id === "ETHUSD");
  const styles = ["liquidity", "price", "swing", "breakout", "trendline", "stoplevel", "smc"];
  const pulse = [];
  for (const id of majors) {
    const hit = cache.get(id);
    const loaded = hit && hit.value && Array.isArray(hit.value.bars) ? hit.value : null;
    if (!loaded) {
      pulse.push({
        instrument_id: id,
        style: "liquidity",
        action: "UNAVAILABLE",
        gate: "cache",
        gate_detail: "waiting for first Yahoo load",
        quote_status: "unavailable",
        price: null,
        order_valid: false,
      });
      continue;
    }
    for (const style of styles) {
      try {
        const row = rowFromLoaded(id, loaded, trail, style);
        pulse.push({
          instrument_id: id,
          style,
          style_label: (DESK[style] || {}).label || style,
          action: row.action,
          gate: row.gate,
          gate_detail: row.gate_detail,
          quote_status: row.quote_status || loaded.status,
          price: row.price ?? loaded.price,
          setup_time: row.setup_time,
          order_valid: Boolean(row.order_valid),
          win_rate: row.win_rate,
          closed: row.record?.closed ?? null,
        });
      } catch (_) {}
    }
  }
  return pulse;
}

function alertDiagnostics(rows, alerts, source, trail = true) {
  const list = Array.isArray(rows) ? rows : [];
  const liveQuotes = list.filter((row) => row && (row.quote_status === "live" || row.data_status === "live")).length;
  const pulse = watchPulseFromWarm(trail);
  const warmMajors = new Set(pulse.filter((row) => row.quote_status === "live" || row.quote_status === "delayed").map((row) => row.instrument_id));
  const ready = Array.isArray(alerts) ? alerts.length : 0;
  const waiting = pulse.filter((row) => row.action === "WAITING_FOR_CONFIRMATION").length;
  const noTrade = pulse.filter((row) => row.action === "NO_TRADE").length;
  const btc = pulse.filter((row) => row.instrument_id === "BTCUSD");
  const btcReady = btc.filter((row) => row.order_valid).length;
  const btcNote = btc.length
    ? (btcReady
      ? `BTC has ${btcReady} ready desk${btcReady === 1 ? "" : "s"}.`
      : `BTC is watched (${btc.map((row) => `${(DESK[row.style] || {}).label || row.style}:${row.gate || row.action}`).slice(0, 4).join(", ")}). Moves alone do not siren.`)
    : "BTC pulse waiting on first quote load.";
  return {
    watching: true,
    source,
    ready_count: ready,
    board_rows: list.length,
    live_quotes: liveQuotes || warmMajors.size,
    majors_warm: warmMajors.size,
    waiting_count: waiting,
    no_trade_count: noTrade,
    pulse: pulse.slice(0, 40),
    checked_at: new Date().toISOString(),
    note: ready
      ? `Ready tickets are live — desktop alerts should fire if Allow alerts is on and LiquidityPro stays open. ${btcNote}`
      : `Background watch is running. No ready ticket clears the accuracy gates right now. ${btcNote}`,
  };
}

async function alerts(trail = true) {
  // Prefer a warm Home board so alert pings do not start a second full-universe scan.
  const warm = await cachedOrNull(orderBoardCacheKey(trail));
  if (warm) {
    const view = await warm;
    if (view && Array.isArray(view.rows)) {
      return alertsPayload(view.rows, "orderBoard", trail);
    }
  }
  const partial = await cachedOrNull(`alertBoard:${activeBook()}:${trail}`);
  if (partial) {
    const view = await partial;
    if (view && Array.isArray(view.rows)) {
      return alertsPayload(view.rows, "alertBoard", trail);
    }
  }
  const view = await cachedResponse(`alertBoard:${activeBook()}:${trail}`, RESPONSE_TTL_MS.alertBoard, () => buildAlertBoard(trail));
  return alertsPayload(view.rows, "alertBoard_build", trail);
}

async function chart(id, timeframe, trail = true, style = "liquidity") {
  if (!Object.hasOwn(FEEDS, id)) {
    return { detail: "That symbol is not on the Exness allowlist for this observer.", manual: true, orders_sent: false, exness_only: true };
  }
  const loaded = isPosition(style) ? await loadDaily(id) : style === "trendline" ? await loadTrendline(id) : await load(id);
  if (style === "smc") {
    const daily = await loadDaily(id);
    const dxy = SMC_USD.has(id) ? await loadDaily("DXY") : null;
    smcContext = {
      id,
      daily: daily && Array.isArray(daily.bars) ? daily.bars : null,
      dxy: dxy && Array.isArray(dxy.bars) ? dxy.bars : null,
    };
  }
  if (style === "stoplevel") {
    const daily = await loadDaily(id);
    stopDailyBars = daily && Array.isArray(daily.bars) ? daily.bars : null;
  }
  const decision = trailPlan(planFor(loaded.bars, style), loaded.bars, trail);
  const shown = loaded.bars.slice(isPosition(style) ? -120 : -96);
  const quote = {
    instrument_id: id,
    vendor_symbol: loaded.vendor || FEEDS[id].vendor,
    price: loaded.price,
    status: loaded.status,
    note: FEEDS[id].note,
    source: "yahoo_finance",
  };
  const trust = deskTrust(style);
  return {
    manual: true,
    orders_sent: false,
    instrument_id: id,
    timeframe: isPosition(style) ? "D1" : style === "trendline" ? trendlineTf : timeframe,
    data_status: loaded.status,
    source: "yahoo_finance",
    instruction: decision.plan,
    style_label: DESK[style]?.label || style,
    ...trust,
    quote,
    candles: shown.map((bar) => ({ time: bar.time, open: bar.open, high: bar.high, low: bar.low, close: bar.close, volume: bar.volume })),
    decision: {
      ...decision,
      ...trust,
      liquidity: [],
      fvgs: [],
      order_blocks: [],
      markers: style === "trendline" ? decision.markers || [] : [],
    },
  };
}

function quoteFreshSeconds(style) {
  // The whole book cannot be downloaded in 90 seconds. A pair scanned after
  // gold is still the same closed candle, so a quote from this 15-minute bar counts.
  if (isPosition(style) || (style === "trendline" && trendlineTf === "D1")) return 10 * 60 * 60;
  if (style === "trendline" && (trendlineTf === "H4" || trendlineTf === "H1")) return 45 * 60;
  return 20 * 60;
}

function quoteIsFreshEnough(loaded, style) {
  const maxAge = quoteFreshSeconds(style);
  if (loaded.ageSeconds == null) return isPosition(style) && (loaded.status === "live" || loaded.status === "delayed");
  return (loaded.status === "live" || loaded.status === "delayed") && loaded.ageSeconds <= maxAge;
}

function priceReachedLevel(level, long, price, bars, setupTime) {
  const target = Number(level);
  if (!Number.isFinite(target)) return false;
  let best = Number(price);
  const setupMs = Date.parse(setupTime || "");
  if (Array.isArray(bars)) {
    for (const bar of bars) {
      const barMs = Date.parse((bar && bar.time) || "");
      if (Number.isFinite(setupMs) && Number.isFinite(barMs) && barMs < setupMs) continue;
      const favored = long ? Number(bar && bar.high) : Number(bar && bar.low);
      if (!Number.isFinite(favored)) continue;
      best = !Number.isFinite(best) ? favored : (long ? Math.max(best, favored) : Math.min(best, favored));
    }
  }
  if (!Number.isFinite(best)) return false;
  return long ? best >= target : best <= target;
}

function lateEntryReason(decision, price, bars) {
  if (decision.entry == null || decision.stop == null || decision.tp1 == null) return null;
  if (decision.limit_entry) return limitEntryLateReason(decision, price, bars);
  const entry = Number(decision.entry);
  const stop = Number(decision.stop);
  const target = Number(decision.tp1);
  if (![entry, stop, target].every(Number.isFinite) || entry === stop) return null;
  if (entry === target) return "Entry and TP1 are the same price. This setup is not placeable.";
  const long = decision.action === "BUY" || (decision.action !== "SELL" && entry > stop);
  const live = price == null || price === "" ? null : Number(price);
  let towardTarget = Number.isFinite(live) ? live : null;
  let towardStop = Number.isFinite(live) ? live : null;
  const setupMs = Date.parse(decision.setup_time || "");
  if (Array.isArray(bars)) {
    for (const bar of bars) {
      const barMs = Date.parse(bar && bar.time || "");
      // Include the confirmation candle. Its high or low can already be at TP1
      // even when the close, which is the entry, is still short of the target.
      if (!Number.isFinite(setupMs) || !Number.isFinite(barMs) || barMs < setupMs) continue;
      const up = Number(bar.high);
      const down = Number(bar.low);
      const favored = long ? up : down;
      const adverse = long ? down : up;
      if (Number.isFinite(favored)) {
        towardTarget = towardTarget == null ? favored : (long ? Math.max(towardTarget, favored) : Math.min(towardTarget, favored));
      }
      if (Number.isFinite(adverse)) {
        towardStop = towardStop == null ? adverse : (long ? Math.min(towardStop, adverse) : Math.max(towardStop, adverse));
      }
    }
  }
  if ((towardTarget == null || !Number.isFinite(towardTarget)) && (towardStop == null || !Number.isFinite(towardStop))) return null;
  if (towardStop != null && ((long && towardStop <= stop) || (!long && towardStop >= stop))) return "The latest public quote has already reached the stop level.";
  if (towardTarget != null && ((long && towardTarget >= target) || (!long && towardTarget <= target))) return "Price has already reached TP1. This setup is too late to place.";
  if (!Number.isFinite(live)) return null;
  const risk = Math.abs(entry - stop);
  const reward = Math.abs(target - entry);
  const favorable = long ? live - entry : entry - live;
  const adverse = long ? entry - live : live - entry;
  if (favorable >= reward * 0.40) return "Price has already covered 40% of the move to TP1. This setup is too late to place.";
  if (adverse >= risk * 0.40) return "Price has moved more than 0.40R against the listed entry. This setup is no longer placeable.";
  return null;
}

// A stop-entry order rests at the liquidity level. Price sitting between that
// level and the target is the reason the order exists. It is too late only
// when the minimum stop is already hit, or the entry filled and TP1 is done.
function limitEntryLateReason(decision, price, bars) {
  const entry = Number(decision.entry);
  const stop = Number(decision.stop);
  const target = Number(decision.tp1);
  if (![entry, stop, target].every(Number.isFinite) || entry === stop || entry === target) return null;
  const long = decision.action === "BUY" || (decision.action !== "SELL" && entry > stop);
  const live = price == null || price === "" ? null : Number(price);
  let towardTarget = Number.isFinite(live) ? live : null;
  let towardStop = Number.isFinite(live) ? live : null;
  const setupMs = Date.parse(decision.setup_time || "");
  if (Array.isArray(bars)) {
    for (const bar of bars) {
      const barMs = Date.parse(bar && bar.time || "");
      if (!Number.isFinite(setupMs) || !Number.isFinite(barMs) || barMs < setupMs) continue;
      const up = Number(bar.high);
      const down = Number(bar.low);
      const favored = long ? up : down;
      const adverse = long ? down : up;
      if (Number.isFinite(favored)) towardTarget = towardTarget == null ? favored : (long ? Math.max(towardTarget, favored) : Math.min(towardTarget, favored));
      if (Number.isFinite(adverse)) towardStop = towardStop == null ? adverse : (long ? Math.min(towardStop, adverse) : Math.max(towardStop, adverse));
    }
  }
  if (towardStop != null && ((long && towardStop <= stop) || (!long && towardStop >= stop))) return "The latest public quote has already reached the stop level.";
  const filled = towardStop != null && ((long && towardStop <= entry) || (!long && towardStop >= entry));
  if (filled && towardTarget != null && ((long && towardTarget >= target) || (!long && towardTarget <= target))) {
    return "Price has already reached TP1. This setup is too late to place.";
  }
  return null;
}

function usablePrice(value) {
  const price = Number(value);
  return Number.isFinite(price) && price > 0 ? price : null;
}

function stretchTargets(decision, winRate) {
  const entry = Number(decision && decision.entry);
  const stop = Number(decision && decision.stop);
  const rate = Number(winRate);
  if (!Number.isFinite(entry) || !Number.isFinite(stop) || entry === stop || entry <= 0) return decision;
  const risk = Math.abs(entry - stop);
  if (decision.logical_levels) {
    const reward = usablePrice(decision.tp1) ? Math.abs(Number(decision.tp1) - entry) / risk : 0;
    return {
      ...decision,
      rr1: reward,
      expected_win_rate: Number.isFinite(rate) ? rate : null,
      required_win_rate: reward > 0 ? 1 / (1 + reward) : null,
      required_rr: 2,
    };
  }
  const sign = entry > stop ? 1 : -1;
  const at = (mult) => entry + sign * risk * mult;
  const distance = (price) => price > 0 ? Math.abs(price - entry) / risk : 0;
  let tp1 = usablePrice(decision.tp1);
  let tp2 = usablePrice(decision.tp2);
  let tp3 = usablePrice(decision.tp3);
  const rr = distance(tp1);
  // First target is 2R. A nearer pool does not pay enough. A farther pool stays the runner.
  if (!(rr >= 2)) {
    const pool = tp1;
    tp1 = at(2);
    tp2 = distance(tp2) >= 3 ? tp2 : distance(pool) >= 3 ? pool : at(3);
    tp3 = distance(tp3) > distance(tp2) ? tp3 : at(5);
  } else {
    if (!(distance(tp2) > rr)) tp2 = at(Math.max(3, rr + 1));
    if (!(distance(tp3) > distance(tp2))) tp3 = at(Math.max(5, distance(tp2) + 1.5));
  }
  const nextRr = distance(tp1);
  return {
    ...decision,
    tp1, tp2, tp3,
    rr1: nextRr,
    expected_win_rate: Number.isFinite(rate) ? rate : null,
    required_win_rate: nextRr > 0 ? 1 / (1 + nextRr) : null,
    required_rr: 2,
  };
}

function barSeconds(bar) {
  if (!bar) return null;
  if (typeof bar.time === "number" && Number.isFinite(bar.time)) return bar.time;
  const parsed = Date.parse(bar.time);
  return Number.isFinite(parsed) ? Math.floor(parsed / 1000) : null;
}

function aggregateBars(bars, seconds) {
  const buckets = new Map();
  for (const bar of bars) {
    const stamp = barSeconds(bar);
    if (stamp == null) continue;
    const key = stamp - (stamp % seconds);
    const current = buckets.get(key);
    if (!current) {
      buckets.set(key, { ...bar, time: key });
      continue;
    }
    current.high = Math.max(current.high, bar.high);
    current.low = Math.min(current.low, bar.low);
    current.close = bar.close;
  }
  return [...buckets.keys()].sort((a, b) => a - b).map((key) => buckets.get(key));
}

function emaLast(values, length) {
  if (!values || values.length < length) return null;
  const weight = 2 / (length + 1);
  let value = 0;
  for (let index = 0; index < length; index += 1) value += values[index];
  value /= length;
  for (let index = length; index < values.length; index += 1) {
    value = values[index] * weight + value * (1 - weight);
  }
  return value;
}

function higherTimeframeBias(bars) {
  if (!Array.isArray(bars) || bars.length < 80) return null;
  const closed = bars.slice(0, -1);
  const hourly = aggregateBars(closed, 60 * 60);
  const fourHour = aggregateBars(closed, 4 * 60 * 60);
  if (hourly.length < 24 || fourHour.length < 20) return null;
  const hourAverage = emaLast(hourly.map((bar) => bar.close), 20);
  const fourHourAverage = emaLast(fourHour.map((bar) => bar.close), 20);
  if (hourAverage == null || fourHourAverage == null) return null;
  const hourClose = hourly[hourly.length - 1].close;
  const fourHourClose = fourHour[fourHour.length - 1].close;
  return {
    buy: hourClose > hourAverage && fourHourClose > fourHourAverage,
    sell: hourClose < hourAverage && fourHourClose < fourHourAverage,
  };
}

function rowFromLoaded(id, loaded, trail = true, style = "liquidity") {
  if (style === "smc") {
    const daily = warmDailyCached(id);
    const dxy = warmDailyCached("DXY");
    smcContext = {
      id,
      daily: daily && Array.isArray(daily.bars) ? daily.bars : null,
      dxy: dxy && Array.isArray(dxy.bars) ? dxy.bars : null,
    };
    if (!daily && !isStaticDeploymentRuntime()) void loadDaily(id);
    if (SMC_USD.has(id) && !dxy && !isStaticDeploymentRuntime()) void loadDaily("DXY");
  }
  if (style === "stoplevel") {
    const daily = warmDailyCached(id);
    stopDailyBars = daily && Array.isArray(daily.bars) ? daily.bars : null;
    if (!daily && !isStaticDeploymentRuntime()) void loadDaily(id);
  }
  let decision = trailPlan(planFor(loaded.bars, style), loaded.bars, trail);
  const quoteOk = quoteIsFreshEnough(loaded, style);
  const fresh = loaded.status === "live" || loaded.status === "delayed";
  let action = fresh || decision.action === "NO_TRADE" || decision.action === "WAITING_FOR_CONFIRMATION" ? decision.action : "WAITING_FOR_CONFIRMATION";
  const record = trackRecord(id, loaded.bars, trail, style);
  const moves = record.moves || [];
  delete record.moves;
  let planText = quoteOk ? decision.plan : `The public price is not fresh enough for a ready entry. ${decision.plan}`;
  let orderValid = Boolean(decision.order_valid) && quoteOk && (action === "BUY" || action === "SELL");
  let gate = decision.watch_only && quoteOk ? "confirmation" : null;
  let gateDetail = gate ? "waiting for the next closed candle to hold beyond the trendline" : null;
  // Floors are a step looser so a setup that later reaches TP is not stuck behind Ready.
  const minClosed = style === "trendline" ? 5 : style === "breakout" ? 5 : isPosition(style) ? 3 : 4;
  const minWinRate = style === "trendline" ? 0.52 : style === "breakout" ? 0.46 : style === "price" ? 0.44 : isPosition(style) ? 0.44 : 0.46;
  const minExpectancy = isPosition(style) ? 0.02 : 0.02;
  const minRr = 2.0;
  const maxRisk = isPosition(style) ? 3.5 : 2.0;
  // Heavier expectancy/PF/TP1 checks only once the symbol has a fuller closed sample.
  const matureClosed = Math.max(minClosed + 8, 18);
  const recentRate = recentWinRate(moves, 8);
  const expectedWinRate = recentRate != null ? recentRate : record.win_rate;
  decision = stretchTargets(decision, expectedWinRate);
  const lateReason = isPosition(style) ? null : lateEntryReason(decision, loaded.price, loaded.bars);
  let expectancyAvg = null;
  let grossWin = 0;
  let grossLoss = 0;
  if (moves.length) {
    let sum = 0;
    let count = 0;
    for (const move of moves) {
      const percent = Number(move.percent);
      if (!Number.isFinite(percent)) continue;
      sum += percent;
      count += 1;
      if (percent > 0) grossWin += percent;
      else if (percent < 0) grossLoss += Math.abs(percent);
    }
    expectancyAvg = count ? sum / count : null;
  }
  const profitFactor = grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? Infinity : null;
  if (orderValid && lateReason) {
    orderValid = false;
    gate = "late";
    gateDetail = "price moved beyond the entry window";
    action = "WAITING_FOR_CONFIRMATION";
    planText = lateReason;
  } else if (orderValid && style === "trendline") {
    const bias = trendlineHigherBias(loaded.bars);
    const side = action === "BUY" ? "buy" : action === "SELL" ? "sell" : null;
    if (bias && side && !bias[side]) {
      orderValid = false;
      gate = "htf";
      gateDetail = bias.detail;
      action = "WAITING_FOR_CONFIRMATION";
      planText = bias.detail;
    }
  } else if (orderValid && !isPosition(style) && !decision.reversal_entry && !decision.smc_entry) {
    const bias = higherTimeframeBias(loaded.bars);
    const side = action === "BUY" ? "buy" : action === "SELL" ? "sell" : null;
    if (bias && side && !bias[side]) {
      orderValid = false;
      gate = "htf";
      gateDetail = "1-hour and 4-hour trend disagree";
      action = "WAITING_FOR_CONFIRMATION";
      planText = "The 1-hour and 4-hour trend do not agree with this 15-minute setup, so it is not listed as ready.";
    }
  }
  if (orderValid && !quoteOk) {
    orderValid = false;
    gate = "quote";
    gateDetail = `${loaded.status || "unavailable"}${loaded.ageSeconds != null ? ` · ${loaded.ageSeconds}s` : ""}`;
    action = "WAITING_FOR_CONFIRMATION";
    planText = `A ${DESK[style]?.label || style} setup exists, but the public quote is not fresh enough to list as ready.`;
  } else if (orderValid && style !== "stoplevel" && style !== "smc" && style !== "flow" && (record.closed < minClosed || record.win_rate == null)) {
    orderValid = false;
    gate = "sample";
    gateDetail = `${record.closed || 0} closed (need ${minClosed}+)`;
    action = "WAITING_FOR_CONFIRMATION";
    planText = `A ${DESK[style]?.label || style} setup exists, but this symbol needs at least ${minClosed} closed track-record trades before it can list as ready.`;
  } else if (orderValid && style !== "stoplevel" && style !== "smc" && style !== "flow" && record.win_rate < minWinRate) {
    orderValid = false;
    gate = "win_rate";
    gateDetail = `${Math.round(record.win_rate * 100)}% on ${record.closed} closed (need ${Math.round(minWinRate * 100)}%+)`;
    action = "WAITING_FOR_CONFIRMATION";
    planText = `A ${DESK[style]?.label || style} setup exists, but this symbol's track record is below ${Math.round(minWinRate * 100)}% (${Math.round(record.win_rate * 100)}% on ${record.closed} closed), so it is not listed as ready.`;
  } else if (orderValid && style !== "stoplevel" && style !== "smc" && style !== "flow" && recentRate != null && recentRate < Math.max(0.34, minWinRate - 0.14)) {
    orderValid = false;
    gate = "recent";
    gateDetail = `${Math.round(recentRate * 100)}% on last 8 closed`;
    action = "WAITING_FOR_CONFIRMATION";
    planText = `A ${DESK[style]?.label || style} setup exists, but the latest closed sample is cooling off, so it is not listed as ready.`;
  }
  if (orderValid && decision.rr1 != null && Number.isFinite(decision.rr1) && decision.rr1 < minRr) {
    orderValid = false;
    gate = "rr";
    gateDetail = `RR1 ${Number(decision.rr1).toFixed(2)} (need ${minRr.toFixed(2)}+)`;
    action = "WAITING_FOR_CONFIRMATION";
    planText = `A ${DESK[style]?.label || style} setup exists, but reward-to-risk is below ${minRr.toFixed(2)}R, so it is not listed as ready.`;
  }
  if (orderValid && decision.risk_percent != null && Number.isFinite(decision.risk_percent) && decision.risk_percent > maxRisk) {
    orderValid = false;
    gate = "risk";
    gateDetail = `${Number(decision.risk_percent).toFixed(2)}% risk`;
    action = "WAITING_FOR_CONFIRMATION";
    planText = `A ${DESK[style]?.label || style} setup exists, but stop distance is too wide for a high-accuracy ready ticket.`;
  }
  if (orderValid && expectancyAvg != null && record.closed >= matureClosed && expectancyAvg <= minExpectancy) {
    orderValid = false;
    gate = "expectancy";
    gateDetail = `avg closed ${expectancyAvg.toFixed(2)}% (need >${minExpectancy.toFixed(2)}%)`;
    action = "WAITING_FOR_CONFIRMATION";
    planText = `A ${DESK[style]?.label || style} setup exists, but this symbol's average closed result is too weak, so it is not listed as ready.`;
  }
  if (orderValid && profitFactor != null && Number.isFinite(profitFactor) && record.closed >= matureClosed && profitFactor < 1.1) {
    orderValid = false;
    gate = "profit_factor";
    gateDetail = `PF ${profitFactor.toFixed(2)} (need 1.10+)`;
    action = "WAITING_FOR_CONFIRMATION";
    planText = `A ${DESK[style]?.label || style} setup exists, but profit factor on closed samples is too low, so it is not listed as ready.`;
  }
  const tp1Rate = record.closed ? (record.tp1 || 0) / record.closed : null;
  // Skip TP1 gate when overall win rate already clears the desk floor — many wins exit via trail/BE.
  if (
    orderValid
    && tp1Rate != null
    && record.closed >= matureClosed
    && tp1Rate < 0.22
    && (record.win_rate == null || record.win_rate < minWinRate)
  ) {
    orderValid = false;
    gate = "tp1_rate";
    gateDetail = `${Math.round(tp1Rate * 100)}% TP1 hit (need 22%+)`;
    action = "WAITING_FOR_CONFIRMATION";
    planText = `A ${DESK[style]?.label || style} setup exists, but TP1 hit rate on this symbol is too low, so it is not listed as ready.`;
  }
  // A forming sweep can alert before Ready. It still needs a 2R target, a
  // fresh quote, and a price that has not already reached the stop or TP1.
  // The sample and win-rate gates stay on Ready only, so a live sweep is not
  // hidden until enough history exists.
  const earlyGateOk = gate == null || gate === "sample" || gate === "win_rate" || gate === "recent" || gate === "expectancy" || gate === "profit_factor" || gate === "tp1_rate";
  let earlyEntrySide = null;
  let earlyEntryAvailable = false;
  if (
    style !== "position"
    && decision.action === "WAITING_FOR_CONFIRMATION"
    && !orderValid
    && earlyGateOk
    && quoteOk
    && loaded.ageSeconds != null
    && loaded.ageSeconds <= 90
    && decision.projected !== true
    && [decision.entry, decision.stop, decision.tp1].every((value) => value != null && Number.isFinite(Number(value)))
    && Number(decision.entry) !== Number(decision.stop)
  ) {
    earlyEntrySide = Number(decision.entry) > Number(decision.stop) ? "BUY" : "SELL";
    const earlyDecision = { ...decision, action: earlyEntrySide };
    const setupMs = Date.parse(decision.setup_time || "");
    const dataMs = Date.parse(decision.data_timestamp || "");
    const availableAt = signalAvailableAt({ setup_time: decision.setup_time }, style);
    const delayMs = Date.now() - availableAt;
    const ageBars = Number.isFinite(setupMs) && Number.isFinite(dataMs)
      ? (dataMs - setupMs) / (15 * 60 * 1000)
      : Infinity;
    const earlyLateReason = lateEntryReason(earlyDecision, loaded.price, loaded.bars);
    earlyEntryAvailable = decision.rr1 != null
      && Number.isFinite(decision.rr1)
      && decision.rr1 >= minRr
      && decision.risk_percent != null
      && Number.isFinite(decision.risk_percent)
      && decision.risk_percent <= maxRisk
      && Number.isFinite(delayMs)
      && delayMs <= 15 * 60 * 1000
      && delayMs >= -15 * 60 * 1000
      && ageBars >= -0.5
      && ageBars <= 2
      && earlyLateReason == null;
    if (!earlyEntryAvailable) earlyEntrySide = null;
  }
  if (orderValid && decision.setup_time && decision.data_timestamp) {
    const setupMs = Date.parse(decision.setup_time);
    const dataMs = Date.parse(decision.data_timestamp);
    if (Number.isFinite(setupMs) && Number.isFinite(dataMs)) {
      const ageBars = isPosition(style) ? (dataMs - setupMs) / (24 * 60 * 60 * 1000) : (dataMs - setupMs) / (15 * 60 * 1000);
      const maxAge = liveReadyBars(style) + 0.5;
      if (ageBars > maxAge) {
        orderValid = false;
        gate = "freshness";
        gateDetail = `setup age ${ageBars.toFixed(1)} bars`;
        action = "WAITING_FOR_CONFIRMATION";
        planText = `A ${DESK[style]?.label || style} setup exists, but the confirmation is no longer fresh enough for a ready ticket.`;
      }
    }
  }
  // Treat the close of the confirmation candle as the first placeable moment.
  // A late full-universe scan must not turn an old setup into a new Ready ticket.
  if (orderValid && decision.setup_time) {
    const availableAt = signalAvailableAt({ setup_time: decision.setup_time }, style);
    const delayMs = Date.now() - availableAt;
    if (Number.isFinite(delayMs) && delayMs > readyDeliveryToleranceMs(style)) {
      orderValid = false;
      gate = "late";
      gateDetail = `signal reached the board ${Math.floor(delayMs / 60_000)}m after confirmation`;
      action = "WAITING_FOR_CONFIRMATION";
      planText = "This setup is hidden because it reached the board too late to place safely.";
    }
  }
  let unconfirmedLabel = null;
  if (!orderValid && decision.action === "WAITING_FOR_CONFIRMATION" && decision.tp3 != null && decision.entry != null && decision.stop != null) {
    const long = Number(decision.entry) > Number(decision.stop);
    const reached = priceReachedLevel(decision.tp3, long, loaded.price, loaded.bars, decision.setup_time);
    if (reached) {
      unconfirmedLabel = "Not confirmed yet";
      action = "WAITING_FOR_CONFIRMATION";
      gate = gate || "unconfirmed";
      gateDetail = gateDetail || "price reached TP3 before confirmation";
      planText = "Not confirmed yet. Price has already reached TP3.";
    }
  }
  // Wall-clock ready horizon (Home / SW): drop place tickets after ~40m so expired cards cannot linger.
  if (orderValid && decision.setup_time) {
    const setupMs = Date.parse(decision.setup_time);
    if (Number.isFinite(setupMs) && Date.now() - (setupMs + candleCloseOffsetMs(style)) >= readyHorizonMs(style)) {
      orderValid = false;
      gate = "expired";
      gateDetail = "ready window closed";
      action = "WAITING_FOR_CONFIRMATION";
      planText = `This ${DESK[style]?.label || style} setup passed the ready window and is no longer listed to place.`;
    }
  }
  return {
    instrument_id: id,
    display_name: id,
    action,
    entry: decision.entry,
    stop: decision.stop,
    tp1: decision.tp1,
    tp2: decision.tp2,
    tp3: decision.tp3,
    risk_percent: decision.risk_percent,
    rr1: decision.rr1,
    expected_win_rate: decision.expected_win_rate ?? null,
    required_win_rate: decision.required_win_rate ?? null,
    required_rr: decision.required_rr ?? null,
    score: decision.score,
    data_status: loaded.status,
    source: "yahoo_finance",
    data_timestamp: decision.data_timestamp,
    candle_time: decision.data_timestamp,
    candle_pkt: decision.signal_pkt,
    candle_label: decision.signal_label,
    setup_time: decision.setup_time,
    signal_available_at: (() => {
      const availableAt = signalAvailableAt({ setup_time: decision.setup_time }, style);
      return Number.isFinite(availableAt) ? new Date(availableAt).toISOString() : null;
    })(),
    signal_pkt: decision.signal_pkt,
    signal_label: decision.signal_label,
    heat: decision.heat ?? null,
    heat_touches: decision.heat_touches ?? null,
    heatmap: style === "liquidity" ? decision.heatmap || [] : [],
    price: loaded.price,
    quote_status: loaded.status,
    vendor_symbol: loaded.vendor || FEEDS[id].vendor,
    age_seconds: loaded.ageSeconds,
    quote_checked_at: new Date().toISOString(),
    note: FEEDS[id].note,
    fresh,
    metal_focus: isMetalFocus(id),
    style,
    style_label: (DESK[style] || DESK.liquidity).label,
    ...deskTrust(style),
    win_rate: record.win_rate,
    recent_win_rate: recentRate,
    expectancy: expectancyAvg,
    order_valid: orderValid,
    projected: Boolean(decision.levels?.projected),
    held_by_gate: Boolean(gate),
    unconfirmed_label: unconfirmedLabel,
    gate,
    gate_detail: gateDetail,
    early_entry_available: earlyEntryAvailable,
    early_entry_side: earlyEntryAvailable ? earlyEntrySide : null,
    manage_stage: decision.manage_stage || "none",
    manage_stop: decision.manage_stop ?? decision.stop,
    manage_aim: decision.manage_aim ?? decision.tp1,
    original_stop: decision.original_stop ?? decision.stop,
    plan: planText,
    record,
    moves,
    trail: decision.trail || null,
    orders_sent: false,
  };
}

async function rowFor(id, trail = true, style = "liquidity", shadow = false) {
  const loaded = isPosition(style) ? await loadDaily(id) : style === "trendline" ? await loadTrendline(id) : await load(id);
  if (style === "stoplevel") {
    const daily = await loadDaily(id);
    stopDailyBars = daily && Array.isArray(daily.bars) ? daily.bars : null;
  }
  const row = rowFromLoaded(id, loaded, trail, style);
  if (shadow && !isPosition(style)) {
    const result = supportResistanceShadow(loaded.bars);
    row.sr_shadow = result.candidate;
    row.sr_shadow_stats = result.stats;
  }
  return row;
}

function sumRecords(rows) {
  const total = { sl: 0, tp: 0, tp1: 0, tp2: 0, tp3: 0, open: 0 };
  for (const row of rows) {
    const record = row.record || {};
    for (const key of Object.keys(total)) total[key] += record[key] || 0;
  }
  return total;
}

function rank(row) {
  const action = row.action === "BUY" || row.action === "SELL" ? 3 : row.action === "WAITING_FOR_CONFIRMATION" ? 2 : 0;
  return action * 10 + (row.tp1 == null ? 0 : 1) + (row.fresh ? 1 : 0);
}

const cache = new Map();

async function scanner() {
  // Reuse the liquidity desk board — do not start a second full-universe Yahoo scan.
  const view = await cachedResponse(`board:liquidity:true`, RESPONSE_TTL_MS.board, () => board(true, "liquidity"));
  const results = view.rows.map((row) => ({
    instrument_id: row.instrument_id,
    display_name: row.instrument_id,
    asset_class: "public",
    action: row.action,
    data_status: row.data_status,
    qualified: row.action === "BUY" || row.action === "SELL",
    score: row.score,
    entry: row.entry,
    stop: row.stop,
    tp1: row.tp1,
    rr1: row.rr1,
    reason: row.plan,
    executable: false,
  }));
  return { results, qualified: view.qualified, note: "Unqualified rows are not ranked as trades. No order is sent." };
}

async function fetchYahooVendor(vendor, interval, range, bucketSeconds, cacheKey, ttlMs, options = {}) {
  const cached = cache.get(cacheKey);
  const bucketMoved = barBucketStale(cached, bucketSeconds);
  const priority = options.priority === true;
  // During the candle-close window, leave non-priority charts on their last
  // bars so gold and the pinned pairs can download the new candle first.
  if (cached && bucketMoved && !priority && inPriorityWindow() && !releaseRestFetch) return cachedQuoteValue(cached);
  if (cached && !bucketMoved && Date.now() - cached.at < ttlMs) return cachedQuoteValue(cached);
  // Serve a slightly stale quote rather than failing the whole desk when Yahoo is slow.
  // A new 15-minute candle never uses this shortcut — the close has to be fetched.
  if (cached && !bucketMoved && !priority && !isStaticDeploymentRuntime() && Date.now() - cached.at < ttlMs * 12) {
    if (canBackgroundYahooRefresh()) {
      fetchYahooVendorFresh(vendor, interval, range, bucketSeconds, cacheKey, ttlMs).catch(() => {});
    }
    return cachedQuoteValue(cached);
  }
  const value = await fetchYahooVendorFresh(vendor, interval, range, bucketSeconds, cacheKey, ttlMs);
  const latest = cache.get(cacheKey);
  return latest ? cachedQuoteValue(latest) : value;
}

function cachedQuoteValue(cached) {
  const value = cached?.value;
  if (!value || value.ageSeconds == null) return value;
  const ageSeconds = Math.max(0, Number(value.ageSeconds) + Math.floor((Date.now() - cached.at) / 1000));
  let status = "stale";
  if (value.interval === "1d") {
    status = ageSeconds <= 2 * 24 * 60 * 60 ? "live" : ageSeconds <= 4 * 24 * 60 * 60 ? "delayed" : "stale";
  } else {
    status = ageSeconds <= 120 ? "live" : ageSeconds <= 20 * 60 ? "delayed" : "stale";
  }
  return { ...value, ageSeconds, status };
}

function isStaticDeploymentRuntime() {
  try {
    const host = String(globalThis.location?.hostname || "").toLowerCase();
    return host.endsWith("github.io") || host.endsWith("vercel.app");
  } catch (_) {
    return false;
  }
}

function yahooChartUrl(vendor, interval, range, host = "query1") {
  return `https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(vendor)}?interval=${interval}&range=${range}`;
}

async function readYahooJson(response) {
  const text = await response.text();
  const trimmed = text.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("{")) {
    try {
      return JSON.parse(trimmed);
    } catch (_) {
      return null;
    }
  }
  try {
    const wrapped = JSON.parse(trimmed);
    if (wrapped && typeof wrapped.contents === "string") return JSON.parse(wrapped.contents);
  } catch (_) {
    return null;
  }
  return null;
}

async function fetchYahooPayloadOnce(vendor, interval, range, url) {
  let allowed = false;
  for (let attempt = 0; attempt < 4 && !allowed; attempt += 1) {
    if (yahooBudgetRemaining() <= 0) await waitForYahooRoom();
    allowed = takeYahooBudget();
  }
  if (!allowed) return null;
  const gotSlot = await acquireYahoo();
  if (!gotSlot) return null;
  try {
    const readChart = async (chartUrl) => {
      try {
        const response = await Promise.race([
          fetch(chartUrl, {
            headers: { "user-agent": "LiquidityPro/0.1" },
            signal: AbortSignal.timeout(8_000),
          }),
          sleep(6_000).then(() => null),
        ]);
        if (!response || response.status === 429) return { timeout: true };
        if (!response.ok) return null;
        const payload = await Promise.race([readYahooJson(response), sleep(5_000).then(() => null)]);
        return payload || { timeout: true };
      } catch (_) {
        return { timeout: true };
      }
    };
    // GitHub Pages runs this file in the browser. Yahoo sends no
    // Access-Control-Allow-Origin, so a direct chart fetch fails closed and
    // must not be reported as a timeout before the CORS relay runs.
    if (isStaticDeploymentRuntime()) {
      if (relayBlocked()) return { timeout: true };
      try {
        const text = await fetchRelayText(url, 12_000);
        const payload = text ? await readYahooJson({ text: async () => text }) : null;
        if (payload && payload.chart && payload.chart.result) return payload;
      } catch (_) {
        // The relay missed this symbol. The desk retries it on a later pass.
      }
      return { timeout: true };
    }
    try {
      // Race a timer as well as AbortSignal. A socket that ignores abort must
      // still release the Yahoo slot, or the rest of that desk never scans.
      let payload = await readChart(url);
      // Only a blocked Yahoo host is worth a second try. An empty chart is a
      // real miss and must not hold the rest of the book for another download.
      if (payload && payload.timeout && url.includes("query1.finance.yahoo.com")) {
        const alternate = await readChart(url.replace("query1.finance.yahoo.com", "query2.finance.yahoo.com"));
        if (alternate && !alternate.timeout && alternate.chart && alternate.chart.result) payload = alternate;
      }
      if (payload && !payload.timeout && payload.chart) return payload;
      if (payload && payload.timeout) return payload;
    } catch (_) {
      // Browser CORS or network failure.
    }
    return null;
  } finally {
    releaseYahoo();
  }
}

async function fetchYahooPayload(vendor, interval, range) {
  const url = yahooChartUrl(vendor, interval, range);
  const existing = yahooPayloadInflight.get(url);
  if (existing) return existing;
  const work = fetchYahooPayloadOnce(vendor, interval, range, url).finally(() => {
    yahooPayloadInflight.delete(url);
  });
  yahooPayloadInflight.set(url, work);
  return work;
}

async function fetchYahooVendorFresh(vendor, interval, range, bucketSeconds, cacheKey, ttlMs) {
  const empty = { bars: [], price: null, status: "unavailable", ageSeconds: null, vendor, retry: true };
  const payload = await fetchYahooPayload(vendor, interval, range);
  if (!payload || payload.timeout) {
    const cached = cache.get(cacheKey);
    if (cached) return cached.value;
    // A timeout, a 429, or a budget miss is not a dead symbol. Leave it uncached
    // so the next slice can try. Only a real empty chart is remembered.
    if (!payload || payload.timeout || yahooBudgetRemaining() <= 0) return empty;
    cache.set(cacheKey, { at: Date.now(), value: { ...empty, retry: false } });
    return { ...empty, retry: false };
  }
  const result = payload.chart && payload.chart.result && payload.chart.result[0];
  if (!result || !result.timestamp) {
    const cached = cache.get(cacheKey);
    if (cached) return cached.value;
    return { ...empty, retry: false };
  }
  const quote = (result.indicators.quote && result.indicators.quote[0]) || {};
  const raw = [];
  result.timestamp.forEach((stamp, index) => {
    const open = quote.open && quote.open[index];
    const high = quote.high && quote.high[index];
    const low = quote.low && quote.low[index];
    const close = quote.close && quote.close[index];
    if ([open, high, low, close].some((value) => value == null || !Number.isFinite(value))) return;
    raw.push({ time: stamp, open, high, low, close, volume: (quote.volume && quote.volume[index]) || 0 });
  });
  const bars = floor(raw, bucketSeconds);
  const meta = result.meta || {};
  const market = meta.regularMarketTime || 0;
  const age = market ? Math.max(0, Math.floor(Date.now() / 1000 - market)) : null;
  const price = Number.isFinite(meta.regularMarketPrice) ? meta.regularMarketPrice : bars.length ? bars[bars.length - 1].close : null;
  let status = "unavailable";
  if (price != null && age != null) {
    if (interval === "1d") status = age <= 2 * 24 * 60 * 60 ? "live" : age <= 4 * 24 * 60 * 60 ? "delayed" : "stale";
    else status = age <= 120 ? "live" : age <= 20 * 60 ? "delayed" : "stale";
  }
  const value = { bars, price, status, ageSeconds: age, interval, vendor };
  cache.set(cacheKey, { at: Date.now(), value });
  return value;
}

async function fetchYahoo(id, interval, range, bucketSeconds, cacheKey, ttlMs, options) {
  return fetchYahooVendor(FEEDS[id].vendor, interval, range, bucketSeconds, cacheKey, ttlMs, options);
}

let gold247Shift = null;

function shiftBars(bars, shift) {
  return bars.map((bar) => ({
    ...bar,
    open: bar.open + shift,
    high: bar.high + shift,
    low: bar.low + shift,
    close: bar.close + shift,
  }));
}

async function loadXau247(interval, range, bucketSeconds, cacheKey, ttlMs, options = {}) {
  const cached = cache.get(cacheKey);
  const bucketMoved = barBucketStale(cached, bucketSeconds);
  const priority = options.priority === true;
  if (cached && bucketMoved && !priority && inPriorityWindow() && !releaseRestFetch) return cachedQuoteValue(cached);
  if (cached && !bucketMoved && Date.now() - cached.at < ttlMs) return cachedQuoteValue(cached);
  const [paxg, comex] = await Promise.all([
    fetchYahooVendor("PAXG-USD", interval, range, bucketSeconds, `${cacheKey}:paxg`, ttlMs, options),
    fetchYahooVendor("GC=F", interval, range, bucketSeconds, `${cacheKey}:gcf`, ttlMs, options),
  ]);
  if (paxg.price == null || !paxg.bars.length) {
    const fallback = comex.price != null ? { ...comex, vendor: "GC=F" } : paxg;
    cache.set(cacheKey, { at: Date.now(), value: fallback });
    return fallback;
  }
  if (comex.price != null && Number.isFinite(comex.price) && (comex.status === "live" || comex.status === "delayed" || gold247Shift == null)) {
    gold247Shift = comex.price - paxg.price;
  }
  const shift = gold247Shift == null ? 0 : gold247Shift;
  const value = {
    bars: shiftBars(paxg.bars, shift),
    price: paxg.price + shift,
    status: paxg.status,
    ageSeconds: paxg.ageSeconds,
    interval,
    vendor: "GC=F+PAXG",
    shift,
    comex_price: comex.price,
    paxg_price: paxg.price,
  };
  cache.set(cacheKey, { at: Date.now(), value });
  return value;
}

const spotMidCache = new Map();
const lastGoodSpot = new Map();

function keepSpot(key, value) {
  if (Number.isFinite(value) && value > 0) {
    lastGoodSpot.set(key, { at: Date.now(), value });
    return value;
  }
  const prior = lastGoodSpot.get(key);
  if (prior && Date.now() - prior.at < 3 * 60 * 1000) return prior.value;
  return null;
}

let relayChain = Promise.resolve();
let relayQueued = 0;
let lastRelayAt = 0;
let relayCooldownUntil = 0;
const relayBudget = { limit: 8, windowMs: 60_000, count: 0, startedAt: 0 };

function relayBudgetLeft() {
  const now = Date.now();
  if (!relayBudget.startedAt || now - relayBudget.startedAt >= relayBudget.windowMs) return relayBudget.limit;
  return Math.max(0, relayBudget.limit - relayBudget.count);
}

function takeRelayBudget() {
  const now = Date.now();
  if (!relayBudget.startedAt || now - relayBudget.startedAt >= relayBudget.windowMs) {
    relayBudget.startedAt = now;
    relayBudget.count = 0;
  }
  if (relayBudget.count >= relayBudget.limit) return false;
  relayBudget.count += 1;
  return true;
}

function relayBlocked() {
  return Date.now() < relayCooldownUntil || relayBudgetLeft() <= 0 || relayQueued >= 3;
}

// GitHub Pages cannot call Yahoo directly. r.jina.ai is the relay, and it
// answers 429 when several desks ask at once. One call at a time, eight a
// minute, and a pause after a 429. Cached charts cover that pause.
async function fetchRelayText(url, timeoutMs = 12_000) {
  if (relayBlocked()) return null;
  relayQueued += 1;
  const run = relayChain.then(async () => {
    try {
      if (Date.now() < relayCooldownUntil || relayBudgetLeft() <= 0) return null;
      const wait = 3_000 - (Date.now() - lastRelayAt);
      if (wait > 0) await sleep(wait);
      if (Date.now() < relayCooldownUntil || !takeRelayBudget()) return null;
      lastRelayAt = Date.now();
      const response = await fetch(`https://r.jina.ai/${url}`, {
        headers: { "X-Return-Format": "text", Accept: "text/plain" },
        signal: AbortSignal.timeout(timeoutMs),
      });
      const text = (await response.text()).trim();
      if (response.status === 429 || text.startsWith("RateLimit") || text.includes("Too Many Requests")) {
        relayCooldownUntil = Date.now() + 75_000;
        return null;
      }
      if (!response.ok || !text || text.startsWith("<")) return null;
      return text;
    } catch (_) {
      return null;
    } finally {
      relayQueued = Math.max(0, relayQueued - 1);
    }
  });
  relayChain = run.then(() => undefined, () => undefined);
  return run;
}

async function readRelay(url, timeoutMs = 8_000) {
  try {
    if (isStaticDeploymentRuntime()) {
      const text = await fetchRelayText(url, timeoutMs);
      if (!text) return null;
      return JSON.parse(text);
    }
    const response = await fetch(url, {
      headers: { "user-agent": "LiquidityPro/0.1" },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return null;
    const text = (await response.text()).trim();
    if (!text || text.startsWith("RateLimit") || text.startsWith("<")) return null;
    return JSON.parse(text);
  } catch (_) {
    return null;
  }
}

async function spotMid(pair) {
  const hit = spotMidCache.get(pair);
  if (hit && Date.now() - hit.at < (isStaticDeploymentRuntime() ? 120_000 : 20_000)) return hit.value;
  let value = null;
  const rows = await readRelay(`https://forex-data-feed.swissquote.com/public-quotes/bboquotes/instrument/${pair}`, 4_000);
  const prices = (rows && rows[0] && rows[0].spreadProfilePrices) || [];
  const prime = prices.find((item) => item.spreadProfile === "prime") || prices[0];
  if (prime && Number.isFinite(prime.bid) && Number.isFinite(prime.ask)) value = (prime.bid + prime.ask) / 2;
  value = keepSpot(`sq:${pair}`, value);
  spotMidCache.set(pair, { at: Date.now(), value });
  return value;
}

function scaleBars(bars, factor) {
  return bars.map((bar) => ({
    ...bar,
    open: bar.open * factor,
    high: bar.high * factor,
    low: bar.low * factor,
    close: bar.close * factor,
  }));
}

function anchorBarsToSpot(loaded, spot) {
  if (!loaded || !Array.isArray(loaded.bars) || !loaded.bars.length || !Number.isFinite(spot)) return loaded;
  const last = loaded.bars[loaded.bars.length - 1].close;
  if (!Number.isFinite(last) || last === 0) return loaded;
  const factor = spot / last;
  // Scale the whole pattern onto the latest cash print so entry, stop, and targets
  // move together. Natural gas cash sits further from the futures print than gold.
  // Reject only a gap large enough to mean the wrong symbol.
  if (!Number.isFinite(factor) || factor < 0.7 || factor > 1.35) return loaded;
  return {
    ...loaded,
    bars: scaleBars(loaded.bars, factor),
    price: spot,
    status: "live",
    ageSeconds: 5,
    vendor: `${loaded.vendor || "yahoo"}+tradingview`,
  };
}

// Same symbols a TradingView chart uses for these Exness names. One scanner call covers the board.
const TV_TICKERS = {
  XAUUSD: "OANDA:XAUUSD",
  XAUUSD247: "OANDA:XAUUSD",
  XAGUSD: "TVC:SILVER",
  XPTUSD: "TVC:PLATINUM",
  XPDUSD: "TVC:PALLADIUM",
  XCUUSD: "OANDA:XCUUSD",
  EURUSD: "OANDA:EURUSD",
  GBPUSD: "OANDA:GBPUSD",
  USDJPY: "OANDA:USDJPY",
  USDCHF: "OANDA:USDCHF",
  USDCAD: "OANDA:USDCAD",
  AUDUSD: "OANDA:AUDUSD",
  NZDUSD: "OANDA:NZDUSD",
  EURGBP: "OANDA:EURGBP",
  EURJPY: "OANDA:EURJPY",
  EURCHF: "OANDA:EURCHF",
  EURAUD: "OANDA:EURAUD",
  EURCAD: "OANDA:EURCAD",
  EURNZD: "OANDA:EURNZD",
  GBPJPY: "OANDA:GBPJPY",
  GBPCHF: "OANDA:GBPCHF",
  GBPAUD: "OANDA:GBPAUD",
  GBPCAD: "OANDA:GBPCAD",
  GBPNZD: "OANDA:GBPNZD",
  AUDJPY: "OANDA:AUDJPY",
  AUDNZD: "OANDA:AUDNZD",
  AUDCAD: "OANDA:AUDCAD",
  AUDCHF: "OANDA:AUDCHF",
  NZDJPY: "OANDA:NZDJPY",
  NZDCAD: "OANDA:NZDCAD",
  NZDCHF: "OANDA:NZDCHF",
  CADJPY: "OANDA:CADJPY",
  CADCHF: "OANDA:CADCHF",
  CHFJPY: "OANDA:CHFJPY",
  BTCUSD: "BINANCE:BTCUSDT",
  ETHUSD: "BINANCE:ETHUSDT",
  USOIL: "FX:USOIL",
  UKOIL: "NYMEX:BZ1!",
  XNGUSD: "OANDA:NATGASUSD",
  US30: "OANDA:US30USD",
  US500: "SP:SPX",
  USTEC: "NASDAQ:NDX",
  UK100: "TVC:UKX",
  DE30: "TVC:DEU40",
  JP225: "TVC:NI225",
  FR40: "TVC:CAC40",
  AUS200: "OANDA:AU200AUD",
  HK50: "TVC:HSI",
  STOXX50: "TVC:SX5E",
  US2000: "TVC:RUT",
  INDIA50: "NSE:NIFTY",
  ES35: "TVC:IBEX35",
  IT40: "INDEX:FTSEMIB",
  CH20: "SIX:SMI",
  SG20: "TVC:STI",
  VIX: "TVC:VIX",
  XAUEUR: "OANDA:XAUEUR",
  XAUGBP: "OANDA:XAUGBP",
  XAUAUD: "OANDA:XAUAUD",
  XAGEUR: "OANDA:XAGEUR",
  XAGGBP: "OANDA:XAGGBP",
  XAGAUD: "OANDA:XAGAUD",
  ETHBTC: "BINANCE:ETHBTC",
  BTCUSDT: "BINANCE:BTCUSDT",
};
for (const id of Object.keys(FEEDS)) {
  if (id === "DXY" && !TV_TICKERS[id]) TV_TICKERS[id] = "TVC:DXY";
  else if (/^[A-Z]{6}$/.test(id) && !TV_TICKERS[id] && !EXNESS_INDEX_IDS.has(id) && !id.startsWith("X")) TV_TICKERS[id] = `FX_IDC:${id}`;
}

let tvQuoteCache = { at: 0, prices: null };
let tvQuoteInflight = null;

async function tradingViewPrices() {
  if (tvQuoteCache.prices && Date.now() - tvQuoteCache.at < 15_000) return tvQuoteCache.prices;
  if (tvQuoteInflight) return tvQuoteInflight;
  tvQuoteInflight = fetchTradingViewPrices();
  try {
    return await tvQuoteInflight;
  } finally {
    tvQuoteInflight = null;
  }
}

async function fetchTradingViewPrices() {
  const tickers = [...new Set(Object.entries(TV_TICKERS).filter(([id]) => inActiveBook(id)).map(([, ticker]) => ticker))];
  let byTicker = {};
  // Keep scanner payloads bounded as the full Exness FX catalog grows.
  const tickerBatches = [];
  for (let offset = 0; offset < tickers.length; offset += 40) tickerBatches.push(tickers.slice(offset, offset + 40));
  const scans = await Promise.allSettled(tickerBatches.map(async (batch) => {
    const response = await Promise.race([
      fetch("https://scanner.tradingview.com/global/scan", {
        method: "POST",
        headers: { "content-type": "application/json", "user-agent": "LiquidityPro/0.1" },
        body: JSON.stringify({ symbols: { tickers: batch, query: { types: [] } }, columns: ["close"] }),
        signal: AbortSignal.timeout(6_000),
      }),
      sleep(7_000).then(() => null),
    ]);
    if (!response) return [];
    if (!response.ok) return [];
    const payload = await response.json();
    return payload.data || [];
  }));
  for (const result of scans) {
    if (result.status !== "fulfilled") continue;
    for (const row of result.value) {
      const value = Number(row.d && row.d[0]);
      if (row.s && Number.isFinite(value)) byTicker[row.s] = value;
    }
  }
  const prices = {};
  const missing = [];
  for (const [id, ticker] of Object.entries(TV_TICKERS)) {
    if (Number.isFinite(byTicker[ticker])) prices[id] = byTicker[ticker];
    else missing.push(ticker);
  }
  // Only retry the known one-off mismatch. Serial retries for every unsupported ticker
  // would make a larger universe slow and delay the first usable board.
  for (const ticker of [...new Set(missing)].filter((value) => value === TV_TICKERS.XNGUSD)) {
    try {
      const response = await fetch("https://scanner.tradingview.com/global/scan", {
        method: "POST",
        headers: { "content-type": "application/json", "user-agent": "LiquidityPro/0.1" },
        body: JSON.stringify({ symbols: { tickers: [ticker], query: { types: [] } }, columns: ["close"] }),
        signal: AbortSignal.timeout(4_000),
      });
      if (!response.ok) continue;
      const payload = await response.json();
      const row = (payload.data || [])[0];
      const value = Number(row && row.d && row.d[0]);
      if (Number.isFinite(value)) byTicker[ticker] = value;
    } catch (_) {
      // Leave this symbol on the public series.
    }
  }
  for (const [id, ticker] of Object.entries(TV_TICKERS)) {
    if (prices[id] == null && Number.isFinite(byTicker[ticker])) prices[id] = byTicker[ticker];
  }
  // Keep the last good board if this scan failed.
  if (Object.keys(prices).length) tvQuoteCache = { at: Date.now(), prices };
  return Object.keys(prices).length ? prices : (tvQuoteCache.prices || {});
}

const tvCloseCache = new Map();

async function tradingViewClose(id) {
  const ticker = TV_TICKERS[id];
  if (!ticker) return null;
  const hit = tvCloseCache.get(id);
  if (hit && Date.now() - hit.at < (isStaticDeploymentRuntime() ? 180_000 : 20_000)) return hit.value;
  let value = null;
  if (isStaticDeploymentRuntime()) {
    const payload = await readRelay(`https://scanner.tradingview.com/symbol?symbol=${encodeURIComponent(ticker)}&fields=close&no_404=true`, 6_000);
    const close = Number(payload && payload.close);
    value = Number.isFinite(close) ? close : null;
  } else {
    const prices = await tradingViewPrices();
    value = Number.isFinite(prices[id]) ? prices[id] : null;
  }
  value = keepSpot(`tv:${id}`, value);
  tvCloseCache.set(id, { at: Date.now(), value });
  return value;
}

async function alignToTradingView(id, loaded) {
  let spot = await tradingViewClose(id);
  // Gold and silver use the cash bid/ask mid so a missed chart quote cannot
  // leave the ticket on the futures print.
  if (id === "XAUUSD" || id === "XAUUSD247") {
    const cash = await spotMid("XAU/USD");
    if (Number.isFinite(cash)) spot = cash;
  } else if (id === "XAGUSD") {
    const cash = await spotMid("XAG/USD");
    if (Number.isFinite(cash)) spot = cash;
  }
  return anchorBarsToSpot(loaded, spot);
}

async function loadQuotedCross(id, interval, range, bucketSeconds, ttlMs, options) {
  const spec = FEEDS[id];
  const quoteId = spec && spec.crossQuote;
  const quoteVendor = quoteId && FEEDS[quoteId] && FEEDS[quoteId].vendor;
  const empty = { bars: [], price: null, status: "unavailable", ageSeconds: null, vendor: spec && spec.vendor, interval };
  if (!quoteVendor) return empty;
  const [base, quote] = await Promise.all([
    fetchYahooVendor(spec.vendor, interval, range, bucketSeconds, `${id}:metal:${interval}`, ttlMs, options),
    fetchYahooVendor(quoteVendor, interval, range, bucketSeconds, `${quoteId}:${interval}`, ttlMs, options),
  ]);
  if (!base || !quote || !Array.isArray(base.bars) || !base.bars.length || !Array.isArray(quote.bars) || !quote.bars.length) return empty;
  const quoteClose = new Map(quote.bars.map((bar) => [bar.time, bar.close]));
  const bars = [];
  for (const bar of base.bars) {
    const fx = quoteClose.get(bar.time);
    if (!(fx > 0)) continue;
    bars.push({
      time: bar.time,
      open: bar.open / fx,
      high: Math.max(bar.high, bar.open, bar.close) / fx,
      low: Math.min(bar.low, bar.open, bar.close) / fx,
      close: bar.close / fx,
      volume: bar.volume || 0,
    });
  }
  if (!bars.length) return empty;
  const ageSeconds = [base.ageSeconds, quote.ageSeconds].filter((age) => age != null).reduce((max, age) => Math.max(max, age), 0);
  const status = base.status === "unavailable" || quote.status === "unavailable"
    ? "unavailable"
    : base.status === "live" && quote.status === "live"
      ? "live"
      : base.status === "stale" || quote.status === "stale"
        ? "stale"
        : "delayed";
  return { bars, price: bars[bars.length - 1].close, status, ageSeconds, interval, vendor: `${spec.vendor}/${quoteVendor}` };
}

function aggregateTrendlineBars(bars, seconds) {
  const grouped = aggregateBars(bars, seconds);
  return grouped.map((bar) => ({
    ...bar,
    time: typeof bar.time === "number" ? new Date(bar.time * 1000).toISOString() : bar.time,
  }));
}

async function loadTrendline(id, fallback = null) {
  const spec = trendlineSpec();
  if (trendlineTf === "M15" && fallback && Array.isArray(fallback.bars) && fallback.bars.length) return fallback;
  if (trendlineTf === "M15") return load(id);
  const ttlMs = isStaticDeploymentRuntime()
    ? (isMetalFocus(id) ? 90_000 : 180_000)
    : (isMetalFocus(id) ? 8_000 : 60_000);
  const cacheKey = `tl:${trendlineTf}:${id}`;
  let loaded;
  if (FEEDS[id] && FEEDS[id].crossQuote) {
    loaded = await loadQuotedCross(id, spec.interval, spec.range, spec.aggregate ? 60 * 60 : spec.seconds, ttlMs);
  } else if (id === "XAUUSD247") {
    loaded = await loadXau247(spec.interval, spec.range, spec.aggregate ? 60 * 60 : spec.seconds, `xau247:${cacheKey}`, ttlMs);
  } else {
    loaded = await fetchYahoo(id, spec.interval, spec.range, spec.aggregate ? 60 * 60 : spec.seconds, cacheKey, ttlMs);
  }
  loaded = await alignToTradingView(id, loaded);
  if (spec.aggregate && Array.isArray(loaded.bars)) {
    loaded = { ...loaded, bars: aggregateTrendlineBars(loaded.bars, spec.aggregate), interval: "4h" };
  }
  return loaded;
}

async function load(id) {
  // Metals stay on a short quote so a forming-candle Early Entry can appear
  // before the 15-minute close. Pinned pairs refresh quickly after that close.
  const priority = isPrioritySymbol(id);
  // A new 15-minute candle still refetches immediately. Inside the same candle,
  // pinned names do not need a fresh download every few seconds — that was
  // using the whole Yahoo budget and leaving the rest of the book unscanned.
  const ttlMs = isStaticDeploymentRuntime()
    ? (isMetalFocus(id) ? 90_000 : 180_000)
    : (isMetalFocus(id) ? 8_000 : priority ? 45_000 : 60_000);
  const options = { priority };
  if (FEEDS[id] && FEEDS[id].crossQuote) {
    return alignToTradingView(id, await loadQuotedCross(id, "15m", "1mo", 15 * 60, ttlMs, options));
  }
  const loaded = id === "XAUUSD247"
    ? await loadXau247("15m", "1mo", 15 * 60, "xau247:15m", ttlMs, options)
    : await fetchYahoo(id, "15m", "1mo", 15 * 60, id, ttlMs, options);
  return alignToTradingView(id, loaded);
}

async function loadDaily(id) {
  const ttlMs = isMetalFocus(id) ? 120_000 : 180_000;
  if (FEEDS[id] && FEEDS[id].crossQuote) {
    return alignToTradingView(id, await loadQuotedCross(id, "1d", "2y", 24 * 60 * 60, ttlMs));
  }
  const loaded = id === "XAUUSD247"
    ? await loadXau247("1d", "2y", 24 * 60 * 60, "xau247:1d", ttlMs)
    : await fetchYahoo(id, "1d", "2y", 24 * 60 * 60, `daily:${id}`, ttlMs);
  return alignToTradingView(id, loaded);
}

function floor(bars, seconds) {
  const buckets = new Map();
  for (const bar of bars) {
    const key = bar.time - (bar.time % seconds);
    const current = buckets.get(key);
    if (!current) {
      buckets.set(key, { ...bar, time: new Date(key * 1000).toISOString() });
      continue;
    }
    current.high = Math.max(current.high, bar.high);
    current.low = Math.min(current.low, bar.low);
    current.close = bar.close;
    current.volume += bar.volume || 0;
  }
  return [...buckets.keys()].sort((a, b) => a - b).map((key) => buckets.get(key));
}

function plan(bars) {
  const empty = base("NO_TRADE", null, "No confirmed liquidity sweep.");
  if (bars.length < 20) return empty;
  const closed = bars.slice(0, -1);
  const last = closed[closed.length - 1];
  const atr = averageRange(closed);
  const pools = swings(closed, atr);
  applyHeat(closed, pools, atr);
  let setup = null;
  // The reclaim candle itself is the entry. A later bar must still hold, but a
  // fresh reclaim is ready at its own close, while price is still at the pool.
  for (let index = 5; index < closed.length; index += 1) {
    const bar = closed[index];
    let swept = null;
    for (const pool of pools) {
      if (pool.index >= index || index - pool.index > 48) continue;
      let candidate = null;
      if (pool.side === "BSL" && bar.high > pool.price) {
        candidate = { direction: "bearish", pool: pool.price, extreme: bar.high, close: bar.close, index, time: bar.time, reclaimed: bar.close < pool.price, projected: false, heat: pool.heat || 0, touches: pool.touches || 1, side: pool.side };
      }
      if (pool.side === "SSL" && bar.low < pool.price) {
        candidate = { direction: "bullish", pool: pool.price, extreme: bar.low, close: bar.close, index, time: bar.time, reclaimed: bar.close > pool.price, projected: false, heat: pool.heat || 0, touches: pool.touches || 1, side: pool.side };
      }
      if (!candidate || !candidate.reclaimed) continue;
      if (!swept || candidate.heat > swept.heat || (candidate.heat === swept.heat && candidate.touches > swept.touches)) swept = candidate;
    }
    if (!swept) continue;
    const depth = Math.abs(swept.extreme - swept.pool);
    if (depth < atr * 0.18 || depth > atr * 1.15) continue;
    const heldDistance = swept.direction === "bullish" ? swept.close - swept.pool : swept.pool - swept.close;
    if (heldDistance < atr * 0.08) continue;
    if ((swept.touches || 1) < 2) continue;
    if (bodyStrength(bar) < 0.4) continue;
    if (swept.direction === "bullish" ? closeLocation(bar) < 0.48 : closeLocation(bar) > 0.52) continue;
    const confirm = confirmBar(closed, index, (next) => (
      swept.direction === "bullish"
        ? next.close >= swept.pool
        : next.close <= swept.pool
    ));
    if (!confirm) continue;
    if (!heatAllows(pools, swept)) continue;
    // Keep live tickets on recent confirms (not weeks-old reclaims), but allow a few bars.
    if (!confirmIsLive(closed, confirm.index, "liquidity")) continue;
    setup = { ...swept, index: confirm.index, time: confirm.time, signalIndex: index };
  }
  // A forming M15 candle can already sweep and reclaim a known pool before its
  // close. Surface that as an early, non-ready watch so a user can inspect a
  // small starter while the closed-candle confirmation is still pending.
  // The normal Ready path and its backtest record continue to require closed
  // candles, displacement, and next-bar hold.
  if (!setup && bars.length > closed.length) {
    const forming = bars[bars.length - 1];
    let liveSweep = null;
    for (const pool of pools) {
      if (pool.index >= closed.length || closed.length - pool.index > 48) continue;
      let candidate = null;
      if (pool.side === "BSL" && forming.high > pool.price && forming.close < pool.price) {
        candidate = { direction: "bearish", pool: pool.price, extreme: forming.high, close: forming.close, index: closed.length, time: forming.time, reclaimed: true, projected: false, live_candidate: true, heat: pool.heat || 0, touches: pool.touches || 1, side: pool.side };
      }
      if (pool.side === "SSL" && forming.low < pool.price && forming.close > pool.price) {
        candidate = { direction: "bullish", pool: pool.price, extreme: forming.low, close: forming.close, index: closed.length, time: forming.time, reclaimed: true, projected: false, live_candidate: true, heat: pool.heat || 0, touches: pool.touches || 1, side: pool.side };
      }
      if (!candidate) continue;
      const depth = Math.abs(candidate.extreme - candidate.pool);
      const heldDistance = candidate.direction === "bullish" ? candidate.close - candidate.pool : candidate.pool - candidate.close;
      if (depth < atr * 0.18 || depth > atr * 1.15 || heldDistance < atr * 0.08) continue;
      if (candidate.direction === "bullish" ? closeLocation(forming) < 0.48 : closeLocation(forming) > 0.52) continue;
      if (!heatAllows(pools, candidate)) continue;
      if (!liveSweep || candidate.heat > liveSweep.heat || (candidate.heat === liveSweep.heat && candidate.touches > liveSweep.touches)) liveSweep = candidate;
    }
    if (liveSweep) setup = liveSweep;
  }
  if (!setup) {
    const ssl = [...pools].reverse().find((pool) => pool.side === "SSL");
    const bsl = [...pools].reverse().find((pool) => pool.side === "BSL");
    const bullish = Boolean(ssl) && (!bsl || ssl.index >= bsl.index);
    const pool = bullish ? ssl : bsl;
    if (pool) {
      const swingBar = closed[pool.index] || last;
      setup = {
        direction: bullish ? "bullish" : "bearish",
        pool: pool.price,
        extreme: pool.price,
        close: last.close,
        index: pool.index,
        time: swingBar.time,
        reclaimed: false,
        projected: true,
      };
    }
  }
  if (!setup) return { ...empty, data_timestamp: last.time, setup_time: null, order_valid: false, manage_stage: "none", ...times(last.time) };
  const entry = setup.pool;
  // Structure stop from the reclaim bar, not the confirmation bar.
  const stopSetup = setup.projected ? setup : { ...setup, index: setup.signalIndex ?? setup.index };
  const placed = structureStop(stopSetup, pools, atr);
  const stop = placed.stop;
  const risk = placed.risk;
  const riskPct = entry ? (risk / entry) * 100 : 0;
  let targets = opposing(pools, setup.direction, entry, risk);
  // Floor RR so reclaim tickets are not all held by the accuracy RR gate.
  if (placed.logical && risk > 0) {
    const sign = setup.direction === "bullish" ? 1 : -1;
    const floor = [2, 3, 5].map((mult) => entry + sign * risk * mult);
    if (targets[0] == null) {
      targets = floor;
    } else {
      const rr = Math.abs(targets[0] - entry) / risk;
      if (rr < 2) targets = floor;
    }
  }
  const recent = !setup.projected && !setup.live_candidate && setup.reclaimed && confirmIsLive(closed, setup.index, "liquidity");
  const side = setup.direction === "bullish" ? "BUY" : "SELL";
  const rr1 = !targets[0] || risk === 0 ? null : Math.abs(targets[0] - entry) / risk;
  const qualified = recent && placed.logical && targets[0] != null && (rr1 == null || rr1 >= 2);
  const hot = true;
  const ready = qualified && hot;
  // Projected nearest-pool sketches are chart context only — not waiting tickets.
  const action = ready
    ? side
    : (!setup.projected && targets[0] != null)
      ? "WAITING_FOR_CONFIRMATION"
      : "NO_TRADE";
  const text = action === "BUY" || action === "SELL"
    ? `${action} is ready to place. The heatmap marks this level as stacked liquidity, ${(setup.touches || 1) === 1 ? "1 touch" : `${setup.touches} touches`}. The stop is beyond the swept support, ${riskPct.toFixed(2)}% from entry. You place the order. Nothing is sent.`
    : qualified && !hot
      ? "Price swept a level, but the heatmap is cold there, so this is not called ready."
      : !placed.logical
      ? `The support stop would be ${riskPct.toFixed(2)}% away, so this is not called ready.`
      : setup.projected
        ? "Nearest liquidity is marked for the chart. No reclaim confirmation yet, so this is not a waiting ticket."
      : setup.live_candidate
        ? "A forming candle has swept and reclaimed a known liquidity pool. This is an early watch only; the close, displacement, and follow-through confirmation are still pending."
      : action === "WAITING_FOR_CONFIRMATION"
        ? "Entry, stop, and targets are drawn from the swept support. The rejection is not clean enough to call ready."
        : "No target is confirmed, so this is not an order.";
  return {
    action,
    instrument_id: null,
    entry,
    stop,
    tp1: targets[0] || null,
    tp2: targets[1] || null,
    tp3: targets[2] || null,
    rr1,
    risk_percent: riskPct,
    score: null,
    score_is_probability: false,
    data_timestamp: setup.live_candidate ? setup.time : last.time,
    data_status: "delayed",
    source: "yahoo_finance",
    rejection_reasons: action === "NO_TRADE" ? [{ code: "STALE_SETUP", message: text }] : [],
    explanation: [text, "The score is a rules checklist, not a probability.", "Orders are not sent."],
    levels: {
      entry,
      stop,
      tp1: targets[0] || null,
      tp2: targets[1] || null,
      tp3: targets[2] || null,
      sweep_extreme: setup.extreme,
      reclaim: setup.pool,
      projected: Boolean(setup.projected),
      status: action === "BUY" || action === "SELL" ? "ready" : action === "WAITING_FOR_CONFIRMATION" ? "conditional" : "no_trade",
      evidence: "calculated",
    },
    markers: [{ time: setup.time, kind: "SWEEP", direction: setup.direction }],
    liquidity: pools.slice(-8).map((pool) => ({ price: pool.price, side: pool.side, untouched: true, invalidated: false })),
    fvgs: [],
    order_blocks: [],
    plan: text,
    heat: setup.heat ?? null,
    heat_touches: setup.touches ?? null,
    heatmap: [...pools].sort((a, b) => (b.heat || 0) - (a.heat || 0)).slice(0, 6).map((pool) => ({ price: pool.price, side: pool.side, heat: pool.heat || 0, touches: pool.touches || 1 })),
    setup_time: setup.projected ? null : setup.time,
    order_valid: action === "BUY" || action === "SELL",
    ...times(setup.time),
  };
}

// Experimental support/resistance entries run only for shadow display. They never
// become rows in Ready or enter the established desks' alerts and statistics.
function supportResistanceCandidate(closed) {
  if (!Array.isArray(closed) || closed.length < 30) return null;
  const last = closed[closed.length - 1];
  const atr = averageRange(closed);
  const zones = swings(closed, atr);
  let setup = null;
  // Evaluate only recent closed turns; entry is after one additional closed bar holds.
  for (let index = Math.max(8, closed.length - 9); index < closed.length - 1; index += 1) {
    const bar = closed[index];
    const supports = zones.filter((zone) => zone.side === "SSL" && zone.index < index - 1);
    const resists = zones.filter((zone) => zone.side === "BSL" && zone.index < index - 1);
    const support = supports
      .filter((zone) => bar.low <= zone.price + atr * 0.12 && bar.low >= zone.price - atr * 0.35)
      .sort((a, b) => Math.abs(a.price - bar.low) - Math.abs(b.price - bar.low))[0];
    if (support) {
      const turned = bar.close > support.price && bar.close > bar.open && closeLocation(bar) >= 0.58 && bodyStrength(bar) >= 0.35;
      const near = Math.abs(bar.close - support.price) <= atr * 0.45;
      const confirm = nextBarHold(closed, index, (next) => next.close >= bar.close - atr * 0.05 && next.low > support.price - atr * 0.2);
      if (turned && near && confirm) {
        const entry = confirm.close;
        const stop = Math.min(bar.low, support.price) - Math.max(atr * 0.08, tick(entry));
        const risk = entry - stop;
        const riskPct = entry ? risk / entry * 100 : 0;
        if (risk > 0 && riskPct <= 0.55 && riskPct >= 0.04 && risk <= atr * 0.7) {
          const opposite = resists.filter((zone) => zone.price > entry + risk * 1.2).sort((a, b) => a.price - b.price)[0];
          setup = { action: "BUY", level_type: "support", level: support.price, entry, stop, risk, opposite: opposite?.price ?? null, touches: support.touches || 1, setup_time: confirm.time, signal_time: bar.time, index: confirm.index };
        }
      }
    }
    const resist = resists
      .filter((zone) => bar.high >= zone.price - atr * 0.12 && bar.high <= zone.price + atr * 0.35)
      .sort((a, b) => Math.abs(a.price - bar.high) - Math.abs(b.price - bar.high))[0];
    if (resist) {
      const turned = bar.close < resist.price && bar.close < bar.open && closeLocation(bar) <= 0.42 && bodyStrength(bar) >= 0.35;
      const near = Math.abs(bar.close - resist.price) <= atr * 0.45;
      const confirm = nextBarHold(closed, index, (next) => next.close <= bar.close + atr * 0.05 && next.high < resist.price + atr * 0.2);
      if (turned && near && confirm) {
        const entry = confirm.close;
        const stop = Math.max(bar.high, resist.price) + Math.max(atr * 0.08, tick(entry));
        const risk = stop - entry;
        const riskPct = entry ? risk / entry * 100 : 0;
        if (risk > 0 && riskPct <= 0.55 && riskPct >= 0.04 && risk <= atr * 0.7) {
          const opposite = supports.filter((zone) => zone.price < entry - risk * 1.2).sort((a, b) => b.price - a.price)[0];
          setup = { action: "SELL", level_type: "resistance", level: resist.price, entry, stop, risk, opposite: opposite?.price ?? null, touches: resist.touches || 1, setup_time: confirm.time, signal_time: bar.time, index: confirm.index };
        }
      }
    }
  }
  if (!setup || setup.index !== closed.length - 1) return null;
  const oppositeR = setup.opposite == null ? null : Math.abs(setup.opposite - setup.entry) / setup.risk;
  const useOpposite = oppositeR != null && oppositeR >= 1.2 && oppositeR <= 4;
  const targetR = useOpposite ? oppositeR : 1.5;
  return {
    ...setup,
    rr1: targetR,
    tp1: useOpposite ? setup.opposite : setup.action === "BUY" ? setup.entry + setup.risk * targetR : setup.entry - setup.risk * targetR,
    risk_percent: setup.entry ? setup.risk / setup.entry * 100 : null,
    status: "shadow",
    note: "One closed rejection and one closed-bar hold at a support/resistance zone; candidate only, not a trade ticket.",
  };
}

function supportResistanceShadow(bars) {
  const closed = Array.isArray(bars) ? bars.slice(0, -1) : [];
  if (closed.length < 60) return { candidate: null, stats: { sample: 0, closed: 0, wins: 0, win_rate: null, average_r: null, open: 0 } };
  // Replay a bounded recent sample. If one candle crosses both stop and target,
  // score the stop first to keep the shadow results conservative.
  const start = Math.max(55, closed.length - 180);
  const outcomes = [];
  let active = null;
  for (let i = start; i < closed.length; i += 1) {
    const bar = closed[i];
    let closedThisBar = false;
    if (active) {
      const long = active.action === "BUY";
      const stopped = long ? bar.low <= active.stop : bar.high >= active.stop;
      const targetHit = long ? bar.high >= active.tp1 : bar.low <= active.tp1;
      if (stopped) {
        outcomes.push(-1);
        active = null;
        closedThisBar = true;
      } else if (targetHit) {
        outcomes.push(active.rr1);
        active = null;
        closedThisBar = true;
      } else if (i - active.index >= 48) {
        const exit = bar.close;
        outcomes.push(long ? (exit - active.entry) / active.risk : (active.entry - exit) / active.risk);
        active = null;
        closedThisBar = true;
      }
    }
    if (!active && !closedThisBar) {
      const candidate = supportResistanceCandidate(closed.slice(0, i + 1));
      if (candidate) {
        active = { ...candidate, index: i, risk: Math.abs(candidate.entry - candidate.stop) };
      }
    }
  }
  const wins = outcomes.filter((value) => value > 0).length;
  const averageR = outcomes.length ? outcomes.reduce((sum, value) => sum + value, 0) / outcomes.length : null;
  return {
    candidate: supportResistanceCandidate(closed),
    stats: {
      sample: outcomes.length,
      closed: outcomes.length,
      wins,
      win_rate: outcomes.length ? wins / outcomes.length : null,
      average_r: averageR,
      open: active ? 1 : 0,
      method: "Recent M15 replay; same-candle stop/target counts as stop; one position at a time.",
    },
  };
}

const SMC_USD = new Set(["XAUUSD", "XAGUSD", "EURUSD", "GBPUSD", "US500", "USTEC"]);
let smcContext = { id: "", daily: null, dxy: null };

function structureBias(bars) {
  if (!Array.isArray(bars) || bars.length < 12) return null;
  const atr = averageRange(bars);
  if (!(atr > 0)) return null;
  const pools = swings(bars, atr);
  const highs = pools.filter((pool) => pool.side === "BSL");
  const lows = pools.filter((pool) => pool.side === "SSL");
  if (highs.length < 2 || lows.length < 2) return null;
  const higherHigh = highs[highs.length - 1].price > highs[highs.length - 2].price;
  const higherLow = lows[lows.length - 1].price > lows[lows.length - 2].price;
  const lowerHigh = highs[highs.length - 1].price < highs[highs.length - 2].price;
  const lowerLow = lows[lows.length - 1].price < lows[lows.length - 2].price;
  if (higherHigh && higherLow) return "bullish";
  if (lowerHigh && lowerLow) return "bearish";
  return "chop";
}

function weeklyFromDaily(daily) {
  return aggregateBars(daily, 7 * 24 * 60 * 60);
}

function fairValueGaps(bars) {
  const gaps = [];
  for (let index = 2; index < bars.length; index += 1) {
    const left = bars[index - 2];
    const right = bars[index];
    if (right.low > left.high) gaps.push({ side: "bull", low: left.high, high: right.low, index });
    if (right.high < left.low) gaps.push({ side: "bear", low: right.high, high: left.low, index });
  }
  return gaps;
}

function overlaps(aLow, aHigh, bLow, bHigh) {
  return aLow <= bHigh && bLow <= aHigh;
}

function dxyAllows(id, buy, dxyDaily) {
  if (!SMC_USD.has(id)) return { ok: true, note: "DXY not required" };
  if (!dxyDaily || dxyDaily.length < 30) return { ok: false, note: "DXY daily bars are not loaded" };
  const closed = dxyDaily.slice(0, -1);
  const bias = structureBias(closed);
  if (bias !== "bullish" && bias !== "bearish") return { ok: false, note: "DXY structure is choppy" };
  const weekly = weeklyFromDaily(closed);
  const weeklyBias = weekly.length >= 12 ? structureBias(weekly.slice(0, -1)) : null;
  // Gold, silver, euro, pound, and the US indices rise more easily when the dollar is not bid.
  if (buy && bias === "bullish") return { ok: false, note: "DXY daily structure is bullish" };
  if (!buy && bias === "bearish") return { ok: false, note: "DXY daily structure is bearish" };
  if (buy && weeklyBias === "bullish") return { ok: false, note: "DXY weekly structure is bullish" };
  if (!buy && weeklyBias === "bearish") return { ok: false, note: "DXY weekly structure is bearish" };
  const atr = averageRange(closed);
  const last = closed[closed.length - 1];
  const pools = swings(closed, atr);
  const weeklyPools = weekly.length >= 12 ? swings(weekly.slice(0, -1), averageRange(weekly) || atr) : [];
  const levels = [...pools, ...weeklyPools];
  const nearest = levels
    .slice()
    .sort((a, b) => Math.abs(a.price - last.close) - Math.abs(b.price - last.close))[0];
  if (buy && bias === "bearish") {
    // Dollar sitting on support can bounce. A pair buy needs the dollar to stay offered.
    const support = levels.some((pool) => pool.side === "SSL" && Math.abs(pool.price - last.close) <= atr * 0.45);
    if (support) return { ok: false, note: "DXY is sitting on support" };
  }
  if (!buy && bias === "bullish") {
    const resistance = levels.some((pool) => pool.side === "BSL" && Math.abs(pool.price - last.close) <= atr * 0.45);
    if (resistance) return { ok: false, note: "DXY is sitting on resistance" };
  }
  const nearNote = nearest ? `, nearest ${nearest.side === "SSL" ? "support" : "resistance"} ${nearest.price}` : "";
  return { ok: true, note: `DXY ${bias}${weeklyBias ? `, weekly ${weeklyBias}` : ""}${nearNote}` };
}

function gapStillOpen(series, gap) {
  for (let index = gap.index + 1; index < series.length; index += 1) {
    if (gap.side === "bull" && series[index].low <= gap.low) return false;
    if (gap.side === "bear" && series[index].high >= gap.high) return false;
  }
  return true;
}

function trendlineOverlaps(series, buy, ob, atr) {
  const pools = swings(series, atr).filter((pool) => (buy ? pool.side === "SSL" : pool.side === "BSL"));
  if (pools.length < 2) return false;
  for (let left = 0; left < pools.length; left += 1) {
    for (let right = left + 1; right < pools.length; right += 1) {
      const a = pools[left];
      const b = pools[right];
      if (b.index === a.index) continue;
      const slope = (b.price - a.price) / (b.index - a.index);
      let touches = 0;
      for (const pool of pools) {
        const expected = a.price + slope * (pool.index - a.index);
        if (Math.abs(pool.price - expected) <= atr * 0.2) touches += 1;
      }
      if (touches < 2) continue;
      const atOb = a.price + slope * (ob.index - a.index);
      if (atOb >= ob.low - atr * 0.15 && atOb <= ob.high + atr * 0.15) return true;
    }
  }
  return false;
}

function findBos(series, buy) {
  if (!Array.isArray(series) || series.length < 16) return null;
  const atr = averageRange(series);
  if (!(atr > 0)) return null;
  const pools = swings(series, atr);
  const gaps = fairValueGaps(series);
  let fallback = null;
  for (let index = series.length - 1; index >= 8; index -= 1) {
    const bar = series[index];
    const prior = pools.filter((pool) => pool.index < index - 1 && index - pool.index <= 24);
    const level = buy
      ? prior.filter((pool) => pool.side === "BSL").sort((a, b) => b.index - a.index)[0]
      : prior.filter((pool) => pool.side === "SSL").sort((a, b) => b.index - a.index)[0];
    if (!level) continue;
    const broke = buy ? bar.close > level.price : bar.close < level.price;
    if (!broke) continue;
    if (bar.high - bar.low < atr * 2) continue;
    const protectedSwing = buy
      ? prior.filter((pool) => pool.side === "SSL" && pool.index < index).sort((a, b) => b.index - a.index)[0]
      : prior.filter((pool) => pool.side === "BSL" && pool.index < index).sort((a, b) => b.index - a.index)[0];
    if (!protectedSwing) continue;
    let ob = null;
    for (let cursor = index - 1; cursor >= Math.max(1, index - 8); cursor -= 1) {
      const candle = series[cursor];
      const opposite = buy ? candle.close < candle.open : candle.close > candle.open;
      if (opposite) {
        ob = { index: cursor, low: candle.low, high: candle.high };
        break;
      }
    }
    if (!ob) continue;
    const impulseLow = buy ? protectedSwing.price : Math.min(bar.low, ob.low);
    const impulseHigh = buy ? Math.max(bar.high, ob.high) : protectedSwing.price;
    const mid = (impulseLow + impulseHigh) / 2;
    const obMid = (ob.low + ob.high) / 2;
    if (buy ? !(obMid < mid) : !(obMid > mid)) continue;
    let mitigated = false;
    for (let cursor = index + 1; cursor < series.length; cursor += 1) {
      if (buy ? series[cursor].close < ob.low : series[cursor].close > ob.high) mitigated = true;
    }
    if (mitigated) continue;
    const fvg = gaps.some((gap) => gap.index > ob.index && gapStillOpen(series, gap) && overlaps(gap.low, gap.high, ob.low, ob.high) && (buy ? gap.side === "bull" : gap.side === "bear"));
    const trendline = trendlineOverlaps(series, buy, ob, atr);
    const found = { atr, index, level: level.price, protected: protectedSwing.price, ob, impulseLow, impulseHigh, pools, fvg, trendline };
    if (fvg || trendline) return found;
    if (!fallback) fallback = found;
  }
  return fallback;
}

function rejectionReady(bars, buy, ob) {
  const hourly = aggregateBars(bars.slice(0, -1), 60 * 60);
  const four = aggregateBars(bars.slice(0, -1), 4 * 60 * 60);
  for (const series of [four, hourly]) {
    if (series.length < 4) continue;
    const last = series[series.length - 1];
    const prev = series[series.length - 2];
    const touched = last.low <= ob.high && last.high >= ob.low;
    const closedOut = buy ? last.close > ob.high : last.close < ob.low;
    const swept = buy
      ? last.low < prev.low && last.close >= ob.low && last.close <= ob.high
      : last.high > prev.high && last.close <= ob.high && last.close >= ob.low;
    if (touched && closedOut) return true;
    if (touched && swept) return true;
  }
  return false;
}

function smcPlan(bars) {
  const empty = base("NO_TRADE", null, "No SMC order-block pullback is ready.");
  if (!Array.isArray(bars) || bars.length < 40) return { ...empty, order_valid: false, manage_stage: "none" };
  const dailyRaw = Array.isArray(smcContext.daily) && smcContext.daily.length >= 30
    ? smcContext.daily
    : aggregateBars(bars.slice(0, -1), 24 * 60 * 60);
  const daily = dailyRaw.slice(0, -1);
  if (daily.length < 16) return { ...empty, plan: "Daily structure is still loading.", order_valid: false, manage_stage: "none" };
  const weekly = weeklyFromDaily(daily).slice(0, -1);
  const dailyBias = structureBias(daily);
  const weeklyBias = weekly.length >= 12 ? structureBias(weekly) : null;
  if (dailyBias !== "bullish" && dailyBias !== "bearish") {
    return { ...empty, plan: "Daily structure is choppy, so there is no SMC trade.", order_valid: false, manage_stage: "none" };
  }
  if (weeklyBias && weeklyBias !== dailyBias) {
    return { ...empty, plan: "Weekly and daily structure disagree, so there is no SMC trade.", order_valid: false, manage_stage: "none" };
  }
  if (!weeklyBias) {
    return { ...empty, plan: "Weekly structure is not clear yet, so there is no SMC trade.", order_valid: false, manage_stage: "none" };
  }
  const buy = dailyBias === "bullish";
  const dxy = dxyAllows(smcContext.id, buy, smcContext.dxy);
  if (!dxy.ok) return { ...empty, plan: `${dxy.note}. No SMC trade.`, order_valid: false, manage_stage: "none" };
  const closed = bars.slice(0, -1);
  const four = aggregateBars(closed, 4 * 60 * 60).slice(0, -1);
  const fourBos = findBos(four, buy);
  const bos = fourBos || findBos(daily, buy);
  if (!bos) return { ...empty, plan: "No 4-hour or daily break of structure with a 2 ATR displacement.", order_valid: false, manage_stage: "none" };
  const last = closed[closed.length - 1];
  const live = Number(last.close);
  const frame = fourBos ? four : daily;
  const timeframe = fourBos ? "4H" : "Daily";
  const lastFrame = frame[frame.length - 1];
  if (buy ? lastFrame.close < bos.protected : lastFrame.close > bos.protected) {
    return { ...empty, plan: "A close beyond the protected swing cancels this SMC idea and flips the bias.", order_valid: false, manage_stage: "none" };
  }
  if (buy ? lastFrame.close < bos.ob.low : lastFrame.close > bos.ob.high) {
    return { ...empty, plan: "A close through the order block cancels this SMC idea.", order_valid: false, manage_stage: "none" };
  }
  const entry = buy ? bos.ob.high : bos.ob.low;
  const buffer = bos.atr * 0.4;
  const stop = buy ? Math.min(bos.protected, bos.ob.low) - buffer : Math.max(bos.protected, bos.ob.high) + buffer;
  const risk = Math.abs(entry - stop);
  if (!(risk > 0) || risk > bos.atr * 2) {
    return { ...empty, plan: "The structure stop is wider than 2 ATR, so this SMC setup is skipped.", order_valid: false, manage_stage: "none" };
  }
  const tp1 = buy ? entry + risk * 2 : entry - risk * 2;
  const tp2 = buy ? entry + risk * 3 : entry - risk * 3;
  const pools = [...bos.pools.map((pool) => pool.price), ...swings(daily, averageRange(daily)).map((pool) => pool.price)];
  const tp3 = pools
    .filter((price) => buy ? price > tp2 : price < tp2)
    .sort((a, b) => buy ? a - b : b - a)[0] || null;
  const moved = buy ? live - entry : entry - live;
  if (moved > risk * 1.5 || (buy ? live >= tp1 : live <= tp1)) {
    return { ...empty, plan: "Price has already moved more than 1.5R from the order block, or TP1 is already done. This SMC setup is too late.", order_valid: false, manage_stage: "none" };
  }
  const confirmed = rejectionReady(bars, buy, bos.ob);
  const inZone = live <= bos.ob.high && live >= bos.ob.low;
  const surgingIn = inZone && !confirmed;
  if (surgingIn) {
    return { ...empty, plan: "Price is still inside the order block. Wait for a rejection close. No blind entry.", order_valid: false, manage_stage: "none" };
  }
  const pending = !confirmed;
  if (pending && (buy ? !(entry < live) : !(entry > live))) {
    return { ...empty, plan: "Price has not pulled back to the order block, and there is no rejection close yet.", order_valid: false, manage_stage: "none" };
  }
  const side = buy ? "BUY" : "SELL";
  const orderType = confirmed ? "Market on confirmation" : "Pending Limit";
  const zone = `${bos.ob.low} – ${bos.ob.high}`;
  const confluences = ["order block", bos.fvg ? "fair value gap" : null, bos.trendline ? "trendline" : null, dxy.note].filter(Boolean).join(", ");
  const shownEntry = confirmed ? live : entry;
  const text = `${side} ${smcContext.id || ""} ${timeframe} ${orderType}. SMC Multi-Timeframe BOS Pullback & Order Block. HTF bias ${dailyBias}, weekly ${weeklyBias}. BOS ${bos.level}. Protected swing ${bos.protected}. Entry zone ${zone}. Entry ${shownEntry}. SL ${stop}. TP1 ${tp1} (2R, close 30–40%; after a close beyond TP1 the stop locks about half the first target). TP2 ${tp2} (3R, close 30–40% and trail behind 4-hour swings). TP3 ${tp3 == null ? "the last real target" : tp3}. Confluence: ${confluences}. Cancel if a 4-hour candle closes beyond the order block or the protected swing, or if price moves more than 1.5R or reaches TP1 before entry. You place the order. Nothing is sent.`;
  return {
    ...empty,
    action: side,
    entry: shownEntry,
    stop,
    tp1,
    tp2,
    tp3,
    rr1: 2,
    risk_percent: (risk / shownEntry) * 100,
    data_timestamp: last.time,
    rejection_reasons: [],
    explanation: [text, "Orders are not sent."],
    levels: { entry: shownEntry, stop, tp1, tp2, tp3, status: "ready", evidence: "calculated" },
    plan: text,
    setup_time: last.time,
    order_valid: true,
    limit_entry: pending,
    smc_entry: true,
    logical_levels: true,
    order_type: orderType,
    timeframe,
    entry_zone: zone,
    htf_bias: dailyBias,
    bos_level: bos.level,
    protected_swing: bos.protected,
    confluences,
    invalidation: "Cancel if a 4-hour candle closes beyond the order block or the protected swing.",
    manage_stage: "none",
    ...times(last.time),
  };
}

const FLOW_MARKETS = {
  XAUUSD: { dex: "xyz", coin: "xyz:GOLD" },
  XAGUSD: { dex: "xyz", coin: "xyz:SILVER" },
  USDJPY: { dex: "xyz", coin: "xyz:JPY" },
  EURUSD: { dex: "xyz", coin: "xyz:EUR" },
  GBPUSD: { dex: "xyz", coin: "xyz:GBP" },
  USOIL: { dex: "xyz", coin: "xyz:CL" },
  XNGUSD: { dex: "xyz", coin: "xyz:NATGAS" },
  US500: { dex: "xyz", coin: "xyz:SP500" },
  DXY: { dex: "xyz", coin: "xyz:DXY" },
  BTCUSD: { dex: "", coin: "BTC" },
  ETHUSD: { dex: "", coin: "ETH" },
  AMD: { dex: "xyz", coin: "xyz:AMD" },
  INTC: { dex: "xyz", coin: "xyz:INTC" },
  NVDA: { dex: "xyz", coin: "xyz:NVDA" },
  TSM: { dex: "xyz", coin: "xyz:TSM" },
  TSLA: { dex: "xyz", coin: "xyz:TSLA" },
};
const flowStore = new Map();
let flowSymbol = "";

async function warmFlow(ids) {
  const mapped = (ids || []).filter((id) => FLOW_MARKETS[id]);
  if (!mapped.length) return;
  await Promise.all(mapped.map((id) => loadFlow(id)));
}

async function warmDaily(ids) {
  // GitHub Pages has a small relay budget. Spend it on 15-minute quotes first.
  if (isStaticDeploymentRuntime()) return;
  const list = (ids || []).filter(Boolean);
  if (!list.length) return;
  await Promise.all(list.map((id) => loadDaily(id)));
}

async function loadFlow(id) {
  const market = FLOW_MARKETS[id];
  flowSymbol = id;
  if (!market) return null;
  const prev = flowStore.get(id);
  if (prev && Date.now() - prev.fetchedAt < 20000) return prev;
  try {
    const body = { type: "recentTrades", coin: market.coin };
    if (market.dex) body.dex = market.dex;
    const response = await fetch("https://api.hyperliquid.xyz/info", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) return prev || null;
    const rows = await response.json();
    const fills = prev ? prev.fills.slice() : [];
    const seen = new Set(fills.map((fill) => fill.id));
    if (Array.isArray(rows)) {
      for (const row of rows) {
        const price = Number(row.px);
        const size = Number(row.sz);
        const usd = price * size;
        const at = Number(row.time);
        if (!(usd > 0) || !(at > 0)) continue;
        const fid = String(row.tid || row.hash || `${price}-${size}-${at}`);
        if (seen.has(fid)) continue;
        const side = String(row.side || "").toUpperCase();
        const buy = side === "B" || side === "BUY" || side === "BID";
        const sell = side === "A" || side === "SELL" || side === "ASK";
        if (!buy && !sell) continue;
        fills.push({ id: fid, at, usd, buy });
        seen.add(fid);
      }
    }
    const cutoff = Date.now() - 2 * 60 * 60 * 1000;
    const kept = fills.filter((fill) => fill.at >= cutoff).sort((a, b) => a.at - b.at);
    const next = { fills: kept, fetchedAt: Date.now(), startedAt: prev ? prev.startedAt : Date.now() };
    flowStore.set(id, next);
    return next;
  } catch (_) {
    return prev || null;
  }
}

function flowPlan(bars) {
  const empty = base("NO_TRADE", null, "No large-fill imbalance is ready.");
  if (!FLOW_MARKETS[flowSymbol]) {
    return { ...empty, plan: "This pair has no large-order market, so there is no large-order trade.", order_valid: false, manage_stage: "none" };
  }
  const book = flowStore.get(flowSymbol);
  if (!book || !book.fills.length) {
    return { ...empty, plan: "Large fills are still loading.", order_valid: false, manage_stage: "none" };
  }
  const span = book.fills[book.fills.length - 1].at - book.fills[0].at;
  if (Date.now() - book.startedAt < 60 * 60 * 1000 || span < 45 * 60 * 1000) {
    return { ...empty, plan: "The large-order window is still filling. A signal needs about an hour of fresh fills.", order_valid: false, manage_stage: "none" };
  }
  const large = book.fills.filter((fill) => fill.usd >= 50000);
  if (large.length < 4) {
    return { ...empty, plan: "Fewer than 4 large fills in the last two hours.", order_valid: false, manage_stage: "none" };
  }
  let buyUsd = 0;
  let sellUsd = 0;
  for (const fill of large) {
    if (fill.buy) buyUsd += fill.usd;
    else sellUsd += fill.usd;
  }
  const buy = buyUsd >= sellUsd * 1.4;
  const sell = sellUsd >= buyUsd * 1.4;
  if (!buy && !sell) {
    return { ...empty, plan: "Large buys and sells are too close. No large-order trade.", order_valid: false, manage_stage: "none" };
  }
  if (!Array.isArray(bars) || bars.length < 40) return { ...empty, order_valid: false, manage_stage: "none" };
  const closed = bars.slice(0, -1);
  const last = closed[closed.length - 1];
  const atr = averageRange(closed);
  const pools = swings(closed, atr);
  const entry = Number(last.close);
  const swing = buy
    ? pools.filter((pool) => pool.side === "SSL").sort((a, b) => b.index - a.index)[0]
    : pools.filter((pool) => pool.side === "BSL").sort((a, b) => b.index - a.index)[0];
  if (!swing || !(atr > 0) || !(entry > 0)) {
    return { ...empty, plan: "No fresh swing for the large-order stop.", order_valid: false, manage_stage: "none" };
  }
  const stop = buy ? swing.price - atr * 0.2 : swing.price + atr * 0.2;
  const risk = Math.abs(entry - stop);
  if (!(risk > atr * 0.35) || risk > atr * 2) {
    return { ...empty, plan: "The large-order stop is outside 0.35–2 ATR, so this setup is skipped.", order_valid: false, manage_stage: "none" };
  }
  const side = buy ? "BUY" : "SELL";
  const tp1 = buy ? entry + risk * 2 : entry - risk * 2;
  const tp2 = buy ? entry + risk * 3 : entry - risk * 3;
  const tp3 = buy ? entry + risk * 5 : entry - risk * 5;
  const text = `${side} ${flowSymbol}. Large orders. Last two hours: buys ${Math.round(buyUsd)}, sells ${Math.round(sellUsd)}. Entry ${entry}. SL ${stop}. TP1 ${tp1}. TP2 ${tp2}. TP3 ${tp3}. The 1-hour and 4-hour trend must agree. You place the order. Nothing is sent.`;
  return {
    ...empty,
    action: side,
    entry,
    stop,
    tp1,
    tp2,
    tp3,
    rr1: 2,
    risk_percent: (risk / entry) * 100,
    data_timestamp: last.time,
    rejection_reasons: [],
    explanation: [text, "Orders are not sent."],
    levels: { entry, stop, tp1, tp2, tp3, status: "ready", evidence: "calculated" },
    plan: text,
    setup_time: last.time,
    order_valid: true,
    logical_levels: true,
    manage_stage: "none",
    ...times(last.time),
  };
}

function planFor(bars, style) {
  if (style === "price") return pricePlan(bars);
  if (style === "swing") return swingPlan(bars);
  if (style === "breakout") return breakoutPlan(bars);
  if (style === "trendline") return trendlinePlan(bars);
  if (style === "position") return positionPlan(bars);
  if (style === "stoplevel") return stopLevelPlan(bars);
  if (style === "smc") return smcPlan(bars);
  if (style === "flow") {
    return { ...base("NO_TRADE", null, "Large orders is off. Home does not keep a 1–2 hour fill window open."), order_valid: false, manage_stage: "none" };
  }
  return plan(bars);
}

function minimumBuffer(price, atr) {
  return Math.max(atr * 0.2, Math.abs(price) * 0.0007, tick(price) * 2);
}

// After a sweep and a reclaim, the fresh stops sit beyond the sweep, not on it.
// Near entry, 1-hour and 4-hour only: 0.35 of that timeframe's range past the extreme.
// A 15-minute extreme is not used. Its stop sits inside the next candle.
// Far entry, 1-hour and 4-hour only, and only when price is already close: one full sweep leg past the extreme.
// A swept low at 3432 with a 100-point leg into it is a buy at 3332.
// Stop is half that timeframe's range beyond the entry, or the minimum buffer when that is larger. TP1 is the swept level.
// TP2 and TP3 are the next real pools beyond that. No invented prices.
function beyondSweepTickets(series, label, allowFar, liveClose, tradedHigh, tradedLow) {
  if (!Array.isArray(series) || series.length < 24) return [];
  const atr = averageRange(series);
  if (!(atr > 0)) return [];
  const pools = swings(series, atr);
  const tickets = [];
  const from = Math.max(8, series.length - 12);
  for (let index = from; index < series.length - 1; index += 1) {
    const bar = series[index];
    for (const pool of pools) {
      if (!pool || pool.index >= index || index - pool.index > 40) continue;
      const down = pool.side === "SSL" && bar.low < pool.price;
      const up = pool.side === "BSL" && bar.high > pool.price;
      if (!down && !up) continue;
      let extreme = down ? bar.low : bar.high;
      let reclaim = -1;
      for (let cursor = index; cursor < series.length; cursor += 1) {
        extreme = down ? Math.min(extreme, series[cursor].low) : Math.max(extreme, series[cursor].high);
        const back = down ? series[cursor].close > pool.price : series[cursor].close < pool.price;
        if (cursor > index && back) {
          reclaim = cursor;
          break;
        }
      }
      if (reclaim < 0) continue;
      const prior = series.slice(Math.max(0, index - 20), index);
      if (prior.length < 3) continue;
      const origin = down ? Math.max(...prior.map((item) => item.high)) : Math.min(...prior.map((item) => item.low));
      const leg = Math.abs(origin - extreme);
      if (!(leg > atr * 0.8)) continue;
      const offsets = [{ kind: "near", offset: atr * 0.35 }];
      if (allowFar && leg > atr * 0.85 && leg <= Math.abs(liveClose) * 0.03) offsets.push({ kind: "far", offset: leg });
      for (const item of offsets) {
        const entry = down ? extreme - item.offset : extreme + item.offset;
        const buffer = Math.max(minimumBuffer(entry, atr), atr * 0.5);
        if (item.kind === "far" && Math.abs(entry - liveClose) > Math.max(atr * 1.5, Math.abs(liveClose) * 0.005)) continue;
        const stop = down ? entry - buffer : entry + buffer;
        const risk = Math.abs(entry - stop);
        if (!(risk > 0)) continue;
        if (down ? !(entry < liveClose) : !(entry > liveClose)) continue;
        if (down ? tradedLow <= stop : tradedHigh >= stop) continue;
        if (down ? !(pool.price > entry + risk * 2) : !(pool.price < entry - risk * 2)) continue;
        const further = pools
          .map((itemPool) => itemPool.price)
          .filter((price) => (down ? price > pool.price + risk : price < pool.price - risk))
          .sort((a, b) => (down ? a - b : b - a));
        tickets.push({
          sell: !down,
          entry,
          stop,
          risk,
          tp1: pool.price,
          tp2: further[0] || null,
          tp3: further[1] || null,
          kind: item.kind,
          label,
          reclaim,
        });
      }
    }
  }
  return tickets;
}

function sessionSweepTickets(closed, liveClose, tradedHigh, tradedLow) {
  const atr = averageRange(closed);
  const last = closed[closed.length - 1];
  const lastSec = barSeconds(last);
  if (lastSec == null || !(atr > 0)) return [];
  const dayStart = lastSec - (lastSec % 86400);
  const asia = closed.filter((bar) => {
    const stamp = barSeconds(bar);
    return stamp != null && stamp >= dayStart && stamp < dayStart + 7 * 3600;
  });
  const later = closed.filter((bar) => {
    const stamp = barSeconds(bar);
    return stamp != null && stamp >= dayStart + 7 * 3600 && stamp <= dayStart + 16 * 3600;
  });
  if (asia.length < 4 || later.length < 2) return [];
  const asiaHigh = Math.max(...asia.map((bar) => bar.high));
  const asiaLow = Math.min(...asia.map((bar) => bar.low));
  const range = asiaHigh - asiaLow;
  if (!(range > atr * 0.5) || range > Math.abs(liveClose) * 0.03) return [];
  const specs = [
    { down: true, level: asiaLow, pierce: (bar) => bar.low < asiaLow, back: (bar) => bar.close > asiaLow },
    { down: false, level: asiaHigh, pierce: (bar) => bar.high > asiaHigh, back: (bar) => bar.close < asiaHigh },
  ];
  const tickets = [];
  for (const spec of specs) {
    const sweepAt = later.findIndex(spec.pierce);
    if (sweepAt < 0) continue;
    const reclaimAt = later.findIndex((bar, index) => index > sweepAt && spec.back(bar));
    if (reclaimAt < 0) continue;
    const sweptBars = later.slice(sweepAt, reclaimAt + 1);
    const extreme = spec.down ? Math.min(...sweptBars.map((bar) => bar.low)) : Math.max(...sweptBars.map((bar) => bar.high));
    const entry = spec.down ? extreme - range : extreme + range;
    const buffer = Math.max(minimumBuffer(entry, atr), atr * 0.5);
    const stop = spec.down ? entry - buffer : entry + buffer;
    const risk = Math.abs(entry - stop);
    if (!(risk > 0)) continue;
    if (spec.down ? !(entry < liveClose) : !(entry > liveClose)) continue;
    if (spec.down ? tradedLow <= stop : tradedHigh >= stop) continue;
    if (spec.down ? !(spec.level > entry + risk * 2) : !(spec.level < entry - risk * 2)) continue;
    tickets.push({
      sell: !spec.down,
      entry,
      stop,
      risk,
      tp1: spec.level,
      tp2: spec.down ? asiaHigh : asiaLow,
      tp3: null,
      kind: "session",
      label: "Asia range",
      reclaim: reclaimAt,
    });
  }
  return tickets;
}

// 4-hour only. Enter on the reclaimed level, not past the extreme.
// A fill beyond the extreme was the move continuing, and the stop was next.
// The stop sits beyond the sweep that already failed. Target is the next real
// 4-hour level at least 2R away.
function fourHourStopTicket(bars, liveClose, tradedHigh, tradedLow) {
  const closed = bars.slice(0, -1).filter((bar) => barSeconds(bar) != null);
  const series = aggregateBars(closed, 4 * 60 * 60);
  if (series.length < 20) return null;
  const atr = averageRange(series);
  if (!(atr > 0) || !Number.isFinite(liveClose)) return null;
  const pools = swings(series, atr);
  const tickets = [];
  const from = Math.max(6, series.length - 10);
  for (let index = from; index < series.length - 1; index += 1) {
    const bar = series[index];
    const latestLow = pools.filter((pool) => pool.side === "SSL" && pool.index <= index - 3).sort((a, b) => b.index - a.index)[0];
    const latestHigh = pools.filter((pool) => pool.side === "BSL" && pool.index <= index - 3).sort((a, b) => b.index - a.index)[0];
    for (const pool of [latestLow, latestHigh]) {
      if (!pool || pool.index > index - 3 || index - pool.index > 18) continue;
      if ((pool.touches || 1) < 2) continue;
      const down = pool.side === "SSL" && bar.low < pool.price - atr * 0.2;
      const up = pool.side === "BSL" && bar.high > pool.price + atr * 0.2;
      if (!down && !up) continue;
      let extreme = down ? bar.low : bar.high;
      let reclaim = -1;
      for (let cursor = index + 1; cursor < series.length; cursor += 1) {
        extreme = down ? Math.min(extreme, series[cursor].low) : Math.max(extreme, series[cursor].high);
        const closedBack = down
          ? series[cursor].close > pool.price + atr * 0.15
          : series[cursor].close < pool.price - atr * 0.15;
        if (closedBack) {
          reclaim = cursor;
          break;
        }
      }
      if (reclaim < 0 || series.length - 1 - reclaim > 6) continue;
      const prior = series.slice(Math.max(0, index - 6), index);
      if (prior.length < 3) continue;
      const origin = down ? Math.max(...prior.map((item) => item.high)) : Math.min(...prior.map((item) => item.low));
      if (Math.abs(origin - extreme) < atr) continue;
      const entry = pool.price;
      const pierce = Math.abs(extreme - pool.price);
      if (pierce < atr * 0.35 || pierce > atr * 2.2) continue;
      const stop = down ? extreme - atr * 0.25 : extreme + atr * 0.25;
      const risk = Math.abs(entry - stop);
      if (!(risk > 0) || risk > atr * 2.4) continue;
      if (down ? !(stop < entry && entry < liveClose) : !(stop > entry && entry > liveClose)) continue;
      if (Math.abs(liveClose - entry) > atr * 1.5) continue;
      if (down ? tradedLow <= stop : tradedHigh >= stop) continue;
      const candidates = [origin, ...pools.map((item) => item.price)]
        .filter((price) => Number.isFinite(price) && price !== pool.price && (down ? price > entry + risk * 2 : price < entry - risk * 2));
      const unique = [...new Set(candidates.map((price) => price.toFixed(8)))].map(Number);
      unique.sort((a, b) => (down ? a - b : b - a));
      if (!unique.length) continue;
      tickets.push({
        sell: !down,
        entry,
        stop,
        risk,
        tp1: unique[0],
        tp2: unique[1] || null,
        tp3: unique[2] || null,
        kind: "4h",
        label: "4-hour",
        reclaim,
      });
    }
  }
  return tickets.sort((a, b) => b.reclaim - a.reclaim || Math.abs(a.entry - liveClose) - Math.abs(b.entry - liveClose))[0] || null;
}

function chooseBeyondSweep(bars, liveClose, tradedHigh, tradedLow) {
  return fourHourStopTicket(bars, liveClose, tradedHigh, tradedLow);
}

function beyondSweepPlan(empty, last, ticket, pools) {
  const side = ticket.sell ? "SELL" : "BUY";
  const riskPct = (ticket.risk / ticket.entry) * 100;
  const placement = ticket.kind === "4h"
    ? "just beyond the 4-hour sweep extreme"
    : ticket.kind === "far"
      ? "one full sweep leg past the extreme"
      : ticket.kind === "session"
        ? "one Asia-range past the session sweep"
        : "0.35 of that timeframe's range past the extreme";
  const text = ticket.kind === "4h"
    ? `${side} limit on the reclaimed 4-hour level. The stop is beyond the sweep extreme, ${riskPct.toFixed(2)}% away. The first target is the nearest real 4-hour level that pays at least twice the risk. You place the order. Nothing is sent.`
    : `${side} limit beyond the reclaimed ${ticket.label} sweep. Entry is ${placement}. The stop is half that timeframe's range beyond the entry, ${riskPct.toFixed(2)}% away. The first target is the swept level, then the next liquidity beyond it. You place the order. Nothing is sent.`;
  return {
    ...empty,
    action: side,
    entry: ticket.entry,
    stop: ticket.stop,
    tp1: ticket.tp1,
    tp2: ticket.tp2,
    tp3: ticket.tp3,
    rr1: Math.abs(ticket.tp1 - ticket.entry) / ticket.risk,
    risk_percent: riskPct,
    data_timestamp: last.time,
    rejection_reasons: [],
    explanation: [text, "Orders are not sent."],
    levels: {
      entry: ticket.entry,
      stop: ticket.stop,
      tp1: ticket.tp1,
      tp2: ticket.tp2,
      tp3: ticket.tp3,
      status: "ready",
      evidence: "calculated",
    },
    liquidity: (pools || []).slice(-8).map((pool) => ({ price: pool.price, side: pool.side, untouched: true, invalidated: false })),
    plan: text,
    setup_time: last.time,
    order_valid: true,
    limit_entry: true,
    entry_model: `${ticket.kind}:${ticket.label}`,
    reversal_entry: true,
    logical_levels: true,
    manage_stage: "none",
    ...times(last.time),
  };
}

// 4-hour stop entry only. No ticket when that chart has no reclaimed sweep.
let stopDailyBars = null;

function barTimeMs(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value < 1e12 ? value * 1000 : value;
  const parsed = Date.parse(value || "");
  return Number.isFinite(parsed) ? parsed : NaN;
}

function monthlyBias(dailyBars, atTime) {
  const at = barTimeMs(atTime);
  if (!Array.isArray(dailyBars) || !(at > 0)) return null;
  const months = new Map();
  for (const bar of dailyBars) {
    const stamp = barTimeMs(bar && bar.time);
    if (!(stamp > 0) || stamp >= at) continue;
    const date = new Date(stamp);
    const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
    const prev = months.get(key);
    if (!prev) months.set(key, { open: bar.open, close: bar.close, end: stamp });
    else months.set(key, { open: prev.open, close: bar.close, end: stamp });
  }
  const closed = [...months.values()].sort((a, b) => a.end - b.end);
  const signalMonth = new Date(at);
  const signalKey = `${signalMonth.getUTCFullYear()}-${signalMonth.getUTCMonth()}`;
  const usable = closed.filter((month) => {
    const date = new Date(month.end);
    return `${date.getUTCFullYear()}-${date.getUTCMonth()}` !== signalKey;
  });
  if (usable.length < 2) return null;
  const last = usable[usable.length - 1];
  const prior = usable[usable.length - 2];
  return { buy: last.close > prior.close, sell: last.close < prior.close };
}

function dailyPositionBias(dailyBars, atTime) {
  const at = barTimeMs(atTime);
  if (!Array.isArray(dailyBars) || !(at > 0)) return null;
  const closed = dailyBars.filter((bar) => bar && barTimeMs(bar.time) < at);
  if (closed.length < 210) return null;
  const closes = closed.map((bar) => bar.close);
  const ema20 = emaSeries(closes, 20);
  const ema50 = emaSeries(closes, 50);
  const ema200 = emaSeries(closes, 200);
  const index = closed.length - 1;
  const e20 = ema20[index];
  const e50 = ema50[index];
  const e50Prev = ema50[Math.max(0, index - 5)];
  const e200 = ema200[index];
  const close = closed[index].close;
  if (e20 == null || e50 == null || e50Prev == null || e200 == null) return null;
  return {
    buy: e50 > e200 && e50 > e50Prev && close > e200 && e20 > e50,
    sell: e50 < e200 && e50 < e50Prev && close < e200 && e20 < e50,
  };
}

function stopLevelPlan(bars) {
  const empty = base("NO_TRADE", null, "No nearby liquidity level to use as an entry.");
  if (!Array.isArray(bars) || bars.length < 20) return { ...empty, order_valid: false, manage_stage: "none" };
  const closed = bars.slice(0, -1);
  const last = closed[closed.length - 1];
  const forming = bars[bars.length - 1];
  if (!last || !Number.isFinite(last.close)) return { ...empty, order_valid: false, manage_stage: "none" };
  const tradedHigh = Math.max(last.high, Number(forming && forming.high) || last.high);
  const tradedLow = Math.min(last.low, Number(forming && forming.low) || last.low);
  const beyond = chooseBeyondSweep(bars, last.close, tradedHigh, tradedLow);
  if (beyond) {
    const bias = dailyPositionBias(stopDailyBars, last.time);
    const month = monthlyBias(stopDailyBars, last.time);
    if (!bias || !month) {
      return { ...empty, plan: "Daily and monthly structure is still loading.", order_valid: false, manage_stage: "none" };
    }
    if (beyond.sell ? !bias.sell : !bias.buy) {
      return { ...empty, plan: "The daily position trend does not agree with this stop entry.", order_valid: false, manage_stage: "none" };
    }
    if (beyond.sell ? !month.sell : !month.buy) {
      return { ...empty, plan: "The last closed monthly candle does not agree with this stop entry.", order_valid: false, manage_stage: "none" };
    }
    return beyondSweepPlan(empty, last, beyond, swings(aggregateBars(closed, 4 * 60 * 60), averageRange(aggregateBars(closed, 4 * 60 * 60))));
  }
  return { ...empty, order_valid: false, manage_stage: "none" };
}

function bodyStrength(bar) {
  const range = Math.max(bar.high - bar.low, tick(bar.close));
  return Math.abs(bar.close - bar.open) / range;
}

function closeLocation(bar) {
  const range = Math.max(bar.high - bar.low, tick(bar.close));
  return (bar.close - bar.low) / range;
}

// A later closed bar must still hold the level. The signal candle itself is
// ready at its own close, so the entry is not delayed until price has run to TP1.
function confirmBar(closed, signalIndex, holds) {
  if (signalIndex < 0 || signalIndex >= closed.length) return null;
  if (signalIndex === closed.length - 1) {
    const bar = closed[signalIndex];
    return { index: signalIndex, time: bar.time, close: bar.close };
  }
  return nextBarHold(closed, signalIndex, holds);
}

function nextBarHold(closed, signalIndex, holds) {
  if (signalIndex >= closed.length - 1) return null;
  const next = closed[signalIndex + 1];
  if (!holds(next)) return null;
  return { index: signalIndex + 1, time: next.time, close: next.close };
}

function emaAt(closes, period, index) {
  const start = Math.max(0, index - Math.max(period * 3, 60) + 1);
  const window = closes.slice(start, index + 1);
  if (window.length < period) return null;
  let seed = 0;
  for (let i = 0; i < period; i += 1) seed += window[i];
  let prev = seed / period;
  const weight = 2 / (period + 1);
  for (let i = period; i < window.length; i += 1) prev = window[i] * weight + prev * (1 - weight);
  return prev;
}

function trendPivotSource(bar, kind) {
  if (kind === "high") return bar.high;
  return bar.low;
}

function confirmedPivots(closed, kind, left, right) {
  const pivots = [];
  const lastConfirmable = closed.length - 1 - right;
  for (let index = left; index <= lastConfirmable; index += 1) {
    const price = trendPivotSource(closed[index], kind);
    let pivot = true;
    for (let cursor = index - left; cursor <= index + right; cursor += 1) {
      if (cursor === index) continue;
      const other = trendPivotSource(closed[cursor], kind);
      if (kind === "high" ? other >= price : other <= price) {
        pivot = false;
        break;
      }
    }
    if (pivot) pivots.push({ index, price });
  }
  return pivots;
}

function linePriceAt(startIndex, startPrice, slope, index) {
  return startPrice + slope * (index - startIndex);
}

function trendlineHigherBias(bars) {
  if (!Array.isArray(bars) || bars.length < 40) return null;
  const closed = bars.slice(0, -1);
  const tf = trendlineTf;
  if (tf === "M5" || tf === "M15" || tf === "M30") {
    const hourly = aggregateBars(closed, 60 * 60);
    const fourHour = aggregateBars(closed, 4 * 60 * 60);
    if (hourly.length < 24 || fourHour.length < 12) return null;
    const hourAverage = emaLast(hourly.map((bar) => bar.close), 20);
    const fourHourAverage = emaLast(fourHour.map((bar) => bar.close), 20);
    if (hourAverage == null || fourHourAverage == null) return null;
    const hourClose = hourly[hourly.length - 1].close;
    const fourHourClose = fourHour[fourHour.length - 1].close;
    return {
      buy: hourClose > hourAverage && fourHourClose > fourHourAverage,
      sell: hourClose < hourAverage && fourHourClose < fourHourAverage,
      detail: "The 1-hour and 4-hour trend do not agree with this trendline break, so it is not listed as ready.",
    };
  }
  if (tf === "H1") {
    const fourHour = aggregateBars(closed, 4 * 60 * 60);
    if (closed.length < 24 || fourHour.length < 12) return null;
    const hourAverage = emaLast(closed.map((bar) => bar.close), 20);
    const fourHourAverage = emaLast(fourHour.map((bar) => bar.close), 20);
    if (hourAverage == null || fourHourAverage == null) return null;
    return {
      buy: closed[closed.length - 1].close > hourAverage && fourHour[fourHour.length - 1].close > fourHourAverage,
      sell: closed[closed.length - 1].close < hourAverage && fourHour[fourHour.length - 1].close < fourHourAverage,
      detail: "The 1-hour and 4-hour trend do not agree with this trendline break, so it is not listed as ready.",
    };
  }
  if (tf === "H4") {
    const daily = aggregateBars(closed, 24 * 60 * 60);
    if (closed.length < 24 || daily.length < 12) return null;
    const fourAverage = emaLast(closed.map((bar) => bar.close), 20);
    const dayAverage = emaLast(daily.map((bar) => bar.close), 20);
    if (fourAverage == null || dayAverage == null) return null;
    return {
      buy: closed[closed.length - 1].close > fourAverage && daily[daily.length - 1].close > dayAverage,
      sell: closed[closed.length - 1].close < fourAverage && daily[daily.length - 1].close < dayAverage,
      detail: "The 4-hour and daily trend do not agree with this trendline break, so it is not listed as ready.",
    };
  }
  const weekly = aggregateBars(closed, 7 * 24 * 60 * 60);
  if (closed.length < 24 || weekly.length < 8) return null;
  const dayAverage = emaLast(closed.map((bar) => bar.close), 20);
  const weekAverage = emaLast(weekly.map((bar) => bar.close), 10);
  if (dayAverage == null || weekAverage == null) return null;
  return {
    buy: closed[closed.length - 1].close > dayAverage && weekly[weekly.length - 1].close > weekAverage,
    sell: closed[closed.length - 1].close < dayAverage && weekly[weekly.length - 1].close < weekAverage,
    detail: "The daily and weekly trend do not agree with this trendline break, so it is not listed as ready.",
  };
}

function trendlinePlan(bars) {
  const empty = base("NO_TRADE", null, "No clean trendline break.");
  if (bars.length < 48) return { ...empty, order_valid: false, manage_stage: "none" };
  const closed = bars.slice(0, -1);
  const last = closed[closed.length - 1];
  const atr = averageRange(closed);
  const left = 10;
  const right = 5;
  const highs = confirmedPivots(closed, "high", left, right);
  const lows = confirmedPivots(closed, "low", left, right);
  let setup = null;
  let watch = null;
  // ChartPrime fires on the break close. Focus keeps only a clean first close
  // through a respected line, then the next closed candle must still hold.
  for (let index = Math.max(36, closed.length - 6); index < closed.length; index += 1) {
    const bar = closed[index];
    const prev = closed[index - 1];
    if (!prev || !(atr > 0)) continue;
    const knownHighs = highs.filter((pivot) => pivot.index + right <= index - 1);
    const knownLows = lows.filter((pivot) => pivot.index + right <= index - 1);
    if (knownHighs.length >= 2) {
      const a = knownHighs[knownHighs.length - 2];
      const b = knownHighs[knownHighs.length - 1];
      const span = b.index - a.index;
      const slope = span > 0 ? (b.price - a.price) / span : 0;
      const drop = Math.abs(slope * span);
      if (span >= 8 && slope < 0 && drop >= atr * 0.45) {
        const line = linePriceAt(a.index, a.price, slope, index);
        const prevLine = linePriceAt(a.index, a.price, slope, index - 1);
        const broke = prev.close <= prevLine && bar.close > line + atr * 0.08;
        const bodyOk = bar.close > bar.open && bodyStrength(bar) >= 0.55 && closeLocation(bar) >= 0.62;
        let respected = true;
        for (let back = 1; back <= 4; back += 1) {
          const prior = closed[index - back];
          if (!prior) { respected = false; break; }
          if (prior.close > linePriceAt(a.index, a.price, slope, index - back) + atr * 0.02) respected = false;
        }
        const confirm = confirmBar(closed, index, (next) => (
          next.close > linePriceAt(a.index, a.price, slope, closed.indexOf(next)) + atr * 0.04
          && next.close >= bar.close - atr * 0.15
        ));
        if (broke && bodyOk && respected) {
          const candidate = {
            direction: "bullish",
            pool: confirm && confirm.index > index ? confirm.close : null,
            extreme: Math.min(bar.low, line) - atr * 0.12,
            line,
            slope,
            startIndex: a.index,
            startTime: closed[a.index].time,
            startPrice: a.price,
            breakTime: bar.time,
            breakPrice: bar.close,
            breakIndex: index,
            index: confirm && confirm.index > index ? confirm.index : index,
            time: confirm && confirm.index > index ? confirm.time : bar.time,
          };
          if (candidate.pool != null) setup = candidate;
          else if (index === closed.length - 1) watch = candidate;
        }
      }
    }
    if (knownLows.length >= 2) {
      const a = knownLows[knownLows.length - 2];
      const b = knownLows[knownLows.length - 1];
      const span = b.index - a.index;
      const slope = span > 0 ? (b.price - a.price) / span : 0;
      const climb = Math.abs(slope * span);
      if (span >= 8 && slope > 0 && climb >= atr * 0.45) {
        const line = linePriceAt(a.index, a.price, slope, index);
        const prevLine = linePriceAt(a.index, a.price, slope, index - 1);
        const broke = prev.close >= prevLine && bar.close < line - atr * 0.08;
        const bodyOk = bar.close < bar.open && bodyStrength(bar) >= 0.55 && closeLocation(bar) <= 0.38;
        let respected = true;
        for (let back = 1; back <= 4; back += 1) {
          const prior = closed[index - back];
          if (!prior) { respected = false; break; }
          if (prior.close < linePriceAt(a.index, a.price, slope, index - back) - atr * 0.02) respected = false;
        }
        const confirm = confirmBar(closed, index, (next) => (
          next.close < linePriceAt(a.index, a.price, slope, closed.indexOf(next)) - atr * 0.04
          && next.close <= bar.close + atr * 0.15
        ));
        if (broke && bodyOk && respected) {
          const candidate = {
            direction: "bearish",
            pool: confirm && confirm.index > index ? confirm.close : null,
            extreme: Math.max(bar.high, line) + atr * 0.12,
            line,
            slope,
            startIndex: a.index,
            startTime: closed[a.index].time,
            startPrice: a.price,
            breakTime: bar.time,
            breakPrice: bar.close,
            breakIndex: index,
            index: confirm && confirm.index > index ? confirm.index : index,
            time: confirm && confirm.index > index ? confirm.time : bar.time,
          };
          if (candidate.pool != null) setup = candidate;
          else if (index === closed.length - 1) watch = candidate;
        }
      }
    }
  }
  if (watch && (!setup || watch.breakIndex > setup.breakIndex)) {
    const bull = watch.direction === "bullish";
    const endLine = linePriceAt(watch.startIndex, watch.startPrice, watch.slope, watch.breakIndex);
    const message = `A ${bull ? "bullish" : "bearish"} trendline break is being watched on ${trendlineSpec().label}. It is not Ready: the next closed candle must still hold beyond the line.`;
    return {
      ...empty,
      action: "WAITING_FOR_CONFIRMATION",
      data_timestamp: last.time,
      setup_time: watch.breakTime,
      signal_time: watch.breakTime,
      timeframe: trendlineTf,
      order_valid: false,
      watch_only: true,
      plan: message,
      explanation: [message, "This break watch is not an order or an alert. The next closed candle must hold before it can qualify."],
      trendline_line: {
        start_time: watch.startTime,
        start_price: watch.startPrice,
        end_time: watch.breakTime,
        end_price: endLine,
        direction: watch.direction,
        confirmed: false,
      },
      markers: [{ time: watch.breakTime, kind: "TRENDLINE_BREAK", direction: watch.direction, confirmed: false }],
      levels: { trendline: watch.line, status: "conditional", evidence: "calculated" },
      manage_stage: "none",
      ...times(watch.breakTime),
    };
  }
  if (!setup) return { ...empty, data_timestamp: last.time, setup_time: null, order_valid: false, manage_stage: "none", ...times(last.time) };
  const entry = setup.pool;
  const bull = setup.direction === "bullish";
  const stop = setup.extreme;
  const risk = Math.abs(entry - stop);
  const riskPct = entry ? (risk / entry) * 100 : 0;
  const logical = risk > 0 && riskPct <= 1.15 && riskPct >= 0.12;
  const sign = bull ? 1 : -1;
  const targets = logical ? [2, 3, 5].map((mult) => entry + sign * risk * mult) : [null, null, null];
  const recent = confirmIsLive(closed, setup.index, "trendline");
  const side = bull ? "BUY" : "SELL";
  const ready = recent && logical && targets[0] != null;
  const action = ready ? side : targets[0] != null ? "WAITING_FOR_CONFIRMATION" : "NO_TRADE";
  const tfLabel = trendlineSpec().label;
  const message = ready
    ? `${action} trendline break is ready on ${tfLabel}. Price closed through a ${bull ? "falling high" : "rising low"} line and the next candle held. Entry is that hold close; stop sits beyond the break candle (${riskPct.toFixed(2)}% risk). First target is 2R. You place the order. Nothing is sent.`
    : !logical
      ? `The trendline stop would be ${riskPct.toFixed(2)}% away, so this is not called ready.`
      : "A trendline break is drawn, but the confirmation candle is no longer fresh.";
  return {
    action,
    instrument_id: null,
    entry,
    stop,
    tp1: targets[0],
    tp2: targets[1],
    tp3: targets[2],
    rr1: risk === 0 || targets[0] == null ? null : Math.abs(targets[0] - entry) / risk,
    risk_percent: riskPct,
    score: null,
    score_is_probability: false,
    data_timestamp: last.time,
    data_status: "delayed",
    source: "yahoo_finance",
    rejection_reasons: action === "NO_TRADE" ? [{ code: "NO_PATTERN", message }] : [],
    explanation: [message, "Trendline desk takes a close through the latest pivot line, then a hold. Orders are not sent."],
    levels: {
      entry,
      stop,
      tp1: targets[0],
      tp2: targets[1],
      tp3: targets[2],
      trendline: setup.line,
      projected: false,
      status: ready ? "ready" : "conditional",
      evidence: "calculated",
    },
    trendline_line: {
      start_time: setup.startTime,
      start_price: setup.startPrice,
      end_time: setup.time,
      end_price: linePriceAt(setup.breakIndex, setup.line, setup.slope, setup.index),
      break_time: setup.breakTime,
      break_price: setup.breakPrice,
      direction: setup.direction,
      confirmed: true,
    },
    markers: [
      { time: setup.breakTime, kind: "TRENDLINE_BREAK", direction: setup.direction, confirmed: false },
      { time: setup.time, kind: "TRENDLINE", direction: setup.direction, confirmed: true },
    ],
    liquidity: [],
    fvgs: [],
    order_blocks: [],
    plan: message,
    setup_time: setup.time,
    timeframe: trendlineTf,
    order_valid: action === "BUY" || action === "SELL",
    ...times(setup.time),
  };
}

function breakoutPlan(bars) {
  const empty = base("NO_TRADE", null, "No clean consolidation breakout.");
  if (bars.length < 40) return { ...empty, order_valid: false, manage_stage: "none" };
  const closed = bars.slice(0, -1);
  const last = closed[closed.length - 1];
  const atr = averageRange(closed);
  let setup = null;
  // 8-bar box that is tighter than the prior 8 bars. The break candle is the entry.
  for (let index = Math.max(24, closed.length - 7); index < closed.length; index += 1) {
    const box = closed.slice(index - 8, index);
    const prior = closed.slice(index - 16, index - 8);
    if (box.length < 8 || prior.length < 8) continue;
    const hi = Math.max(...box.map((bar) => bar.high));
    const lo = Math.min(...box.map((bar) => bar.low));
    const width = hi - lo;
    const priorWidth = Math.max(...prior.map((bar) => bar.high)) - Math.min(...prior.map((bar) => bar.low));
    if (width > atr * 1.55 || width < atr * 0.55) continue;
    if (!(width <= priorWidth * 0.58)) continue;
    const bar = closed[index];
    const body = Math.abs(bar.close - bar.open);
    const range = Math.max(bar.high - bar.low, tick(bar.close));
    // Strong displacement only: wide range, dominant body, close clear of the box.
    const strong = body >= range * 0.8 && range >= atr * 1.25 && body >= atr * 0.75;
    const loc = closeLocation(bar);
    const bull = strong && bar.close > bar.open && bar.close > hi + atr * 0.1 && bar.low <= hi + atr * 0.03 && loc >= 0.78;
    const bear = strong && bar.close < bar.open && bar.close < lo - atr * 0.1 && bar.high >= lo - atr * 0.03 && loc <= 0.22;
    if (!bull && !bear) continue;
    const closes = closed.map((item) => item.close);
    const e20 = emaAt(closes, 20, index);
    const e20Prev = emaAt(closes, 20, Math.max(0, index - 3));
    const e50 = emaAt(closes, 50, index);
    if (bull && (e20 == null || e20Prev == null || e50 == null || bar.close < e20 || e20 <= e20Prev || bar.close < e50)) continue;
    if (bear && (e20 == null || e20Prev == null || e50 == null || bar.close > e20 || e20 >= e20Prev || bar.close > e50)) continue;
    // Prefer volume expansion on the break when volume is present.
    const boxVol = box.reduce((sum, item) => sum + (item.volume || 0), 0) / 8;
    if (boxVol > 0 && (bar.volume || 0) > 0 && bar.volume < boxVol * 1.2) continue;
    // Trend-continuation breakouts only: box should sit on the correct side of EMA20.
    const boxMid = (hi + lo) / 2;
    if (bull && e20 != null && boxMid < e20 - atr * 0.1) continue;
    if (bear && e20 != null && boxMid > e20 + atr * 0.1) continue;
    const confirm = confirmBar(closed, index, (next) => (
      bull
        ? next.close >= hi + atr * 0.06 && next.low >= hi - atr * 0.05 && closeLocation(next) >= 0.55
        : next.close <= lo - atr * 0.06 && next.high <= lo + atr * 0.05 && closeLocation(next) <= 0.45
    ));
    if (!confirm) continue;
    setup = {
      direction: bull ? "bullish" : "bearish",
      pool: bar.close,
      extreme: bull ? lo : hi,
      boxHigh: hi,
      boxLow: lo,
      close: bar.close,
      index: confirm.index,
      time: confirm.time,
      reclaimed: true,
      projected: false,
    };
  }
  if (!setup) return { ...empty, data_timestamp: last.time, setup_time: null, order_valid: false, manage_stage: "none", ...times(last.time) };
  const entry = setup.pool;
  const bull = setup.direction === "bullish";
  // Stop just inside the box edge (not the far side) so failed breaks exit faster.
  const stop = bull ? setup.boxHigh - atr * 0.08 : setup.boxLow + atr * 0.08;
  const risk = Math.abs(entry - stop);
  const riskPct = entry ? (risk / entry) * 100 : 0;
  const logical = risk > 0 && riskPct <= 1.2 && riskPct >= 0.1;
  const sign = bull ? 1 : -1;
  const targets = logical ? [1.5, 2.6, 3.6].map((mult) => entry + sign * risk * mult) : [null, null, null];
  const recent = confirmIsLive(closed, setup.index, "breakout");
  const side = bull ? "BUY" : "SELL";
  const ready = recent && logical && targets[0] != null;
  const action = ready ? side : targets[0] != null ? "WAITING_FOR_CONFIRMATION" : "NO_TRADE";
  const message = ready
    ? `${action} breakout is ready. Price compressed into a tight box, then closed through with a strong body. Entry is that close; stop sits back inside the range (${riskPct.toFixed(2)}% risk). You place the order. Nothing is sent.`
    : !logical
      ? `The breakout stop would be ${riskPct.toFixed(2)}% away, so this is not called ready.`
      : "A breakout plan is drawn, but the confirmation candle is no longer fresh.";
  return {
    action,
    instrument_id: null,
    entry,
    stop,
    tp1: targets[0],
    tp2: targets[1],
    tp3: targets[2],
    rr1: !targets[0] || risk === 0 ? null : Math.abs(targets[0] - entry) / risk,
    risk_percent: riskPct,
    score: null,
    score_is_probability: false,
    data_timestamp: last.time,
    data_status: "delayed",
    source: "yahoo_finance",
    rejection_reasons: action === "NO_TRADE" ? [{ code: "NO_PATTERN", message }] : [],
    explanation: [message, "Breakout desk prefers compression then displacement.", "Orders are not sent."],
    levels: {
      entry,
      stop,
      tp1: targets[0],
      tp2: targets[1],
      tp3: targets[2],
      box_high: setup.boxHigh,
      box_low: setup.boxLow,
      projected: false,
      status: ready ? "ready" : "conditional",
      evidence: "calculated",
    },
    markers: [{ time: setup.time, kind: "BREAKOUT", direction: setup.direction }],
    liquidity: [],
    fvgs: [],
    order_blocks: [],
    plan: message,
    setup_time: setup.time,
    order_valid: action === "BUY" || action === "SELL",
    ...times(setup.time),
  };
}

function emaSeries(values, period) {
  const out = new Array(values.length).fill(null);
  if (values.length < period) return out;
  let sum = 0;
  for (let index = 0; index < period; index += 1) sum += values[index];
  let prev = sum / period;
  out[period - 1] = prev;
  const weight = 2 / (period + 1);
  for (let index = period; index < values.length; index += 1) {
    prev = values[index] * weight + prev * (1 - weight);
    out[index] = prev;
  }
  return out;
}

function positionStop(entry, extreme, atr, bull) {
  const cushion = Math.max(atr * 0.35, tick(entry));
  const structure = bull ? extreme - cushion : extreme + cushion;
  const atrStop = bull ? entry - atr * 1.6 : entry + atr * 1.6;
  let stop = bull ? Math.min(structure, atrStop) : Math.max(structure, atrStop);
  let risk = Math.abs(entry - stop);
  const minRisk = Math.max(atr * 0.9, entry * 0.004);
  const maxRisk = Math.min(atr * 2.4, entry * 0.035);
  if (risk < minRisk) {
    stop = bull ? entry - minRisk : entry + minRisk;
    risk = minRisk;
  }
  if (risk > maxRisk) {
    stop = bull ? entry - maxRisk : entry + maxRisk;
    risk = maxRisk;
  }
  return { stop, risk, logical: risk > 0 && risk <= maxRisk + tick(entry) };
}

function positionPlan(bars) {
  const empty = base("NO_TRADE", null, "No daily EMA20 pullback in a confirmed trend.");
  if (bars.length < 230) return { ...empty, order_valid: false, manage_stage: "none" };
  const closed = bars.slice(0, -1);
  const last = closed[closed.length - 1];
  const closes = closed.map((bar) => bar.close);
  const ema20 = emaSeries(closes, 20);
  const ema50 = emaSeries(closes, 50);
  const ema200 = emaSeries(closes, 200);
  const atr = averageRange(closed.slice(-30));
  let setup = null;
  // The pullback day is the entry. A later day must still hold.
  const start = Math.max(210, closed.length - 10);
  for (let index = start; index < closed.length; index += 1) {
    const bar = closed[index];
    const e20 = ema20[index];
    const e50 = ema50[index];
    const e50Prev = ema50[Math.max(0, index - 5)];
    const e200 = ema200[index];
    if (e20 == null || e50 == null || e50Prev == null || e200 == null) continue;
    const lookback = closed.slice(Math.max(0, index - 10), index + 1);
    const pullLow = Math.min(...lookback.map((item) => item.low));
    const pullHigh = Math.max(...lookback.map((item) => item.high));
    const strong = bodyStrength(bar) >= 0.48 && (
      bar.close > bar.open ? closeLocation(bar) >= 0.58 : closeLocation(bar) <= 0.42
    );
    const bullTrend = e50 > e200 && e50 > e50Prev && bar.close > e200 && e20 > e50;
    const bearTrend = e50 < e200 && e50 < e50Prev && bar.close < e200 && e20 < e50;
    const bullTouch = pullLow <= e20 + atr * 0.12;
    const bearTouch = pullHigh >= e20 - atr * 0.12;
    const bullTrigger = strong && bar.close > bar.open && bar.close > e20 && bar.low <= e20 + atr * 0.3;
    const bearTrigger = strong && bar.close < bar.open && bar.close < e20 && bar.high >= e20 - atr * 0.3;
    if (!(bullTrend && bullTouch && bullTrigger) && !(bearTrend && bearTouch && bearTrigger)) continue;
    const bull = bullTrend && bullTouch && bullTrigger;
    const confirm = confirmBar(closed, index, (next) => (
      bull ? next.close >= bar.close && next.close > e20 : next.close <= bar.close && next.close < e20
    ));
    if (!confirm) continue;
    const month = monthlyBias(closed.slice(0, confirm.index + 1), confirm.time);
    if (month && (bull ? !month.buy : !month.sell)) continue;
    setup = {
      direction: bull ? "bullish" : "bearish",
      pool: bar.close,
      extreme: bull ? pullLow : pullHigh,
      close: bar.close,
      index: confirm.index,
      time: confirm.time,
      reclaimed: true,
      projected: false,
      ema20: e20,
      ema50: e50,
      ema200: e200,
    };
  }
  if (!setup) return { ...empty, data_timestamp: last.time, setup_time: null, order_valid: false, manage_stage: "none", ...times(last.time) };
  const entry = setup.pool;
  const bull = setup.direction === "bullish";
  const placed = positionStop(entry, setup.extreme, atr, bull);
  const risk = placed.risk;
  const riskPct = entry ? (risk / entry) * 100 : 0;
  const sign = bull ? 1 : -1;
  const targets = [2, 3, 5].map((mult) => entry + sign * risk * mult);
  const recent = confirmIsLive(closed, setup.index, "position");
  const side = bull ? "BUY" : "SELL";
  const riskOk = riskPct > 0 && riskPct <= 3.2;
  const ready = recent && placed.logical && riskOk && targets[0] != null;
  const action = ready ? side : targets[0] != null ? "WAITING_FOR_CONFIRMATION" : "NO_TRADE";
  const message = ready
    ? `${action} position trade is ready on the daily chart. Trend filter EMA50/EMA200 is aligned, price pulled back to EMA20, entry is the confirmation close, stop is structure/ATR (${riskPct.toFixed(2)}% risk), TP1=2R, TP2=3R, TP3=5R for a 3–6 month hold. You place the order. Nothing is sent.`
    : !placed.logical || !riskOk
      ? `The position stop would be ${riskPct.toFixed(2)}% away, so this is not called ready.`
      : "A daily EMA20 pullback plan is drawn, but the confirmation candle is no longer fresh.";
  return {
    action,
    instrument_id: null,
    entry,
    stop: placed.stop,
    tp1: targets[0],
    tp2: targets[1],
    tp3: targets[2],
    rr1: risk === 0 ? null : 1,
    risk_percent: riskPct,
    score: null,
    score_is_probability: false,
    data_timestamp: last.time,
    data_status: "delayed",
    source: "yahoo_finance",
    rejection_reasons: action === "NO_TRADE" ? [{ code: "NO_PATTERN", message }] : [],
    explanation: [
      message,
      "Hold horizon is about 3–6 months. Scale out at TP1 and TP2; leave a runner for TP3.",
      "Orders are not sent.",
    ],
    levels: {
      entry,
      stop: placed.stop,
      tp1: targets[0],
      tp2: targets[1],
      tp3: targets[2],
      ema20: setup.ema20,
      ema50: setup.ema50,
      ema200: setup.ema200,
      projected: false,
      status: ready ? "ready" : "conditional",
      evidence: "calculated",
    },
    markers: [{ time: setup.time, kind: "POSITION", direction: setup.direction }],
    liquidity: [],
    fvgs: [],
    order_blocks: [],
    plan: message,
    setup_time: setup.time,
    order_valid: action === "BUY" || action === "SELL",
    ...times(setup.time),
  };
}

function priceSignal(bar, prev, atr) {
  const range = Math.max(bar.high - bar.low, tick(bar.close));
  const body = Math.abs(bar.close - bar.open);
  const prior = Math.abs(prev.close - prev.open);
  const strength = body / range;
  const loc = closeLocation(bar);
  const lower = Math.min(bar.open, bar.close) - bar.low;
  const upper = bar.high - Math.max(bar.open, bar.close);
  // Engulf after opposite candle — real expansion, not a tiny inside bar.
  const bullEngulf = bar.close > bar.open && prev.close < prev.open && bar.close >= prev.open && bar.open <= prev.close
    && body >= prior * 1.15 && range >= atr * 0.65 && strength >= 0.5 && loc >= 0.58;
  const bearEngulf = bar.close < bar.open && prev.close > prev.open && bar.close <= prev.open && bar.open >= prev.close
    && body >= prior * 1.15 && range >= atr * 0.65 && strength >= 0.5 && loc <= 0.42;
  // Rejection wick at extremes — catches sharp reversals engulfs miss.
  const bullReject = !bullEngulf && lower >= range * 0.5 && loc >= 0.58 && strength >= 0.28 && range >= atr * 0.65
    && bar.close >= prev.close && (prev.close < prev.open || lower >= prior);
  const bearReject = !bearEngulf && upper >= range * 0.5 && loc <= 0.42 && strength >= 0.28 && range >= atr * 0.65
    && bar.close <= prev.close && (prev.close > prev.open || upper >= prior);
  if (bullEngulf || bullReject) {
    return { direction: "bullish", pool: bar.close, extreme: bar.low, close: bar.close, kind: bullEngulf ? "engulf" : "reject" };
  }
  if (bearEngulf || bearReject) {
    return { direction: "bearish", pool: bar.close, extreme: bar.high, close: bar.close, kind: bearEngulf ? "engulf" : "reject" };
  }
  return null;
}

function turnedAgainst(found, closed, index) {
  // Short push against the signal direction (not a one-bar blip).
  const earlier = closed[Math.max(0, index - 3)];
  const mid = closed[Math.max(0, index - 2)];
  const prior = closed[index - 1];
  if (found.direction === "bullish") {
    return prior.close <= earlier.close && prior.close <= mid.close
      && Math.min(prior.low, mid.low) <= earlier.low;
  }
  return prior.close >= earlier.close && prior.close >= mid.close
    && Math.max(prior.high, mid.high) >= earlier.high;
}

function pricePlan(bars) {
  const empty = base("NO_TRADE", null, "No rejection or engulf after a short push.");
  if (bars.length < 20) return { ...empty, order_valid: false, manage_stage: "none" };
  const closed = bars.slice(0, -1);
  const last = closed[closed.length - 1];
  const atr = averageRange(closed);
  const pools = swings(closed, atr);
  let setup = null;
  const closes = closed.map((item) => item.close);
  for (let index = Math.max(8, closed.length - 16); index < closed.length; index += 1) {
    const found = priceSignal(closed[index], closed[index - 1], atr);
    if (!found || !turnedAgainst(found, closed, index)) continue;
    const e20 = emaAt(closes, 20, index);
    const e20Prev = emaAt(closes, 20, Math.max(0, index - 3));
    if (found.direction === "bullish" && (e20 == null || e20Prev == null || found.close < e20 * 0.998 || e20 < e20Prev * 0.999)) continue;
    if (found.direction === "bearish" && (e20 == null || e20Prev == null || found.close > e20 * 1.002 || e20 > e20Prev * 1.001)) continue;
    if (found.kind !== "engulf") continue;
    // Structure confluence: swing shelf or EMA20 touch on the signal bar.
    const bar = closed[index];
    const nearEma = e20 != null && (
      found.direction === "bullish"
        ? bar.low <= e20 + atr * 0.3
        : bar.high >= e20 - atr * 0.3
    );
    const nearSwing = pools.some((pool) => {
      if (found.direction === "bullish" && pool.side !== "SSL") return false;
      if (found.direction === "bearish" && pool.side !== "BSL") return false;
      if (index - pool.index > 30) return false;
      return Math.abs(pool.price - found.extreme) <= atr * 0.5;
    });
    if (!nearSwing) continue;
    const confirm = confirmBar(closed, index, (next) => (
      found.direction === "bullish"
        ? next.close >= found.pool && next.low >= found.extreme - atr * 0.2
        : next.close <= found.pool && next.high <= found.extreme + atr * 0.2
    ));
    if (!confirm) continue;
    if (!confirmIsLive(closed, confirm.index, "price")) continue;
    setup = { ...found, index: confirm.index, time: confirm.time, reclaimed: true, projected: false };
  }
  if (!setup) return { ...empty, data_timestamp: last.time, setup_time: null, order_valid: false, manage_stage: "none", ...times(last.time) };
  const recent = confirmIsLive(closed, setup.index, "price");
  const kind = setup.kind === "reject" ? "rejection wick" : "engulfing candle";
  return packSetup(setup, pools, atr, closed, last, recent, recent
    ? `Price action is ready. A ${kind} turned the last push with EMA/swing confluence. Entry is that candle's close, and the stop sits beyond the candle. You place the order. Nothing is sent.`
    : "The price-action candle is no longer fresh, so this is not a ready order.",
  { minRr: 2, targetMults: [2, 3, 5] });
}

function wideSwings(bars, atr) {
  const pools = [];
  for (let index = 4; index < bars.length - 4; index += 1) {
    const bar = bars[index];
    const window = bars.slice(index - 4, index + 5);
    if (window.every((item) => item.high <= bar.high)) pools.push({ index, price: bar.high, side: "BSL" });
    if (window.every((item) => item.low >= bar.low)) pools.push({ index, price: bar.low, side: "SSL" });
  }
  const merged = [];
  for (const pool of pools) {
    const twin = merged.find((item) => item.side === pool.side && Math.abs(item.price - pool.price) <= atr * 0.2);
    if (twin) twin.price = (twin.price + pool.price) / 2;
    else merged.push({ ...pool });
  }
  return merged;
}

function swingSignal(slice, atr) {
  const pools = wideSwings(slice, atr);
  const lows = pools.filter((pool) => pool.side === "SSL");
  const highs = pools.filter((pool) => pool.side === "BSL");
  if (lows.length < 2 || highs.length < 2) return null;
  const up = lows[lows.length - 1].price > lows[lows.length - 2].price && highs[highs.length - 1].price > highs[highs.length - 2].price;
  const down = lows[lows.length - 1].price < lows[lows.length - 2].price && highs[highs.length - 1].price < highs[highs.length - 2].price;
  const bar = slice[slice.length - 1];
  if (up) {
    const shelf = lows[lows.length - 1];
    const near = bar.low <= shelf.price + atr * 0.18 && bar.low >= shelf.price - atr * 0.1 && bar.close > shelf.price && bar.close > bar.open && bodyStrength(bar) >= 0.4;
    if (near) return { direction: "bullish", pool: shelf.price, extreme: Math.min(bar.low, shelf.price), close: bar.close, pools };
  }
  if (down) {
    const shelf = highs[highs.length - 1];
    const near = bar.high >= shelf.price - atr * 0.18 && bar.high <= shelf.price + atr * 0.1 && bar.close < shelf.price && bar.close < bar.open && bodyStrength(bar) >= 0.4;
    if (near) return { direction: "bearish", pool: shelf.price, extreme: Math.max(bar.high, shelf.price), close: bar.close, pools };
  }
  return null;
}

function swingPlan(bars) {
  const empty = base("NO_TRADE", null, "No pullback to the trend swing.");
  if (bars.length < 30) return { ...empty, order_valid: false, manage_stage: "none" };
  const closed = bars.slice(0, -1);
  const last = closed[closed.length - 1];
  let setup = null;
  let pools = swings(closed, averageRange(closed));
  for (let index = Math.max(20, closed.length - 14); index < closed.length; index += 1) {
    const slice = closed.slice(0, index + 1);
    const atr = averageRange(slice);
    const found = swingSignal(slice, atr);
    if (!found) continue;
    pools = found.pools;
    setup = { direction: found.direction, pool: found.pool, extreme: found.extreme, close: found.close, index, time: slice[slice.length - 1].time, reclaimed: true, projected: false };
  }
  if (!setup) return { ...empty, data_timestamp: last.time, setup_time: null, order_valid: false, manage_stage: "none", ...times(last.time) };
  const recent = confirmIsLive(closed, setup.index, "swing");
  const atr = averageRange(closed);
  return packSetup(setup, pools, atr, closed, last, recent, recent
    ? "The swing trade is ready. Entry is the trend swing, and the stop sits beyond it. You place the order. Nothing is sent."
    : "The swing pullback is no longer fresh, so this is not a ready order.");
}

function packSetup(setup, pools, atr, closed, last, recent, text, opts = {}) {
  const entry = setup.pool;
  const placed = structureStop(setup, pools, atr);
  const risk = placed.risk;
  const riskPct = entry ? (risk / entry) * 100 : 0;
  const minRr = opts.minRr ?? 2;
  const targetMults = opts.targetMults || [2, 3, 5];
  let targets = opposing(pools, setup.direction, entry, risk);
  if (!targets[0] && placed.logical) {
    const sign = setup.direction === "bullish" ? 1 : -1;
    targets = targetMults.map((mult) => entry + sign * risk * mult);
  }
  // Prefer structure targets that still clear the desk RR floor.
  if (targets[0] != null && risk > 0) {
    const rr = Math.abs(targets[0] - entry) / risk;
    if (rr < minRr && placed.logical) {
      const sign = setup.direction === "bullish" ? 1 : -1;
      targets = targetMults.map((mult) => entry + sign * risk * mult);
    }
  }
  const side = setup.direction === "bullish" ? "BUY" : "SELL";
  const rr1 = !targets[0] || risk === 0 ? null : Math.abs(targets[0] - entry) / risk;
  const riskOk = riskPct > 0 && riskPct <= 1.4;
  const ready = recent && placed.logical && riskOk && targets[0] != null && (rr1 == null || rr1 >= minRr);
  const action = ready ? side : targets[0] != null ? "WAITING_FOR_CONFIRMATION" : "NO_TRADE";
  const message = ready
    ? `${action} ${text} Risk is ${riskPct.toFixed(2)}%.`
    : !placed.logical || !riskOk
      ? `The stop would be ${riskPct.toFixed(2)}% away, so this is not called ready.`
      : text;
  return {
    action,
    instrument_id: null,
    entry,
    stop: placed.stop,
    tp1: targets[0] || null,
    tp2: targets[1] || null,
    tp3: targets[2] || null,
    rr1,
    risk_percent: riskPct,
    score: null,
    score_is_probability: false,
    data_timestamp: last.time,
    data_status: "delayed",
    source: "yahoo_finance",
    rejection_reasons: action === "NO_TRADE" ? [{ code: "NO_PATTERN", message }] : [],
    explanation: [message, "Orders are not sent."],
    levels: {
      entry,
      stop: placed.stop,
      tp1: targets[0] || null,
      tp2: targets[1] || null,
      tp3: targets[2] || null,
      projected: false,
      status: ready ? "ready" : "conditional",
      evidence: "calculated",
    },
    markers: [{ time: setup.time, kind: "SWEEP", direction: setup.direction }],
    liquidity: [],
    fvgs: [],
    order_blocks: [],
    plan: message,
    setup_time: setup.time,
    order_valid: action === "BUY" || action === "SELL",
    ...times(setup.time),
  };
}

function holdPrices(open) {
  const origin = open.originalStop ?? open.stop;
  const risk = Math.abs(open.entry - origin);
  const long = open.direction === "bullish";
  return {
    origin,
    // After a 2R target has closed, lock one full R instead of a scratch.
    be: long ? open.entry + risk * 1 : open.entry - risk * 1,
  };
}

function progress(open, bar, trail) {
  const long = open.direction === "bullish";
  const stopHit = long ? bar.low <= open.stop : bar.high >= open.stop;
  const reached = (price) => price > 0 && isFinite(price) && (long ? bar.high >= price : bar.low <= price);
  const closedBeyond = (price) => price > 0 && isFinite(price) && (long ? bar.close >= price : bar.close <= price);
  const levels = holdPrices(open);
  if (stopHit) return { done: "sl" };
  if (reached(open.tp3)) return { done: "tp3" };
  if (!trail) {
    if (reached(open.tp2)) return { done: "tp2" };
    if (reached(open.tp1)) return { done: "tp1" };
    return { done: null };
  }
  // No further target: take the last one. A missing TP3 used to leave the
  // runner open after the stop locked, which blocked every later setup.
  if (!(open.tp3 > 0) && reached(open.tp2)) return { done: "tp2" };
  if (!(open.tp3 > 0) && !(open.tp2 > 0) && reached(open.tp1)) return { done: "tp1" };
  const stillOriginal = Math.abs(open.stop - levels.origin) <= tick(open.entry);
  if (closedBeyond(open.tp2) && open.tp3 > 0 && open.tp1 > 0 && Math.abs(open.stop - open.tp1) > tick(open.entry)) {
    open.stop = open.tp1;
    return { done: null, trail: "Price closed beyond TP2. Move the stop to TP1." };
  }
  if (stillOriginal && closedBeyond(open.tp1)) {
    open.stop = levels.be;
    return { done: null, trail: "Price closed beyond TP1. Move the stop to lock about half the first target." };
  }
  return { done: null };
}

function trailPlan(decision, bars, trail) {
  const idle = {
    manage_stage: decision.order_valid ? "place" : "none",
    manage_stop: decision.stop,
    manage_aim: decision.tp1,
    original_stop: decision.stop,
  };
  if (decision.entry == null || decision.stop == null || !decision.setup_time) return { ...decision, ...idle, manage_stage: "none" };
  const open = {
    direction: decision.stop < decision.entry ? "bullish" : "bearish",
    entry: decision.entry,
    stop: decision.stop,
    tp1: decision.tp1,
    tp2: decision.tp2,
    tp3: decision.tp3,
    originalStop: decision.stop,
  };
  const original = decision.stop;
  let note = null;
  let stage = "place";
  const start = bars.findIndex((bar) => bar.time === decision.setup_time);
  for (let index = Math.max(start, 0) + 1; index < bars.length; index += 1) {
    const step = progress(open, bars[index], trail);
    if (step.trail) {
      note = step.trail;
      stage = open.tp1 != null && Math.abs(open.stop - open.tp1) <= tick(open.entry) ? "aim_tp3" : "aim_be";
    }
    if (step.done) {
      const finished = step.done === "sl" ? "This plan already hit its stop." : `This plan already reached ${step.done.toUpperCase()}.`;
      return {
        ...decision,
        action: "NO_TRADE",
        order_valid: false,
        plan: finished,
        trail: note || finished,
        stop: original,
        manage_stage: "closed",
        manage_stop: open.stop,
        manage_aim: decision.tp3,
        original_stop: original,
        levels: { ...decision.levels, stop: original, original_stop: original },
      };
    }
  }
  const progressed = stage !== "place";
  return {
    ...decision,
    // Keep BUY/SELL so placed tickets that need trailing still show the side.
    // A move toward break-even must not hide the ticket before the user marks it Placed.
    action: decision.action,
    order_valid: decision.order_valid,
    stop: original,
    trail: note,
    manage_stage: stage,
    manage_stop: open.stop,
    manage_aim: stage === "aim_tp3" ? decision.tp3 : decision.tp2 || decision.tp1,
    original_stop: original,
    manage_update: progressed,
    levels: { ...decision.levels, stop: original, original_stop: original },
  };
}

function weekendBias(row) {
  if (!isWeekend()) return 0;
  if (row.instrument_id === "XAUUSD247" && row.fresh) return 2;
  if ((row.instrument_id === "BTCUSD" || row.instrument_id === "ETHUSD") && row.fresh) return 1;
  if (row.instrument_id === "XAUUSD" && !row.fresh) return -1;
  return 0;
}

async function mapPool(items, limit, fn) {
  const out = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      try {
        out[index] = await fn(items[index]);
      } catch (_) {
        out[index] = null;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return out;
}

function armTrade(decision) {
  return {
    direction: decision.stop < decision.entry ? "bullish" : "bearish",
    entry: decision.entry,
    stop: decision.stop,
    tp1: decision.tp1,
    tp2: decision.tp2,
    tp3: decision.tp3,
    time: decision.setup_time,
    furthest: null,
    originalStop: decision.stop,
    limit: Boolean(decision.limit_entry),
    model: decision.entry_model || "pool",
  };
}

// A stop-entry order is pending until price trades the entry. Touching the
// target first is not a win. Trading through the stop fills and stops out.
function limitTouch(pending, bar) {
  const long = pending.direction === "bullish";
  const throughStop = long ? bar.low <= pending.stop : bar.high >= pending.stop;
  const throughEntry = long ? bar.low <= pending.entry : bar.high >= pending.entry;
  if (throughStop) return "sl";
  if (throughEntry) return "fill";
  return null;
}

function collectTrades(bars, trail = true, style = "liquidity") {
  const trades = [];
  let open = null;
  let pending = null;
  const closedPercents = [];
  const warm = isPosition(style) ? 220 : 20;
  for (let index = warm; index < bars.length; index += 1) {
    const bar = bars[index];
    if (pending && index > pending.expires) pending = null;
    if (pending) {
      const hit = limitTouch(pending, bar);
      if (hit === "sl") {
        const finished = { ...pending, status: "sl", sawTp1: false };
        trades.push(finished);
        const percent = outcomePercent(finished);
        if (percent != null) closedPercents.push(percent);
        pending = null;
      } else if (hit === "fill") {
        open = { ...pending, furthest: null, skipTargetBar: bar.time };
        pending = null;
      }
    }
    if (open && open.skipTargetBar === bar.time) {
      // The fill candle already spanned the old target. Only the stop counts there.
    } else if (open) {
      const long = open.direction === "bullish";
      const stopHit = long ? bar.low <= open.stop : bar.high >= open.stop;
      const reached = (price) => price > 0 && Number.isFinite(price) && (long ? bar.high >= price : bar.low <= price);
      if (!stopHit && reached(open.tp1)) open.furthest = open.furthest || "tp1";
      if (!stopHit && reached(open.tp2)) open.furthest = "tp2";
      if (!stopHit && reached(open.tp3)) open.furthest = "tp3";
      const step = progress(open, bar, trail);
      if (step.done) {
        const finished = { ...open, status: step.done, sawTp1: open.furthest != null };
        trades.push(finished);
        const percent = outcomePercent(finished);
        if (percent != null) closedPercents.push(percent);
        open = null;
      }
    }
    if (open || pending) continue;
    const lookback = style === "stoplevel" || style === "smc" ? 800 : style === "trendline" ? 220 : 60;
    const start = isPosition(style) ? 0 : Math.max(0, index - lookback);
    let decision = planFor(bars.slice(start, index + 1).concat([{ ...bar }]), style);
    if (decision.setup_time !== bar.time || !decision.order_valid || decision.tp1 == null) continue;
    if (style === "trendline") {
      const bias = trendlineHigherBias(bars.slice(0, index + 1).concat([{ ...bar }]));
      if (bias) {
        const buy = decision.stop < decision.entry;
        if (buy ? !bias.buy : !bias.sell) continue;
      }
    } else if (!isPosition(style) && !decision.reversal_entry && !decision.smc_entry) {
      const bias = higherTimeframeBias(bars.slice(0, index + 1).concat([{ ...bar }]));
      if (bias) {
        const buy = decision.stop < decision.entry;
        if (buy ? !bias.buy : !bias.sell) continue;
      }
    }
    if (closedPercents.length >= 6) {
      const wins = closedPercents.filter((percent) => percent > 0).length;
      decision = stretchTargets(decision, wins / closedPercents.length);
    }
    const armed = armTrade(decision);
    if (armed.limit) {
      const hit = limitTouch(armed, bar);
      if (hit === "sl") {
        trades.push({ ...armed, status: "sl", sawTp1: false });
      } else if (hit === "fill") {
        open = armed;
      } else {
        pending = { ...armed, expires: index + (style === "stoplevel" ? 128 : 64) };
      }
      continue;
    }
    open = armed;
  }
  return { trades, open };
}

const TRACK_CACHE = new Map();

function recentWinRate(moves, n = 8) {
  if (!Array.isArray(moves) || !moves.length) return null;
  const slice = moves.slice(-n);
  if (slice.length < Math.min(n, 6)) return null;
  let wins = 0;
  for (const move of slice) {
    if (Number(move.percent) > 0) wins += 1;
  }
  return wins / slice.length;
}

function trackWindow(bars, style) {
  // Wider than one week so active symbols (BTC, gold, majors) can clear sample gates,
  // while still staying in the recent regime for honest ready tickets.
  if (!Array.isArray(bars) || !bars.length) return [];
  const limit = isPosition(style) ? 520 : 1920;
  return bars.length > limit ? bars.slice(-limit) : bars;
}

function trackRecord(id, bars, trail = true, style = "liquidity") {
  if (style === "stoplevel") {
    const daily = warmDailyCached(id);
    stopDailyBars = daily && Array.isArray(daily.bars) ? daily.bars : null;
  }
  const window = trackWindow(bars, style);
  const first = window.length ? window[0] : null;
  const last = window.length ? window[window.length - 1] : null;
  const dailyTag = style === "stoplevel" ? (stopDailyBars ? stopDailyBars.length : 0) : 0;
  const cacheKey = `${id || "_"}:${style}:${trail ? 1 : 0}:${window.length}:${first?.time || ""}:${last?.time || ""}:${dailyTag}`;
  const cached = TRACK_CACHE.get(cacheKey);
  if (cached) {
    return {
      ...cached,
      moves: cached.moves.slice(),
    };
  }
  const resolved = collectTrades(window, trail, style);
  const record = { sl: 0, tp: 0, tp1: 0, tp2: 0, tp3: 0, open: resolved.open ? 1 : 0, wins: 0, closed: 0, win_rate: null, moves: [] };
  for (const trade of resolved.trades) {
    const percent = outcomePercent(trade);
    if (percent != null) {
      record.closed += 1;
      if (percent > 0) record.wins += 1;
      record.moves.push({ time: trade.time, percent, r: rewardR(trade, percent) });
    }
    if (trade.sawTp1) {
      record.tp += 1;
      const key = trade.furthest || "tp1";
      if (record[key] != null) record[key] += 1;
    } else if (trade.status === "sl") record.sl += 1;
  }
  record.win_rate = record.closed ? record.wins / record.closed : null;
  TRACK_CACHE.set(cacheKey, { ...record, moves: record.moves.slice() });
  if (TRACK_CACHE.size > 400) {
    const oldest = TRACK_CACHE.keys().next().value;
    TRACK_CACHE.delete(oldest);
  }
  return record;
}

function rewardR(trade, percent) {
  const origin = trade.originalStop ?? trade.stop;
  const riskPct = trade.entry > 0 ? (Math.abs(trade.entry - origin) / trade.entry) * 100 : 0;
  if (!(riskPct > 0) || percent == null || !Number.isFinite(percent)) return null;
  return percent / riskPct;
}

function movePercent(entry, exit, long) {
  if (!(exit > 0) || !(entry > 0)) return null;
  return ((long ? exit - entry : entry - exit) / entry) * 100;
}

function outcomePercent(trade) {
  const long = trade.direction === "bullish";
  const exit = trade.status === "sl" ? trade.stop : trade[trade.status];
  const full = movePercent(trade.entry, exit, long);
  if (!trade.sawTp1) return full;
  const first = movePercent(trade.entry, trade.tp1, long);
  if (first == null) return full;
  if (trade.status === "tp1") return first;
  const rest = trade.status === "tp3" ? movePercent(trade.entry, trade.tp3, long) : trade.status === "tp2" ? movePercent(trade.entry, trade.tp2, long) : full;
  return first * 0.5 + (rest == null ? 0 : rest) * 0.5;
}

const backtestInflight = new Map();

async function runBacktestSafe(body) {
  const id = body && body.instrument_id;
  if (!Object.hasOwn(FEEDS, id)) {
    return {
      instrument_id: id || null,
      data_status: "unavailable",
      metrics: { total_trades: 0, closed_trades: 0, win_rate: null, expectancy: null, net_profit: null, max_drawdown_fraction: null, ratio_note: "That symbol is not on the Exness allowlist." },
      trades: [],
      warnings: ["Choose an Exness-listed symbol from the observer."],
      assumptions: ["No order is sent."],
      exness_only: true,
    };
  }
  if (backtestInflight.size >= 1 && !backtestInflight.has(`${id}:${deskStyle(body && body.style)}`)) {
    return {
      instrument_id: id,
      data_status: "delayed",
      metrics: { total_trades: 0, closed_trades: 0, win_rate: null, expectancy: null, net_profit: null, max_drawdown_fraction: null, ratio_note: "Another backtest is still running. Try again in a moment." },
      trades: [],
      warnings: ["Only one backtest runs at a time so price scans stay responsive."],
      assumptions: ["No order is sent."],
    };
  }
  const style = deskStyle(body && body.style);
  const key = `${id}:${style}`;
  if (backtestInflight.has(key)) return backtestInflight.get(key);
  const work = runBacktest(body).finally(() => backtestInflight.delete(key));
  backtestInflight.set(key, work);
  return work;
}

async function runBacktest(body) {
  const id = body && body.instrument_id;
  if (!Object.hasOwn(FEEDS, id)) {
    return {
      instrument_id: id || null,
      data_status: "unavailable",
      metrics: { total_trades: 0, closed_trades: 0, win_rate: null, expectancy: null, net_profit: null, max_drawdown_fraction: null, ratio_note: "That symbol is not on the Exness allowlist." },
      trades: [],
      warnings: ["Choose an Exness-listed symbol from the observer."],
      assumptions: ["No order is sent."],
      exness_only: true,
    };
  }
  const style = deskStyle(body && body.style);
  if (style === "trendline") trendlineTf = normalizeTrendlineTf(body.tl_tf || body.timeframe || trendlineTf);
  const loaded = isPosition(style) ? await loadDaily(id) : style === "trendline" ? await loadTrendline(id) : await load(id);
  const bars = loaded.bars;
  const spread = Number(body.spread);
  const slippage = Number(body.slippage);
  const cost = (Number.isFinite(spread) ? Math.abs(spread) : 0) + (Number.isFinite(slippage) ? Math.abs(slippage) : 0);
  const trailing = body.trail !== false && body.trail !== 0 && body.trail !== "0";
  const resolved = collectTrades(bars, trailing, style);
  const trades = resolved.trades.map((trade) => {
    const long = trade.direction === "bullish";
    const percent = outcomePercent(trade);
    return {
      direction: long ? "long" : "short",
      strategy_entry: trade.entry,
      stop: trade.stop,
      target: trade.tp1,
      status: trade.sawTp1 ? (trade.furthest || "tp1") : "stopped",
      saw_tp1: Boolean(trade.sawTp1),
      placement: trade.model || null,
      pnl: percent == null ? null : percent - cost,
      percent,
    };
  });
  if (resolved.open) {
    trades.push({
      direction: resolved.open.direction === "bullish" ? "long" : "short",
      strategy_entry: resolved.open.entry,
      stop: resolved.open.stop,
      target: resolved.open.tp1,
      status: "open",
      pnl: null,
      percent: null,
    });
  }
  const record = trackRecord(id, bars, trailing, style);
  delete record.moves;
  const closed = trades.filter((trade) => trade.pnl != null);
  const wins = closed.filter((trade) => trade.pnl > 0);
  let equity = 0;
  let peak = 0;
  let maxDrop = 0;
  for (const trade of closed) {
    equity += trade.pnl;
    peak = Math.max(peak, equity);
    maxDrop = Math.max(maxDrop, peak - equity);
  }
  const winRate = closed.length ? wins.length / closed.length : null;
  let rewardSum = 0;
  let rewardCount = 0;
  for (const trade of resolved.trades) {
    const reward = rewardR(trade, outcomePercent(trade));
    if (reward == null) continue;
    rewardSum += reward;
    rewardCount += 1;
  }
  const avgWin = wins.length ? wins.reduce((sum, trade) => sum + trade.pnl, 0) / wins.length : null;
  const lossCount = closed.length - wins.length;
  const avgLoss = lossCount ? closed.filter((trade) => !(trade.pnl > 0)).reduce((sum, trade) => sum + trade.pnl, 0) / lossCount : null;
  let account = 1000;
  for (const trade of closed) {
    if (trade.percent == null) continue;
    account *= 1 + trade.percent / 100;
    if (account < 0) account = 0;
  }
  return {
    instrument_id: id,
    timeframe: isPosition(style) ? "D1" : style === "trendline" ? trendlineTf : body.timeframe || "M15",
    data_status: loaded.status,
    source: "yahoo_finance",
    orders_sent: false,
    metrics: {
      total_trades: trades.length,
      closed_trades: closed.length,
      win_rate: winRate,
      expectancy: closed.length ? equity / closed.length : null,
      expectancy_r: rewardCount ? rewardSum / rewardCount : null,
      payoff: avgWin != null && avgLoss ? avgWin / Math.abs(avgLoss) : null,
      net_profit: closed.length ? equity : null,
      max_drawdown_fraction: peak > 0 ? maxDrop / peak : equity < 0 ? 1 : 0,
      ratio_note: isPosition(style)
        ? "Position desk win rate uses daily Yahoo prices over about two years. TP1=2R, TP2=3R, TP3=5R. A result on public prices is not a promise of profit."
        : "Win rate is how often price reaches TP1 before the stop. Half of a winning trade is counted at TP1 and the rest at the trailed stop. A result on public prices is not a promise of profit.",
      account_start: 1000,
      account_end: account,
      sl_hit: record.sl,
      avg_win: avgWin,
      avg_loss: avgLoss,
      worst: closed.reduce((min, trade) => Math.min(min, trade.pnl), 0),
      tp_hit: record.tp,
      tp1_hit: record.tp1,
      tp2_hit: record.tp2,
      tp3_hit: record.tp3,
    },
    record,
    trades: trades.slice(-8).reverse(),
    warnings: loaded.status === "unavailable" ? ["The public prices could not be read."] : [],
    assumptions: isPosition(style)
      ? [
          "Prices are Yahoo Finance daily bars, not an Exness quote.",
          "Trend filter: EMA50 vs EMA200. Entry after a pullback reclaim of EMA20.",
          "Stop uses the pullback extreme with ATR cushion. Targets are 1R, 2R, and 4R for a multi-month hold.",
          "If one candle touches both the stop and a target, it counts as a stop.",
          "No order is sent.",
        ]
      : [
          "Prices are Yahoo Finance, not an Exness quote.",
          "Each trade uses the sweep plan: entry at the swept level, stop beyond that support, and TP1, TP2, and TP3.",
          "The track record counts a stop only when price hits SL before any target. Reaching TP1 counts as a target.",
          "If one candle touches both the stop and a target, it counts as a stop.",
          "No order is sent.",
        ],
  };
}

function base(action, last, message) {
  return {
    action,
    entry: null,
    stop: null,
    tp1: null,
    tp2: null,
    tp3: null,
    rr1: null,
    score: null,
    score_is_probability: false,
    data_timestamp: last,
    rejection_reasons: [{ code: "NO_SWEEP", message }],
    explanation: [message],
    levels: { entry: null, stop: null, tp1: null, tp2: null, tp3: null },
    markers: [],
    liquidity: [],
    fvgs: [],
    order_blocks: [],
    plan: message,
    signal_pkt: null,
    signal_label: null,
  };
}

function averageRange(bars) {
  const ranges = bars.slice(-14).map((bar) => bar.high - bar.low);
  const sum = ranges.reduce((total, value) => total + value, 0);
  return Math.max(sum / Math.max(ranges.length, 1), tick(bars[bars.length - 1].close));
}

function tick(price) {
  if (price >= 100) return 0.01;
  if (price >= 10) return 0.001;
  return 0.00001;
}

function applyHeat(bars, pools, atr) {
  const window = bars.slice(-80);
  const last = Math.max(window.length - 1, 1);
  for (const pool of pools) {
    let wick = 0;
    let volume = 0;
    for (let index = 0; index < window.length; index += 1) {
      const bar = window[index];
      const band = atr * 0.15;
      const touched = pool.side === "BSL"
        ? bar.high >= pool.price - band && bar.high <= pool.price + band * 1.4
        : bar.low <= pool.price + band && bar.low >= pool.price - band * 1.4;
      if (!touched) continue;
      const recency = 0.45 + 0.55 * (index / last);
      wick += recency;
      volume += (bar.volume || 0) * recency;
    }
    pool.wick = wick;
    pool.rawVolume = volume;
  }
  const maxWick = Math.max(1, ...pools.map((pool) => pool.wick || 0));
  const maxVol = Math.max(1, ...pools.map((pool) => pool.rawVolume || 0));
  for (const pool of pools) {
    pool.heat = (pool.touches || 1) + ((pool.wick || 0) / maxWick) * 2 + ((pool.rawVolume || 0) / maxVol);
  }
}

function heatAllows(pools, setup) {
  if (setup.projected) return true;
  const side = setup.direction === "bullish" ? "SSL" : "BSL";
  const heats = pools.filter((pool) => pool.side === side && pool.index < setup.index).map((pool) => pool.heat || 0).sort((a, b) => a - b);
  if (!heats.length) return true;
  // Prefer the hotter side of the heatmap (top ~30%) for ready liquidity tickets.
  const cutoff = heats[Math.min(heats.length - 1, Math.floor((heats.length - 1) * 0.7))];
  return (setup.heat || 0) >= cutoff && (setup.heat || 0) >= 1.35;
}

function swings(bars, atr) {
  const pools = [];
  for (let index = 2; index < bars.length - 2; index += 1) {
    const bar = bars[index];
    const high = bars.slice(index - 2, index + 3).every((item) => item.high <= bar.high);
    const low = bars.slice(index - 2, index + 3).every((item) => item.low >= bar.low);
    if (high) pools.push({ index, price: bar.high, side: "BSL" });
    if (low) pools.push({ index, price: bar.low, side: "SSL" });
  }
  const merged = [];
  for (const pool of pools) {
    const twin = merged.find((item) => item.side === pool.side && Math.abs(item.price - pool.price) <= atr * 0.15);
    if (twin) {
      twin.touches = (twin.touches || 1) + 1;
      twin.price = (twin.price + pool.price) / 2;
    } else merged.push({ ...pool, touches: 1 });
  }
  return merged;
}

function structureStop(setup, pools, atr) {
  const bull = setup.direction === "bullish";
  const entry = setup.pool;
  const cushion = Math.max(atr * 0.25, tick(entry));
  const side = bull ? "SSL" : "BSL";
  const minRisk = Math.max(atr * 0.65, entry * 0.00045);
  const maxRisk = Math.min(atr * 1.5, entry * 0.0055);
  const shelf = pools
    .filter((pool) => pool.side === side && pool.index < setup.index && (bull ? pool.price < setup.extreme : pool.price > setup.extreme) && Math.abs(pool.price - setup.extreme) <= atr * 2)
    .sort((a, b) => (bull ? b.price - a.price : a.price - b.price))[0];
  let anchor = setup.extreme;
  if (shelf) {
    const candidate = bull ? Math.min(shelf.price, setup.extreme) : Math.max(shelf.price, setup.extreme);
    const candidateRisk = Math.abs(entry - (bull ? candidate - cushion : candidate + cushion));
    if (candidateRisk <= maxRisk) anchor = candidate;
  }
  let stop = bull ? anchor - cushion : anchor + cushion;
  let risk = Math.abs(entry - stop);
  if (risk < minRisk) {
    stop = bull ? entry - minRisk : entry + minRisk;
    risk = minRisk;
  }
  return { stop, risk, logical: risk <= maxRisk + tick(entry) };
}

function opposing(pools, direction, entry, risk) {
  const side = direction === "bullish" ? "BSL" : "SSL";
  const minDistance = Math.max(risk * 0.5, 0);
  const picks = pools
    .filter((pool) => pool.side === side && (direction === "bullish" ? pool.price >= entry + minDistance : pool.price <= entry - minDistance))
    .sort((a, b) => direction === "bullish" ? a.price - b.price : b.price - a.price);
  return picks.slice(0, 3).map((pool) => pool.price);
}

function times(iso) {
  const date = new Date(iso);
  const label = pktLabel(date);
  return { signal_pkt: iso, signal_label: label, appeared_label: label };
}

function pktLabel(date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(date);
  const get = (type) => (parts.find((part) => part.type === type) || {}).value || "";
  const hour = get("hour");
  const minute = get("minute");
  const day = get("day");
  const month = get("month");
  const dayPeriod = get("dayPeriod").toUpperCase();
  return `${day} ${month}, ${hour}:${minute} ${dayPeriod} PKT`;
}

async function loadDeep(id, style) {
  // Research path only: longer history than the live 1mo / 2y boards.
  if (isPosition(style)) {
    if (id === "XAUUSD247") return loadXau247("1d", "5y", 24 * 60 * 60, "study:xau247:1d:5y", 180_000);
    return fetchYahoo(id, "1d", "5y", 24 * 60 * 60, `study:daily:5y:${id}`, 180_000);
  }
  if (style === "trendline") {
    const spec = trendlineSpec();
    const bucket = spec.aggregate ? 60 * 60 : spec.seconds;
    let loaded;
    if (id === "XAUUSD247") loaded = await loadXau247(spec.interval, spec.deepRange, bucket, `study:tl:${trendlineTf}:${id}`, 180_000);
    else loaded = await fetchYahoo(id, spec.interval, spec.deepRange, bucket, `study:tl:${trendlineTf}:${id}`, 180_000);
    if (spec.aggregate && Array.isArray(loaded.bars)) {
      loaded = { ...loaded, bars: aggregateTrendlineBars(loaded.bars, spec.aggregate), interval: "4h" };
    }
    return loaded;
  }
  if (id === "XAUUSD247") return loadXau247("15m", "60d", 15 * 60, "study:xau247:15m:60d", 60_000);
  return fetchYahoo(id, "15m", "60d", 15 * 60, `study:15m:60d:${id}`, 60_000);
}

function summarizeTrades(trades) {
  let wins = 0;
  let closed = 0;
  let sum = 0;
  let grossWin = 0;
  let grossLoss = 0;
  let tp1Hits = 0;
  let slHits = 0;
  for (const trade of trades) {
    const percent = outcomePercent(trade);
    if (percent == null) continue;
    closed += 1;
    sum += percent;
    if (percent > 0) {
      wins += 1;
      grossWin += percent;
    } else if (percent < 0) {
      grossLoss += Math.abs(percent);
    }
    if (trade.sawTp1) tp1Hits += 1;
    if (trade.status === "sl") slHits += 1;
  }
  return {
    wins,
    closed,
    win_rate: closed ? wins / closed : null,
    expectancy: closed ? sum / closed : null,
    profit_factor: grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? Infinity : null,
    tp1_rate: closed ? tp1Hits / closed : null,
    sl_rate: closed ? slHits / closed : null,
  };
}

// Offline research export: full-history collectTrades (no live 960-bar window).
export async function deepBacktestStudy({ trail = true, styles = null, tlTf = null } = {}) {
  if (tlTf) trendlineTf = normalizeTrendlineTf(tlTf);
  const priorLimit = YAHOO_BUDGET.limit;
  YAHOO_BUDGET.limit = 400;
  YAHOO_BUDGET.count = 0;
  YAHOO_BUDGET.startedAt = Date.now();
  const desks = (styles && styles.length ? styles : DESK_STYLES).slice();
  const ids = feedIds();
  const out = [];
  try {
    for (const style of desks) {
      const t0 = Date.now();
      let wins = 0;
      let closed = 0;
      let sum = 0;
      let grossWin = 0;
      let grossLoss = 0;
      let tp1Hits = 0;
      let slHits = 0;
      let symbolsUsed = 0;
      let barsSeen = 0;
      const perSymbol = [];
      // Sequential batches keep Yahoo polite while still finishing the study.
      for (let offset = 0; offset < ids.length; offset += 8) {
        const batch = ids.slice(offset, offset + 8);
        const loaded = await mapPool(batch, 3, async (id) => {
          const source = await loadDeep(id, style);
          return { id, ...source };
        });
        for (const item of loaded) {
          if (!item || !Array.isArray(item.bars) || item.bars.length < 40) continue;
          symbolsUsed += 1;
          barsSeen += item.bars.length;
          if (style === "smc") {
            const daily = await loadDaily(item.id);
            const dxy = SMC_USD.has(item.id) ? await loadDaily("DXY") : null;
            smcContext = {
              id: item.id,
              daily: daily && Array.isArray(daily.bars) ? daily.bars : null,
              dxy: dxy && Array.isArray(dxy.bars) ? dxy.bars : null,
            };
          }
          if (style === "stoplevel") {
            const daily = await loadDaily(item.id);
            stopDailyBars = daily && Array.isArray(daily.bars) ? daily.bars : null;
          }
          const resolved = collectTrades(item.bars, trail, style);
          const stats = summarizeTrades(resolved.trades);
          if (!stats.closed) continue;
          wins += stats.wins;
          closed += stats.closed;
          sum += (stats.expectancy || 0) * stats.closed;
          // Recompute gross from closed trades for PF.
          for (const trade of resolved.trades) {
            const percent = outcomePercent(trade);
            if (percent == null) continue;
            if (percent > 0) grossWin += percent;
            else if (percent < 0) grossLoss += Math.abs(percent);
            if (trade.sawTp1) tp1Hits += 1;
            if (trade.status === "sl") slHits += 1;
          }
          perSymbol.push({
            instrument_id: item.id,
            closed: stats.closed,
            win_rate: stats.win_rate,
            expectancy: stats.expectancy,
          });
        }
        if (offset + 8 < ids.length) await sleep(250);
      }
      perSymbol.sort((a, b) => (b.closed || 0) - (a.closed || 0));
      out.push({
        style,
        label: (DESK[style] || {}).label || style,
        wins,
        closed,
        win_rate: closed ? wins / closed : null,
        expectancy: closed ? sum / closed : null,
        profit_factor: grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? Infinity : null,
        tp1_rate: closed ? tp1Hits / closed : null,
        sl_rate: closed ? slHits / closed : null,
        symbols_used: symbolsUsed,
        avg_bars: symbolsUsed ? Math.round(barsSeen / symbolsUsed) : 0,
        top_symbols: perSymbol.slice(0, 8),
        elapsed_ms: Date.now() - t0,
        horizon: isPosition(style) ? "5y daily" : "60d M15",
      });
    }
  } finally {
    YAHOO_BUDGET.limit = priorLimit;
  }
  const allClosed = out.reduce((n, row) => n + (row.closed || 0), 0);
  const allWins = out.reduce((n, row) => n + (row.wins || 0), 0);
  return {
    trail: Boolean(trail),
    generated_at: new Date().toISOString(),
    strategies: out,
    totals: {
      closed: allClosed,
      wins: allWins,
      win_rate: allClosed ? allWins / allClosed : null,
    },
  };
}
