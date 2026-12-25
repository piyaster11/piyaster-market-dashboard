(function () {
  "use strict";

  const HL_API = "https://api.hyperliquid.xyz/info";
  const CNBC_URL = "https://quote.cnbc.com/quote-html-webservice/restQuote/symbolType/symbol";
  const CANDLE_JSON = "../terminal/thai-candles.json";
  const LS_DRAWINGS = "pmd_tv_drawings_v1";
  const LS_SNAPSHOTS = "pmd_tv_snapshots_v1";
  const LS_PREFS = "pmd_tv_prefs_v1";

  const QUICK_SYMS = ["MALEE", "SET", "PTT", "DELTA", "KBANK", "N225", "USDTHB", "BTC", "NVDA", "GOLD"];
  const FIB_LEVELS = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
  const FIB_COLORS = ["#94a3b8", "#f43f5e", "#f59e0b", "#19e07a", "#38bdf8", "#a78bfa", "#94a3b8"];

  const GROUPS = {
    thai: [
      ["SET", "SET Index", "index"], ["SET50", "SET50 Index", "index"],
      ["MALEE", "Malee Group", "fnb"], ["OSP", "Osotspa", "fnb"], ["SAPPE", "Sappe", "fnb"],
      ["ICHI", "Ichitan", "fnb"], ["CBG", "Carabao", "fnb"], ["HTC", "Haad Thip", "fnb"],
      ["COCOCO", "Thai Coconut", "fnb"], ["PLUS", "Royal Plus", "fnb"], ["SNNP", "Srinanaporn", "fnb"],
      ["KCG", "KCG", "fnb"], ["CPF", "CP Foods", "fnb"], ["TU", "Thai Union", "fnb"],
      ["TFG", "Thaifoods", "fnb"], ["GFPT", "GFPT", "fnb"], ["BTG", "Betagro", "fnb"],
      ["MINT", "Minor Intl", "fnb"], ["CENTEL", "Central Plaza Hotel", "fnb"], ["M", "MK Restaurant", "fnb"],
      ["CPALL", "CP ALL", "fnb"], ["CPAXT", "CP Axtra", "fnb"], ["CRC", "Central Retail", "fnb"],
      ["BJC", "Berli Jucker", "fnb"], ["HMPRO", "Home Product Center", "fnb"],
      ["GLOBAL", "Siam Global House", "fnb"], ["DOHOME", "Dohome", "fnb"],
      ["KBANK", "Kasikornbank", "banks"], ["SCB", "SCB X", "banks"], ["BBL", "Bangkok Bank", "banks"],
      ["KTB", "Krung Thai Bank", "banks"], ["TTB", "TMBThanachart", "banks"], ["TISCO", "TISCO", "banks"],
      ["KKP", "Kiatnakin Phatra", "banks"], ["KTC", "Krungthai Card", "banks"],
      ["MTC", "Muangthai Capital", "banks"], ["SAWAD", "Srisawad", "banks"], ["TIDLOR", "Tidlor", "banks"],
      ["PTT", "PTT", "energy"], ["PTTEP", "PTTEP", "energy"], ["PTTGC", "PTTGC", "energy"],
      ["TOP", "Thai Oil", "energy"], ["OR", "PTT Oil Retail", "energy"], ["GULF", "Gulf Development", "energy"],
      ["GPSC", "GPSC", "energy"], ["BGRIM", "B.Grimm Power", "energy"], ["EGCO", "EGCO", "energy"],
      ["RATCH", "RATCH", "energy"], ["IVL", "Indorama Ventures", "energy"], ["SCC", "Siam Cement", "energy"],
      ["SCGP", "SCGP", "energy"], ["BANPU", "Banpu", "energy"],
      ["DELTA", "Delta Electronics", "tech"], ["HANA", "Hana Micro", "tech"], ["KCE", "KCE", "tech"],
      ["ADVANC", "AIS", "tech"], ["TRUE", "True Corp", "tech"], ["AOT", "Airports of Thailand", "tech"],
      ["BEM", "BEM", "tech"], ["BTS", "BTS Group", "tech"], ["BDMS", "BDMS", "tech"],
      ["BH", "Bumrungrad", "tech"], ["BCH", "Bangkok Chain", "tech"], ["CHG", "Chularat", "tech"],
      ["WHA", "WHA", "tech"], ["CPN", "Central Pattana", "tech"], ["LH", "Land and Houses", "tech"],
      ["SPALI", "Supalai", "tech"], ["SIRI", "Sansiri", "tech"]
    ],
    asia: [
      ["N225", "Nikkei 225", "index"], ["HSI", "Hang Seng", "index"], ["KOSPI", "KOSPI", "index"],
      ["KS200", "KOSPI 200", "index"], ["TWII", "TAIEX", "index"], ["STI", "Straits Times", "index"],
      ["SSEC", "Shanghai Comp", "index"], ["NSEI", "Nifty 50", "index"], ["KLSE", "KLCI", "index"],
      ["AXJO", "ASX 200", "index"], ["SPX", "S&P 500", "index"], ["IXIC", "Nasdaq Comp", "index"],
      ["DJI", "Dow Jones", "index"], ["VIX", "VIX", "index"], ["US10Y", "US 10Y Yield", "yield"],
      ["DXY", "US Dollar Index", "index"], ["USDTHB", "USD/THB", "fx"], ["SGDTHB", "SGD/THB", "fx"],
      ["CNYTHB", "CNY/THB", "fx"], ["EURTHB", "EUR/THB", "fx"], ["AUDTHB", "AUD/THB", "fx"],
      ["HKDTHB", "HKD/THB", "fx"], ["JPYTHB", "JPY/THB", "fx"]
    ],
    stocks: [
      ["NVDA", "Nvidia"], ["AAPL", "Apple"], ["MSFT", "Microsoft"], ["GOOGL", "Alphabet"],
      ["AMZN", "Amazon"], ["META", "Meta"], ["TSLA", "Tesla"], ["AMD", "AMD"],
      ["PLTR", "Palantir"], ["COIN", "Coinbase"], ["MU", "Micron"], ["AVGO", "Broadcom"]
    ],
    crypto: [
      ["BTC", "Bitcoin"], ["ETH", "Ether"], ["SOL", "Solana"], ["XRP", "XRP"],
      ["DOGE", "Dogecoin"], ["BNB", "BNB"], ["HYPE", "Hyperliquid"], ["ADA", "Cardano"],
      ["LINK", "Chainlink"], ["AVAX", "Avalanche"], ["SUI", "Sui"], ["LTC", "Litecoin"]
    ],
    indices: [
      ["GOLD", "Gold Perp"], ["SILVER", "Silver Perp"], ["COPPER", "Copper Perp"],
      ["CL", "WTI Crude"], ["BRENTOIL", "Brent Crude"], ["NATGAS", "Nat Gas"],
      ["SP500", "S&P 500 Perp"], ["XYZ100", "XYZ100 Perp"], ["JP225", "Nikkei 225 Perp"]
    ]
  };

  const CASH = {
    SET: { cnbc: ".SETI", ccy: "THB" }, SET50: { cnbc: ".SET50", ccy: "THB" },
    MALEE: { cnbc: "MALEE-TH", ccy: "THB" }, OSP: { cnbc: "OSP-TH", ccy: "THB" },
    SAPPE: { cnbc: "SAPPE-TH", ccy: "THB" }, ICHI: { cnbc: "ICHI-TH", ccy: "THB" },
    CBG: { cnbc: "CBG-TH", ccy: "THB" }, HTC: { cnbc: "HTC-TH", ccy: "THB" },
    COCOCO: { cnbc: "COCOCO-TH", ccy: "THB" }, PLUS: { cnbc: "PLUS-TH", ccy: "THB" },
    SNNP: { cnbc: "SNNP-TH", ccy: "THB" }, KCG: { cnbc: "KCG-TH", ccy: "THB" },
    CPF: { cnbc: "CPF-TH", ccy: "THB" }, TU: { cnbc: "TU-TH", ccy: "THB" },
    TFG: { cnbc: "TFG-TH", ccy: "THB" }, GFPT: { cnbc: "GFPT-TH", ccy: "THB" },
    BTG: { cnbc: "BTG-TH", ccy: "THB" }, MINT: { cnbc: "MINT-TH", ccy: "THB" },
    CENTEL: { cnbc: "CENTEL-TH", ccy: "THB" }, M: { cnbc: "M-TH", ccy: "THB" },
    CPALL: { cnbc: "CPALL-TH", ccy: "THB" }, CPAXT: { cnbc: "CPAXT-TH", ccy: "THB" },
    CRC: { cnbc: "CRC-TH", ccy: "THB" }, BJC: { cnbc: "BJC-TH", ccy: "THB" },
    HMPRO: { cnbc: "HMPRO-TH", ccy: "THB" }, GLOBAL: { cnbc: "GLOBAL-TH", ccy: "THB" },
    DOHOME: { cnbc: "DOHOME-TH", ccy: "THB" }, KBANK: { cnbc: "KBANK-TH", ccy: "THB" },
    SCB: { cnbc: "SCB-TH", ccy: "THB" }, BBL: { cnbc: "BBL-TH", ccy: "THB" },
    KTB: { cnbc: "KTB-TH", ccy: "THB" }, TTB: { cnbc: "TTB-TH", ccy: "THB" },
    TISCO: { cnbc: "TISCO-TH", ccy: "THB" }, KKP: { cnbc: "KKP-TH", ccy: "THB" },
    KTC: { cnbc: "KTC-TH", ccy: "THB" }, MTC: { cnbc: "MTC-TH", ccy: "THB" },
    SAWAD: { cnbc: "SAWAD-TH", ccy: "THB" }, TIDLOR: { cnbc: "TIDLOR-TH", ccy: "THB" },
    PTT: { cnbc: "PTT-TH", ccy: "THB" }, PTTEP: { cnbc: "PTTEP-TH", ccy: "THB" },
    PTTGC: { cnbc: "PTTGC-TH", ccy: "THB" }, TOP: { cnbc: "TOP-TH", ccy: "THB" },
    OR: { cnbc: "OR-TH", ccy: "THB" }, GULF: { cnbc: "GULF-TH", ccy: "THB" },
    GPSC: { cnbc: "GPSC-TH", ccy: "THB" }, BGRIM: { cnbc: "BGRIM-TH", ccy: "THB" },
    EGCO: { cnbc: "EGCO-TH", ccy: "THB" }, RATCH: { cnbc: "RATCH-TH", ccy: "THB" },
    IVL: { cnbc: "IVL-TH", ccy: "THB" }, SCC: { cnbc: "SCC-TH", ccy: "THB" },
    SCGP: { cnbc: "SCGP-TH", ccy: "THB" }, BANPU: { cnbc: "BANPU-TH", ccy: "THB" },
    DELTA: { cnbc: "DELTA-TH", ccy: "THB" }, HANA: { cnbc: "HANA-TH", ccy: "THB" },
    KCE: { cnbc: "KCE-TH", ccy: "THB" }, ADVANC: { cnbc: "ADVANC-TH", ccy: "THB" },
    TRUE: { cnbc: "TRUE-TH", ccy: "THB" }, AOT: { cnbc: "AOT-TH", ccy: "THB" },
    BEM: { cnbc: "BEM-TH", ccy: "THB" }, BTS: { cnbc: "BTS-TH", ccy: "THB" },
    BDMS: { cnbc: "BDMS-TH", ccy: "THB" }, BH: { cnbc: "BH-TH", ccy: "THB" },
    BCH: { cnbc: "BCH-TH", ccy: "THB" }, CHG: { cnbc: "CHG-TH", ccy: "THB" },
    WHA: { cnbc: "WHA-TH", ccy: "THB" }, CPN: { cnbc: "CPN-TH", ccy: "THB" },
    LH: { cnbc: "LH-TH", ccy: "THB" }, SPALI: { cnbc: "SPALI-TH", ccy: "THB" },
    SIRI: { cnbc: "SIRI-TH", ccy: "THB" },
    N225: { cnbc: ".N225", ccy: "JPY" }, HSI: { cnbc: ".HSI", ccy: "HKD" },
    KOSPI: { cnbc: ".KS11", ccy: "KRW" }, KS200: { cnbc: ".KS200", ccy: "KRW" },
    TWII: { cnbc: ".TWII", ccy: "TWD" }, STI: { cnbc: ".STI", ccy: "SGD" },
    SSEC: { cnbc: ".SSEC", ccy: "CNY" }, NSEI: { cnbc: ".NSEI", ccy: "INR" },
    KLSE: { cnbc: ".KLSE", ccy: "MYR" }, AXJO: { cnbc: ".AXJO", ccy: "AUD" },
    SPX: { cnbc: ".SPX", ccy: "USD" }, IXIC: { cnbc: ".IXIC", ccy: "USD" },
    DJI: { cnbc: ".DJI", ccy: "USD" }, VIX: { cnbc: ".VIX", ccy: "USD" },
    US10Y: { cnbc: "US10Y", ccy: "USD" }, DXY: { cnbc: ".DXY", ccy: "USD" },
    USDTHB: { cnbc: "THB=", ccy: "THB" }, SGDTHB: { cnbc: "SGDTHB=", ccy: "THB" },
    CNYTHB: { cnbc: "CNYTHB=", ccy: "THB" }, EURTHB: { cnbc: "EURTHB=", ccy: "THB" },
    AUDTHB: { cnbc: "AUDTHB=", ccy: "THB" }, HKDTHB: { cnbc: "HKDTHB=", ccy: "THB" },
    JPYTHB: { cnbc: "JPYTHB=", ccy: "THB" }
  };

  // Build flat symbol catalog
  const SYMBOLS = [];
  const SYM_MAP = {};
  Object.entries(GROUPS).forEach(([group, list]) => {
    list.forEach(([code, name, sub]) => {
      if (SYM_MAP[code]) return;
      const item = { code, name, group, sub: sub || group, isCash: !!CASH[code] };
      SYMBOLS.push(item);
      SYM_MAP[code] = item;
    });
  });

  const TOOL_POINTS = {
    trend: 2, ray: 2, hline: 1, hray: 1, vline: 1,
    channel: 3, fib: 2, rect: 2, measure: 2, text: 1
  };
  const TOOL_LABELS = {
    trend: "Trendline", ray: "Ray", hline: "Horizontal Line", hray: "Horizontal Ray",
    vline: "Vertical Line", channel: "Parallel Channel", fib: "Fib Retracement",
    rect: "Rectangle Zone", measure: "Price Measure", text: "Text Note"
  };

  const state = {
    symbol: "MALEE",
    tf: "1h",
    chartType: "candles",
    indicators: { vol: true, ema9: false, ema21: true, ema50: false, ema200: false, sma20: false, sma50: false, bb: false, vwap: false, rsi: false },
    candles: [],
    thaiCache: null,
    hlCoins: {},
    hlCtxs: {},
    tool: "cursor",
    magnet: false,
    locked: false,
    style: { color: "#ff9f1c", width: 2, dash: "solid" },
    drawingsBySymbol: {},
    snapshots: [],
    selectedId: null,
    draft: null,
    hoverPt: null,
    drag: null,
    pendingTextPt: null,
    undoStack: [],
    redoStack: [],
    symCat: "all",
    lastSavedStr: "",
    sourceNote: "",
    liveQuoteNote: ""
  };

  let chart = null;
  let mainSeries = null;
  let volSeries = null;
  let indSeries = {};
  let rsiChart = null;
  let rsiSeries = null;
  let syncingRange = false;
  let toastTimer = null;

  const $ = (id) => document.getElementById(id);

  // ---------- Formatters (Asia/Bangkok UTC+7) ----------
  const fmtBkkTime = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Bangkok", hour: "2-digit", minute: "2-digit", hour12: false
  });
  const fmtBkkDate = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Bangkok", day: "2-digit", month: "short"
  });
  const fmtBkkFull = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Bangkok", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false
  });

  function formatBkkFromSec(sec, includeTime) {
    const d = new Date(sec * 1000);
    return includeTime ? fmtBkkFull.format(d) : fmtBkkDate.format(d);
  }

  function formatTickMark(time, tickMarkType) {
    const d = new Date(time * 1000);
    if (tickMarkType <= 2) return fmtBkkDate.format(d);
    return fmtBkkTime.format(d);
  }

  function fmtPrice(p) {
    if (p == null || !isFinite(p)) return "--";
    const a = Math.abs(p);
    if (a >= 1000) return p.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (a >= 10) return p.toFixed(2);
    if (a >= 1) return p.toFixed(3).replace(/0$/, "");
    return p.toFixed(4);
  }

  function fmtVol(v) {
    if (!v || !isFinite(v)) return "0";
    if (v >= 1e9) return (v / 1e9).toFixed(2) + "B";
    if (v >= 1e6) return (v / 1e6).toFixed(2) + "M";
    if (v >= 1e3) return (v / 1e3).toFixed(1) + "K";
    return String(Math.round(v));
  }

  function showToast(msg, ms) {
    const el = $("tv-toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, ms || 2600);
  }

  function uid() {
    return "d_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  // ---------- Persistence ----------
  function loadStorage() {
    try {
      const raw = localStorage.getItem(LS_DRAWINGS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") state.drawingsBySymbol = parsed;
      }
    } catch {}
    try {
      const raw = localStorage.getItem(LS_SNAPSHOTS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) state.snapshots = parsed;
      }
    } catch {}
    try {
      const raw = localStorage.getItem(LS_PREFS);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && p.symbol && SYM_MAP[p.symbol]) state.symbol = p.symbol;
        if (p && p.tf) state.tf = p.tf;
        if (p && p.chartType) state.chartType = p.chartType;
        if (p && p.indicators) state.indicators = Object.assign({}, state.indicators, p.indicators);
      }
    } catch {}
  }

  function saveDrawings() {
    try {
      localStorage.setItem(LS_DRAWINGS, JSON.stringify(state.drawingsBySymbol));
      state.lastSavedStr = fmtBkkTime.format(new Date());
      updateSaveBadge();
    } catch (e) {
      showToast("Could not save to localStorage (quota full)");
    }
  }

  function saveSnapshots() {
    try {
      localStorage.setItem(LS_SNAPSHOTS, JSON.stringify(state.snapshots));
    } catch {}
  }

  function savePrefs() {
    try {
      localStorage.setItem(LS_PREFS, JSON.stringify({
        symbol: state.symbol,
        tf: state.tf,
        chartType: state.chartType,
        indicators: state.indicators
      }));
    } catch {}
  }

  function getDrawings() {
    if (!state.drawingsBySymbol[state.symbol]) state.drawingsBySymbol[state.symbol] = [];
    return state.drawingsBySymbol[state.symbol];
  }

  function pushUndo() {
    const snap = JSON.stringify(getDrawings());
    state.undoStack.push(snap);
    if (state.undoStack.length > 50) state.undoStack.shift();
    state.redoStack = [];
  }

  function updateSaveBadge() {
    const cnt = getDrawings().length;
    $("draw-count-pill").textContent = String(cnt);
    $("save-status-txt").textContent = state.lastSavedStr ? "Saved " + state.lastSavedStr : "Saved";
    const info = $("save-modal-info");
    if (info) {
      const totalAll = Object.values(state.drawingsBySymbol).reduce((a, b) => a + (Array.isArray(b) ? b.length : 0), 0);
      info.textContent = "Auto-saved in this browser · " + cnt + " drawing(s) on " + state.symbol + " (" + totalAll + " total across all symbols).";
    }
  }

  // ---------- URL Share Parsing ----------
  function b64UrlEncode(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function b64UrlDecode(b64) {
    const norm = b64.replace(/-/g, "+").replace(/_/g, "/");
    const pad = norm.length % 4 ? "=".repeat(4 - (norm.length % 4)) : "";
    const bin = atob(norm + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function applyQueryParams() {
    const params = new URLSearchParams(location.search);
    const sym = (params.get("sym") || "").toUpperCase();
    if (sym && SYM_MAP[sym]) state.symbol = sym;
    const tf = params.get("tf");
    if (tf && ["5m", "15m", "1h", "4h", "1d"].includes(tf)) state.tf = tf;
    const tvPayload = params.get("tv");
    if (tvPayload) {
      try {
        const obj = JSON.parse(b64UrlDecode(tvPayload));
        if (obj && obj.s && SYM_MAP[obj.s]) state.symbol = obj.s;
        if (obj && obj.tf && ["5m", "15m", "1h", "4h", "1d"].includes(obj.tf)) state.tf = obj.tf;
        if (obj && Array.isArray(obj.d)) {
          const existing = state.drawingsBySymbol[state.symbol] || [];
          const byId = new Set(existing.map((x) => x.id));
          obj.d.forEach((d) => {
            if (!d.id || !byId.has(d.id)) existing.push(d);
          });
          state.drawingsBySymbol[state.symbol] = existing;
          saveDrawings();
          showToast("Loaded shared drawings for " + state.symbol);
        }
      } catch {}
    }
  }

  // ---------- Chart Init ----------
  function initCharts() {
    const container = $("tv-chart");
    chart = LightweightCharts.createChart(container, {
      layout: {
        background: { type: "solid", color: "#0b0c0e" },
        textColor: "#9aa2b1",
        fontFamily: "'IBM Plex Mono', ui-monospace, Menlo, monospace",
        fontSize: 11
      },
      grid: {
        vertLines: { color: "rgba(38, 41, 48, 0.55)" },
        horzLines: { color: "rgba(38, 41, 48, 0.55)" }
      },
      crosshair: {
        mode: LightweightCharts.CrosshairMode.Normal,
        vertLine: { color: "rgba(255, 159, 28, 0.45)", labelBackgroundColor: "#262930" },
        horzLine: { color: "rgba(255, 159, 28, 0.45)", labelBackgroundColor: "#262930" }
      },
      rightPriceScale: {
        borderColor: "#262930",
        scaleMargins: { top: 0.08, bottom: 0.2 },
        minimumWidth: isMobileLayout() ? 64 : 58,
        autoScale: true
      },
      timeScale: {
        borderColor: "#262930",
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 8,
        tickMarkFormatter: formatTickMark
      },
      localization: {
        timeFormatter: (t) => formatBkkFromSec(t, true) + " ICT"
      },
      handleScroll: { mouseWheel: true, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: true },
      handleScale: {
        axisPressedMouseMove: { time: true, price: true },
        axisDoubleClickReset: { time: true, price: true },
        mouseWheel: true,
        pinch: true
      }
    });

    chart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
      renderOverlay();
      if (rsiChart && !syncingRange && range) {
        syncingRange = true;
        try { rsiChart.timeScale().setVisibleLogicalRange(range); } catch {}
        syncingRange = false;
      }
    });

    chart.subscribeCrosshairMove((param) => {
      updateLegend(param);
    });

    const ro = new ResizeObserver(() => {
      resizeCharts();
      renderOverlay();
    });
    ro.observe($("chart-wrap"));
    window.addEventListener("resize", () => { resizeCharts(); layoutOverlay(); renderOverlay(); });
  }

  function ensureRsiChart() {
    if (rsiChart) return;
    const container = $("tv-rsi");
    rsiChart = LightweightCharts.createChart(container, {
      layout: {
        background: { type: "solid", color: "#0b0c0e" },
        textColor: "#9aa2b1",
        fontFamily: "'IBM Plex Mono', ui-monospace, Menlo, monospace",
        fontSize: 10
      },
      grid: {
        vertLines: { color: "rgba(38, 41, 48, 0.45)" },
        horzLines: { color: "rgba(38, 41, 48, 0.45)" }
      },
      rightPriceScale: {
        borderColor: "#262930",
        scaleMargins: { top: 0.1, bottom: 0.1 }
      },
      timeScale: {
        borderColor: "#262930",
        visible: false,
        rightOffset: 8
      },
      crosshair: { mode: LightweightCharts.CrosshairMode.Normal }
    });
    rsiSeries = rsiChart.addLineSeries({
      color: "#ff9f1c",
      lineWidth: 1.5,
      priceLineVisible: false,
      lastValueVisible: true
    });
    rsiSeries.createPriceLine({ price: 70, color: "rgba(255,77,77,0.45)", lineWidth: 1, lineStyle: 2, axisLabelVisible: true, title: "" });
    rsiSeries.createPriceLine({ price: 30, color: "rgba(25,224,122,0.45)", lineWidth: 1, lineStyle: 2, axisLabelVisible: true, title: "" });

    rsiChart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
      if (chart && !syncingRange && range) {
        syncingRange = true;
        try { chart.timeScale().setVisibleLogicalRange(range); } catch {}
        syncingRange = false;
      }
    });
  }

  function isMobileLayout() {
    return window.innerWidth <= 768 || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  }

  // ---------- Price axis scaling ----------
  // manualPriceRange holds the visible price range (top/bottom of the plot) while the
  // user has scaled the right price axis by touch. Lightweight Charts v4 has no
  // priceScale().setVisibleRange, so a manual range is applied through the series'
  // autoscaleInfoProvider with zero scale margins (autoScale stays true).
  const priceAxis = {
    manualRange: null,   // { top, bottom } visible prices while touch-scaled
    providerSeries: null,
    drag: null,
    lastTap: 0,
    lastTapX: 0,
    lastTapY: 0,
    watchUntil: 0,
    watching: false,
    lastSig: ""
  };
  const DEFAULT_SCALE_MARGINS = { top: 0.08, bottom: 0.2 };

  function plotSize() {
    if (!chart) return null;
    const el = $("tv-chart");
    const r = el.getBoundingClientRect();
    let psW = 0, tsH = 0;
    try { psW = chart.priceScale("right").width() || 0; } catch {}
    try { tsH = chart.timeScale().height() || 0; } catch {}
    return { rect: r, psW, tsH, plotW: Math.max(0, r.width - psW), plotH: Math.max(0, r.height - tsH) };
  }

  // Keep the drawing overlay exactly over the plot area so the right price axis
  // and the bottom time axis stay directly draggable even while a drawing tool is active.
  function layoutOverlay() {
    const svg = $("draw-overlay");
    const ps = plotSize();
    if (!svg || !ps) return;
    const wrap = $("chart-wrap").getBoundingClientRect();
    const left = ps.rect.left - wrap.left;
    const top = ps.rect.top - wrap.top;
    svg.style.left = left + "px";
    svg.style.top = top + "px";
    svg.style.right = "auto";
    svg.style.bottom = "auto";
    svg.style.width = ps.plotW + "px";
    svg.style.height = ps.plotH + "px";
  }

  function visiblePriceRange() {
    const ps = plotSize();
    if (!ps || !mainSeries || ps.plotH <= 0) return null;
    const top = mainSeries.coordinateToPrice(0);
    const bottom = mainSeries.coordinateToPrice(ps.plotH);
    if (top === null || bottom === null || !isFinite(top) || !isFinite(bottom)) return null;
    return { top: Number(top), bottom: Number(bottom) };
  }

  function priceScaleIsAuto() {
    if (!chart) return true;
    if (priceAxis.manualRange) return false;
    try { return chart.priceScale("right").options().autoScale !== false; } catch { return true; }
  }

  function updateAutoButton() {
    const btn = $("btn-auto-scale");
    if (!btn) return;
    const auto = priceScaleIsAuto();
    btn.classList.toggle("is-auto", auto);
    btn.classList.toggle("is-manual", !auto);
    btn.setAttribute("aria-pressed", auto ? "true" : "false");
  }

  function applyManualRange(range) {
    if (!chart || !mainSeries || !range) return;
    priceAxis.manualRange = { top: range.top, bottom: range.bottom };
    const series = mainSeries;
    try {
      chart.priceScale("right").applyOptions({ autoScale: true, scaleMargins: { top: 0, bottom: 0 } });
      series.applyOptions({
        autoscaleInfoProvider: () => {
          const m = priceAxis.manualRange;
          if (!m) return null;
          return { priceRange: { minValue: Math.min(m.top, m.bottom), maxValue: Math.max(m.top, m.bottom) } };
        }
      });
      priceAxis.providerSeries = series;
    } catch {}
    updateAutoButton();
  }

  function clearManualProvider() {
    const series = priceAxis.providerSeries;
    priceAxis.manualRange = null;
    priceAxis.providerSeries = null;
    if (series) {
      // Lightweight Charts ignores `undefined` here, so restore the default
      // behaviour with a pass-through provider instead.
      try { series.applyOptions({ autoscaleInfoProvider: (original) => original() }); } catch {}
    }
  }

  function resetPriceScaleAuto() {
    if (!chart) return;
    clearManualProvider();
    try {
      chart.priceScale("right").applyOptions({ autoScale: true, scaleMargins: DEFAULT_SCALE_MARGINS });
    } catch {}
    requestAnimationFrame(() => {
      renderOverlay();
      updateAutoButton();
    });
    renderOverlay();
    updateAutoButton();
  }

  // Watch the vertical price scale: subscribeVisibleLogicalRangeChange does not fire
  // when only the price axis is scaled, so poll priceToCoordinate while the user
  // interacts with the chart and re-render drawings whenever the mapping changes.
  function scaleSignature() {
    const ps = plotSize();
    if (!ps || !mainSeries) return "";
    const a = mainSeries.priceToCoordinate(0);
    const b = mainSeries.priceToCoordinate(1);
    const c = mainSeries.coordinateToPrice(ps.plotH / 2);
    return [a, b, c, ps.plotW, ps.plotH, ps.psW, ps.tsH].map((v) => (v === null ? "n" : Number(v).toFixed(3))).join("|");
  }

  function scaleWatchTick() {
    const sig = scaleSignature();
    if (sig !== priceAxis.lastSig) {
      priceAxis.lastSig = sig;
      layoutOverlay();
      renderOverlay();
      updateAutoButton();
    }
    if (performance.now() < priceAxis.watchUntil || priceAxis.drag) {
      requestAnimationFrame(scaleWatchTick);
    } else {
      priceAxis.watching = false;
      // final sync after the interaction settles
      layoutOverlay();
      renderOverlay();
      updateAutoButton();
    }
  }

  function kickScaleWatch(ms) {
    priceAxis.watchUntil = Math.max(priceAxis.watchUntil, performance.now() + (ms || 700));
    if (!priceAxis.watching) {
      priceAxis.watching = true;
      requestAnimationFrame(scaleWatchTick);
    }
  }

  function axisHit(clientX, clientY) {
    const ps = plotSize();
    if (!ps) return null;
    const x = clientX - ps.rect.left;
    const y = clientY - ps.rect.top;
    if (x >= ps.plotW && x <= ps.rect.width && y >= 0 && y <= ps.plotH) return { x, y, ps };
    return null;
  }

  function setupPriceAxis() {
    const wrap = $("chart-wrap");
    if (!wrap) return;

    // Any interaction may change the vertical scale (mouse axis drag, wheel, pinch, touch).
    ["pointerdown", "pointermove", "wheel", "touchstart", "touchmove", "dblclick"].forEach((type) => {
      wrap.addEventListener(type, () => kickScaleWatch(type === "pointermove" || type === "touchmove" ? 400 : 900), { capture: true, passive: true });
    });
    ["pointerup", "pointercancel", "touchend", "touchcancel"].forEach((type) => {
      window.addEventListener(type, () => kickScaleWatch(700), { capture: true, passive: true });
    });

    // Touch / pen drag on the right price axis (native axis touch scaling does not
    // respond reliably on mobile). Mouse drags are left to Lightweight Charts.
    wrap.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") return;
      const hit = axisHit(e.clientX, e.clientY);
      if (!hit) return;
      const range = visiblePriceRange();
      if (!range || !(range.top > range.bottom)) return;
      e.preventDefault();
      e.stopPropagation();
      priceAxis.drag = {
        id: e.pointerId,
        startY: hit.y,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startFromBottom: hit.ps.plotH - hit.y,
        plotH: hit.ps.plotH,
        range,
        moved: false
      };
      try { wrap.setPointerCapture(e.pointerId); } catch {}
      kickScaleWatch(900);
    }, { capture: true });

    wrap.addEventListener("pointermove", (e) => {
      const d = priceAxis.drag;
      if (!d || e.pointerId !== d.id) return;
      e.preventDefault();
      e.stopPropagation();
      const ps = plotSize();
      if (!ps) return;
      const y = e.clientY - ps.rect.top;
      if (!d.moved && Math.abs(e.clientY - d.startClientY) < 3 && Math.abs(e.clientX - d.startClientX) < 3) return;
      d.moved = true;
      // Same scaling curve Lightweight Charts uses for mouse drags on the price axis.
      const h = d.plotH;
      const cur = Math.max(0, h - y);
      let factor = (d.startFromBottom + 0.2 * (h - 1)) / (cur + 0.2 * (h - 1));
      factor = Math.max(factor, 0.1);
      const mid = (d.range.top + d.range.bottom) / 2;
      const half = (d.range.top - d.range.bottom) / 2 * factor;
      applyManualRange({ top: mid + half, bottom: mid - half });
      layoutOverlay();
      renderOverlay();
    }, { capture: true });

    // Lightweight Charts also receives the raw touch events on the axis canvas and,
    // once a manual range is applied, its own touch handling switches autoScale off,
    // which would override the manual range. Keep those touch events away from the
    // chart while a touch drag on the right price axis is in progress.
    const blockAxisTouch = (e) => {
      const t = e.touches && e.touches[0] ? e.touches[0] : (e.changedTouches && e.changedTouches[0]);
      const onAxis = t ? !!axisHit(t.clientX, t.clientY) : false;
      if (e.type === "touchstart") priceAxis.blockTouch = onAxis && e.touches.length === 1;
      if (!priceAxis.blockTouch) return;
      e.stopPropagation();
      if (e.cancelable) e.preventDefault();
      if (e.type === "touchend" || e.type === "touchcancel") priceAxis.blockTouch = false;
    };
    ["touchstart", "touchmove", "touchend", "touchcancel"].forEach((type) => {
      wrap.addEventListener(type, blockAxisTouch, { capture: true, passive: false });
    });

    const endTouchDrag = (e) => {
      const d = priceAxis.drag;
      if (!d || e.pointerId !== d.id) return;
      priceAxis.drag = null;
      try { wrap.releasePointerCapture(e.pointerId); } catch {}
      if (!d.moved && e.type === "pointerup") {
        const now = performance.now();
        if (now - priceAxis.lastTap < 350 && Math.abs(e.clientX - priceAxis.lastTapX) < 30 && Math.abs(e.clientY - priceAxis.lastTapY) < 30) {
          priceAxis.lastTap = 0;
          resetPriceScaleAuto();
        } else {
          priceAxis.lastTap = now;
          priceAxis.lastTapX = e.clientX;
          priceAxis.lastTapY = e.clientY;
        }
      }
      kickScaleWatch(700);
      updateAutoButton();
    };
    wrap.addEventListener("pointerup", endTouchDrag, { capture: true });
    wrap.addEventListener("pointercancel", endTouchDrag, { capture: true });

    // Double-click on the right price axis restores auto-scale (native reset handles
    // mouse scaling; this also clears a touch-applied manual range).
    wrap.addEventListener("dblclick", (e) => {
      if (!axisHit(e.clientX, e.clientY)) return;
      if (priceAxis.manualRange) resetPriceScaleAuto();
      else {
        try { chart.priceScale("right").applyOptions({ autoScale: true, scaleMargins: DEFAULT_SCALE_MARGINS }); } catch {}
      }
      kickScaleWatch(700);
    }, { capture: true });

    const autoBtn = $("btn-auto-scale");
    if (autoBtn) autoBtn.addEventListener("click", () => resetPriceScaleAuto());
  }

  function resizeCharts() {
    const wrap = $("chart-wrap");
    if (chart && wrap) {
      const r = wrap.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) chart.applyOptions({ width: Math.floor(r.width), height: Math.floor(r.height) });
    }
    const rWrap = $("rsi-wrap");
    if (rsiChart && rWrap && !rWrap.hidden) {
      const r = rWrap.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) rsiChart.applyOptions({ width: Math.floor(r.width), height: Math.floor(r.height) });
    }
  }

  // ---------- Data Fetching ----------
  async function loadThaiCache() {
    if (state.thaiCache) return state.thaiCache;
    try {
      const res = await fetch(CANDLE_JSON + "?t=" + Math.floor(Date.now() / 60000));
      if (!res.ok) throw new Error("HTTP " + res.status);
      state.thaiCache = await res.json();
    } catch (e) {
      state.thaiCache = null;
      showToast("Failed to load thai-candles.json");
    }
    return state.thaiCache;
  }

  async function hlPost(body) {
    const res = await fetch(HL_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error("HL HTTP " + res.status);
    return res.json();
  }

  async function ensureHlMeta() {
    if (Object.keys(state.hlCoins).length > 0) return;
    try {
      const [xyz, main] = await Promise.all([
        hlPost({ type: "metaAndAssetCtxs", dex: "xyz" }),
        hlPost({ type: "metaAndAssetCtxs" })
      ]);
      const ingest = (payload) => {
        if (!Array.isArray(payload) || !payload[0]) return;
        const uni = payload[0].universe || [];
        const ctxs = payload[1] || [];
        uni.forEach((u, i) => {
          const coin = u.name;
          const sym = coin.includes(":") ? coin.split(":")[1] : coin;
          if (!u.isDelisted) {
            state.hlCoins[sym] = coin;
            if (ctxs[i]) state.hlCtxs[sym] = ctxs[i];
          }
        });
      };
      ingest(xyz);
      ingest(main);
    } catch (e) {
      // fallback: direct coin names
    }
  }

  function parseCachedCandles(rawRows) {
    if (!Array.isArray(rawRows)) return [];
    const seen = new Set();
    const out = [];
    for (let i = 0; i < rawRows.length; i++) {
      const r = rawRows[i];
      if (!Array.isArray(r) || r.length < 5) continue;
      const t = Math.floor(r[0] / 1000);
      const o = Number(r[1]), h = Number(r[2]), l = Number(r[3]), c = Number(r[4]), v = Number(r[5]) || 0;
      if (!isFinite(t) || !isFinite(o) || !isFinite(h) || !isFinite(l) || !isFinite(c)) continue;
      if (seen.has(t)) continue;
      seen.add(t);
      out.push({ time: t, open: o, high: h, low: l, close: c, volume: v });
    }
    out.sort((a, b) => a.time - b.time);
    return out;
  }

  function aggregate4hFrom1h(candles1h) {
    if (!candles1h.length) return [];
    const buckets = new Map();
    const step = 4 * 3600;
    for (const c of candles1h) {
      const bt = Math.floor(c.time / step) * step;
      const cur = buckets.get(bt);
      if (!cur) {
        buckets.set(bt, { time: bt, open: c.open, high: c.high, low: c.low, close: c.close, volume: c.volume });
      } else {
        cur.high = Math.max(cur.high, c.high);
        cur.low = Math.min(cur.low, c.low);
        cur.close = c.close;
        cur.volume += c.volume;
      }
    }
    return Array.from(buckets.values()).sort((a, b) => a.time - b.time);
  }

  async function fetchCnbcQuote(sym) {
    const info = CASH[sym];
    if (!info || !info.cnbc) return null;
    try {
      const url = CNBC_URL + "?symbols=" + encodeURIComponent(info.cnbc) + "&requestMethod=itv&noform=1&partnerId=2&fund=1&exthrs=1&output=json";
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = await res.json();
      let q = (((data || {}).FormattedQuoteResult) || {}).FormattedQuote;
      if (Array.isArray(q)) q = q[0];
      if (!q || !q.last) return null;
      const last = parseFloat(String(q.last).replace(/,/g, ""));
      const chg = parseFloat(String(q.change || "0").replace(/,/g, ""));
      const pct = parseFloat(String(q.change_pct || "0").replace(/[%,+]/g, ""));
      const open = parseFloat(String(q.open || "").replace(/,/g, ""));
      const high = parseFloat(String(q.high || "").replace(/,/g, ""));
      const low = parseFloat(String(q.low || "").replace(/,/g, ""));
      return { last, chg, pct, open, high, low };
    } catch {
      return null;
    }
  }

  function updateTfAvailability(sym) {
    const btns = document.querySelectorAll("#tf-group .tv-tf-btn");
    const isCash = !!CASH[sym];
    const cacheSym = isCash && state.thaiCache && state.thaiCache.symbols ? state.thaiCache.symbols[sym] : null;
    btns.forEach((b) => {
      const tf = b.dataset.tf;
      b.classList.toggle("is-on", tf === state.tf);
      let empty = false;
      if (isCash && cacheSym) {
        const ser = cacheSym.series || {};
        if (tf === "4h") {
          empty = !ser["1h"] || (ser["1h"].candles || []).length < 4;
        } else {
          empty = !ser[tf] || (ser[tf].candles || []).length < 2;
        }
      }
      b.classList.toggle("is-empty", empty);
      b.title = empty ? "No " + tf + " data in cache" : tf + " timeframe";
    });
  }

  async function loadSymbolData(sym, tf, autoFallback) {
    if (chart && (priceAxis.manualRange || sym !== state.symbol || tf !== state.tf)) {
      const hadManual = !!priceAxis.manualRange;
      clearManualProvider();
      if (hadManual) {
        try { chart.priceScale("right").applyOptions({ autoScale: true, scaleMargins: DEFAULT_SCALE_MARGINS }); } catch {}
      }
    }
    state.symbol = sym;
    state.tf = tf;
    state.selectedId = null;
    state.draft = null;
    state.undoStack = [];
    state.redoStack = [];
    updateDrawBanner();
    updateStyleBar();
    updateHeaderMeta();
    updateQuickPills();
    updateSaveBadge();
    savePrefs();

    const isCash = !!CASH[sym];
    let candles = [];
    state.liveQuoteNote = "";

    if (isCash) {
      const cache = await loadThaiCache();
      const entry = cache && cache.symbols ? cache.symbols[sym] : null;
      const ser = (entry && entry.series) || {};
      const getFor = (iv) => {
        if (iv === "4h") return aggregate4hFrom1h(parseCachedCandles(ser["1h"] && ser["1h"].candles));
        return parseCachedCandles(ser[iv] && ser[iv].candles);
      };
      candles = getFor(tf);
      if (candles.length < 2 && autoFallback) {
        for (const alt of ["1h", "15m", "1d", "5m"]) {
          const cAlt = getFor(alt);
          if (cAlt.length >= 2) {
            state.tf = alt;
            candles = cAlt;
            showToast(sym + " lacks " + tf + " history — switched to " + alt);
            break;
          }
        }
      } else if (candles.length < 2) {
        showToast("No " + tf + " candles available for " + sym);
      }

      const updStr = cache && cache.updated_at ? fmtBkkFull.format(new Date(cache.updated_at)) + " ICT" : "cached";
      state.sourceNote = "Yahoo Finance · " + updStr + (state.tf === "4h" ? " (4h agg from 1h)" : "");
      updateSourceBadge();
      updateTfAvailability(sym);

      // Async CNBC live quote refresh
      fetchCnbcQuote(sym).then((q) => {
        if (state.symbol !== sym || !q || !isFinite(q.last) || q.last <= 0) return;
        const lastBar = state.candles.length ? state.candles[state.candles.length - 1] : null;
        const prevBar = state.candles.length > 1 ? state.candles[state.candles.length - 2] : lastBar;
        const hasChg = isFinite(q.chg) && isFinite(q.pct) && (q.chg !== 0 || q.pct !== 0);
        const chg = hasChg ? q.chg : (lastBar && prevBar ? q.last - prevBar.close : null);
        const pct = hasChg ? q.pct : (lastBar && prevBar && prevBar.close ? ((q.last - prevBar.close) / prevBar.close) * 100 : null);
        const hasOhl = isFinite(q.open) && q.open > 0 && isFinite(q.high) && q.high > 0 && isFinite(q.low) && q.low > 0;
        const o = hasOhl ? q.open : (lastBar ? lastBar.open : null);
        const h = hasOhl ? q.high : (lastBar ? lastBar.high : null);
        const l = hasOhl ? q.low : (lastBar ? lastBar.low : null);
        renderPriceHeader(q.last, chg, pct, o, h, l);
        state.liveQuoteNote = "CNBC live quote";
        updateSourceBadge();
      });
    } else {
      await ensureHlMeta();
      const coin = state.hlCoins[sym] || (GROUPS.stocks.some((x) => x[0] === sym) || GROUPS.indices.some((x) => x[0] === sym) ? "xyz:" + sym : sym);
      const tfMs = { "5m": 5 * 60e3, "15m": 15 * 60e3, "1h": 3600e3, "4h": 4 * 3600e3, "1d": 86400e3 }[tf] || 3600e3;
      const barsWant = tf === "1d" ? 300 : 240;
      const end = Date.now();
      const start = end - tfMs * barsWant;
      try {
        const rows = await hlPost({
          type: "candleSnapshot",
          req: { coin, interval: tf, startTime: start, endTime: end }
        });
        const seen = new Set();
        (rows || []).forEach((r) => {
          const t = Math.floor(Number(r.t) / 1000);
          if (seen.has(t)) return;
          seen.add(t);
          candles.push({
            time: t,
            open: Number(r.o),
            high: Number(r.h),
            low: Number(r.l),
            close: Number(r.c),
            volume: Number(r.v) || 0
          });
        });
        candles.sort((a, b) => a.time - b.time);
        state.sourceNote = "Hyperliquid 24/7 live · " + coin;
      } catch (e) {
        state.sourceNote = "Hyperliquid feed unavailable";
        showToast("Could not load Hyperliquid candles for " + sym);
      }
      updateSourceBadge();
      updateTfAvailability(sym);
    }

    state.candles = candles;
    renderSeries();
    if (candles.length) {
      const last = candles[candles.length - 1];
      const prev = candles.length > 1 ? candles[candles.length - 2] : last;
      const ctx = state.hlCtxs[sym];
      const refPrev = !isCash && ctx && ctx.prevDayPx ? Number(ctx.prevDayPx) : prev.close;
      const chg = last.close - refPrev;
      const pct = refPrev ? (chg / refPrev) * 100 : 0;
      renderPriceHeader(last.close, chg, pct, last.open, last.high, last.low);
      updateLegend(null);
    } else {
      renderPriceHeader(null, null, null, null, null, null);
    }
    requestAnimationFrame(() => {
      resizeCharts();
      renderOverlay();
    });
  }

  function updateHeaderMeta() {
    const info = SYM_MAP[state.symbol] || { code: state.symbol, name: state.symbol };
    $("sym-code").textContent = info.code;
    $("sym-name").textContent = info.name;
  }

  function updateSourceBadge() {
    const parts = [state.sourceNote];
    if (state.liveQuoteNote) parts.push(state.liveQuoteNote);
    $("source-badge").textContent = parts.filter(Boolean).join(" · ");
  }

  function renderPriceHeader(last, chg, pct, o, h, l) {
    $("hdr-price").textContent = fmtPrice(last);
    const chgEl = $("hdr-chg");
    if (chg != null && isFinite(chg) && pct != null && isFinite(pct)) {
      const sign = chg >= 0 ? "+" : "";
      chgEl.textContent = sign + fmtPrice(chg) + " (" + sign + pct.toFixed(2) + "%)";
      chgEl.className = "tv-chg " + (chg >= 0 ? "up" : "dn");
    } else {
      chgEl.textContent = "--";
      chgEl.className = "tv-chg";
    }
    const ohl = $("hdr-ohl");
    if (o != null && isFinite(o) && h != null && isFinite(h) && l != null && isFinite(l)) {
      ohl.textContent = "O " + fmtPrice(o) + "  H " + fmtPrice(h) + "  L " + fmtPrice(l);
    } else {
      ohl.textContent = "";
    }
  }

  // ---------- Series & Indicators ----------
  function computeHeikinAshi(candles) {
    const out = [];
    for (let i = 0; i < candles.length; i++) {
      const c = candles[i];
      const haClose = (c.open + c.high + c.low + c.close) / 4;
      const haOpen = i === 0 ? (c.open + c.close) / 2 : (out[i - 1].open + out[i - 1].close) / 2;
      const haHigh = Math.max(c.high, haOpen, haClose);
      const haLow = Math.min(c.low, haOpen, haClose);
      out.push({ time: c.time, open: haOpen, high: haHigh, low: haLow, close: haClose });
    }
    return out;
  }

  function computeEMA(candles, period) {
    if (candles.length < period) return [];
    const k = 2 / (period + 1);
    let ema = 0;
    for (let i = 0; i < period; i++) ema += candles[i].close;
    ema /= period;
    const out = [{ time: candles[period - 1].time, value: ema }];
    for (let i = period; i < candles.length; i++) {
      ema = candles[i].close * k + ema * (1 - k);
      out.push({ time: candles[i].time, value: ema });
    }
    return out;
  }

  function computeSMA(candles, period) {
    if (candles.length < period) return [];
    const out = [];
    let sum = 0;
    for (let i = 0; i < candles.length; i++) {
      sum += candles[i].close;
      if (i >= period) sum -= candles[i - period].close;
      if (i >= period - 1) out.push({ time: candles[i].time, value: sum / period });
    }
    return out;
  }

  function computeBB(candles, period, mult) {
    if (candles.length < period) return { upper: [], mid: [], lower: [] };
    const upper = [], mid = [], lower = [];
    for (let i = period - 1; i < candles.length; i++) {
      let sum = 0;
      for (let j = i - period + 1; j <= i; j++) sum += candles[j].close;
      const mean = sum / period;
      let sq = 0;
      for (let j = i - period + 1; j <= i; j++) {
        const d = candles[j].close - mean;
        sq += d * d;
      }
      const std = Math.sqrt(sq / period);
      const t = candles[i].time;
      mid.push({ time: t, value: mean });
      upper.push({ time: t, value: mean + mult * std });
      lower.push({ time: t, value: mean - mult * std });
    }
    return { upper, mid, lower };
  }

  function computeVWAP(candles) {
    let pv = 0, vSum = 0;
    const out = [];
    for (const c of candles) {
      const typ = (c.high + c.low + c.close) / 3;
      const vol = c.volume > 0 ? c.volume : 1;
      pv += typ * vol;
      vSum += vol;
      out.push({ time: c.time, value: pv / vSum });
    }
    return out;
  }

  function computeRSI(candles, period) {
    if (candles.length <= period) return [];
    let gains = 0, losses = 0;
    for (let i = 1; i <= period; i++) {
      const diff = candles[i].close - candles[i - 1].close;
      if (diff >= 0) gains += diff; else losses -= diff;
    }
    let avgG = gains / period;
    let avgL = losses / period;
    const out = [];
    const pushRsi = (t, ag, al) => {
      const rs = al === 0 ? 100 : ag / al;
      const val = al === 0 ? 100 : 100 - 100 / (1 + rs);
      out.push({ time: t, value: val });
    };
    pushRsi(candles[period].time, avgG, avgL);
    for (let i = period + 1; i < candles.length; i++) {
      const diff = candles[i].close - candles[i - 1].close;
      const g = diff > 0 ? diff : 0;
      const l = diff < 0 ? -diff : 0;
      avgG = (avgG * (period - 1) + g) / period;
      avgL = (avgL * (period - 1) + l) / period;
      pushRsi(candles[i].time, avgG, avgL);
    }
    return out;
  }

  function clearAllSeries() {
    if (mainSeries) { try { chart.removeSeries(mainSeries); } catch {} mainSeries = null; }
    if (volSeries) { try { chart.removeSeries(volSeries); } catch {} volSeries = null; }
    Object.values(indSeries).forEach((s) => { try { chart.removeSeries(s); } catch {} });
    indSeries = {};
  }

  function renderSeries() {
    // Series are rebuilt here; keep a touch-applied manual price range across
    // chart-type / indicator changes (symbol or timeframe changes reset it).
    let keepManual = priceAxis.manualRange;
    if (!keepManual && chart && mainSeries) {
      let nativeManual = false;
      try { nativeManual = chart.priceScale("right").options().autoScale === false; } catch {}
      if (nativeManual) keepManual = visiblePriceRange();
    }
    priceAxis.manualRange = null;
    priceAxis.providerSeries = null;
    clearAllSeries();
    const candles = state.candles;

    if (state.chartType === "candles" || state.chartType === "heikin") {
      mainSeries = chart.addCandlestickSeries({
        upColor: "#19e07a",
        downColor: "#ff4d4d",
        borderUpColor: "#19e07a",
        borderDownColor: "#ff4d4d",
        wickUpColor: "#19e07a",
        wickDownColor: "#ff4d4d"
      });
      const data = state.chartType === "heikin" ? computeHeikinAshi(candles) : candles;
      mainSeries.setData(data);
    } else if (state.chartType === "line") {
      mainSeries = chart.addLineSeries({ color: "#ff9f1c", lineWidth: 2 });
      mainSeries.setData(candles.map((c) => ({ time: c.time, value: c.close })));
    } else {
      mainSeries = chart.addAreaSeries({
        lineColor: "#ff9f1c",
        topColor: "rgba(255, 159, 28, 0.30)",
        bottomColor: "rgba(255, 159, 28, 0.02)",
        lineWidth: 2
      });
      mainSeries.setData(candles.map((c) => ({ time: c.time, value: c.close })));
    }

    if (state.indicators.vol) {
      volSeries = chart.addHistogramSeries({
        priceFormat: { type: "volume" },
        priceScaleId: "",
        lastValueVisible: false,
        priceLineVisible: false
      });
      volSeries.priceScale().applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
      volSeries.setData(candles.map((c) => ({
        time: c.time,
        value: c.volume || 0,
        color: c.close >= c.open ? "rgba(25, 224, 122, 0.32)" : "rgba(255, 77, 77, 0.32)"
      })));
    }

    const addLine = (key, data, color, lineStyle) => {
      if (!data.length) return;
      const s = chart.addLineSeries({
        color, lineWidth: 1.5, lineStyle: lineStyle || 0,
        priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false
      });
      s.setData(data);
      indSeries[key] = s;
    };

    if (state.indicators.ema9) addLine("ema9", computeEMA(candles, 9), "#38bdf8");
    if (state.indicators.ema21) addLine("ema21", computeEMA(candles, 21), "#ff9f1c");
    if (state.indicators.ema50) addLine("ema50", computeEMA(candles, 50), "#c084fc");
    if (state.indicators.ema200) addLine("ema200", computeEMA(candles, 200), "#f472b6");
    if (state.indicators.sma20) addLine("sma20", computeSMA(candles, 20), "#22d3ee", 2);
    if (state.indicators.sma50) addLine("sma50", computeSMA(candles, 50), "#a3e635", 2);
    if (state.indicators.vwap) addLine("vwap", computeVWAP(candles), "#ffe93b", 0);
    if (state.indicators.bb) {
      const bb = computeBB(candles, 20, 2);
      addLine("bbU", bb.upper, "rgba(56, 189, 248, 0.7)", 2);
      addLine("bbM", bb.mid, "rgba(148, 163, 184, 0.6)", 1);
      addLine("bbL", bb.lower, "rgba(56, 189, 248, 0.7)", 2);
    }

    // RSI pane
    const rsiWrap = $("rsi-wrap");
    if (state.indicators.rsi) {
      rsiWrap.hidden = false;
      ensureRsiChart();
      const rsiData = computeRSI(candles, 14);
      rsiSeries.setData(rsiData);
      $("rsi-val").textContent = rsiData.length ? rsiData[rsiData.length - 1].value.toFixed(1) : "--";
      requestAnimationFrame(() => {
        resizeCharts();
        const r = chart.timeScale().getVisibleLogicalRange();
        if (r && rsiChart) {
          syncingRange = true;
          try { rsiChart.timeScale().setVisibleLogicalRange(r); } catch {}
          syncingRange = false;
        }
      });
    } else {
      rsiWrap.hidden = true;
      requestAnimationFrame(resizeCharts);
    }

    chart.timeScale().fitContent();
    if (keepManual && mainSeries) applyManualRange(keepManual);
    updateAutoButton();
  }

  function updateLegend(param) {
    const el = $("ohlcv-legend");
    if (!state.candles.length) { el.innerHTML = ""; return; }
    let bar = state.candles[state.candles.length - 1];
    if (param && param.time) {
      const found = state.candles.find((c) => c.time === param.time);
      if (found) bar = found;
    }
    const cls = bar.close >= bar.open ? "up" : "dn";
    el.innerHTML =
      "<b>" + state.symbol + "</b> " + state.tf +
      " · O <span class='" + cls + "'>" + fmtPrice(bar.open) + "</span>" +
      " H <span class='" + cls + "'>" + fmtPrice(bar.high) + "</span>" +
      " L <span class='" + cls + "'>" + fmtPrice(bar.low) + "</span>" +
      " C <span class='" + cls + "'>" + fmtPrice(bar.close) + "</span>" +
      (bar.volume ? " · V <b>" + fmtVol(bar.volume) + "</b>" : "");
  }

  // ---------- Coordinate Math (Data <-> Pixel) ----------
  function medianBarStep() {
    const c = state.candles;
    if (c.length < 2) return 3600;
    const diffs = [];
    const n = Math.min(c.length - 1, 30);
    for (let i = c.length - n; i < c.length; i++) {
      const d = c[i].time - c[i - 1].time;
      if (d > 0) diffs.push(d);
    }
    diffs.sort((a, b) => a - b);
    return diffs.length ? diffs[Math.floor(diffs.length / 2)] : 3600;
  }

  function timeToLogical(t) {
    const c = state.candles;
    if (!c.length) return 0;
    if (t <= c[0].time) {
      const step = medianBarStep();
      return (t - c[0].time) / step;
    }
    if (t >= c[c.length - 1].time) {
      const step = medianBarStep();
      return (c.length - 1) + (t - c[c.length - 1].time) / step;
    }
    let lo = 0, hi = c.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (c[mid].time === t) return mid;
      if (c[mid].time < t) lo = mid + 1; else hi = mid - 1;
    }
    const i0 = Math.max(0, hi);
    const i1 = Math.min(c.length - 1, lo);
    const span = c[i1].time - c[i0].time;
    return span > 0 ? i0 + (t - c[i0].time) / span : i0;
  }

  function timeToX(t) {
    if (!chart) return null;
    const ts = chart.timeScale();
    const direct = ts.timeToCoordinate(t);
    if (direct !== null && isFinite(direct)) return direct;
    const logical = timeToLogical(t);
    const viaLog = ts.logicalToCoordinate(logical);
    return viaLog !== null && isFinite(viaLog) ? viaLog : null;
  }

  function xToTime(x) {
    if (!chart || !state.candles.length) return Math.floor(Date.now() / 1000);
    const ts = chart.timeScale();
    const direct = ts.coordinateToTime(x);
    if (direct !== null && isFinite(direct)) return Number(direct);
    const log = ts.coordinateToLogical(x);
    if (log === null || !isFinite(log)) return state.candles[state.candles.length - 1].time;
    const c = state.candles;
    const step = medianBarStep();
    if (log <= 0) return Math.round(c[0].time + log * step);
    if (log >= c.length - 1) return Math.round(c[c.length - 1].time + (log - (c.length - 1)) * step);
    const i0 = Math.floor(log);
    const frac = log - i0;
    return Math.round(c[i0].time + frac * (c[i0 + 1].time - c[i0].time));
  }

  function priceToY(p) {
    if (!mainSeries) return null;
    const y = mainSeries.priceToCoordinate(p);
    return y !== null && isFinite(y) ? y : null;
  }

  function yToPrice(y) {
    if (!mainSeries) return 0;
    const p = mainSeries.coordinateToPrice(y);
    return p !== null && isFinite(p) ? Number(p) : 0;
  }

  function snapPoint(x, y) {
    let time = xToTime(x);
    let price = yToPrice(y);
    if (state.magnet && state.candles.length) {
      const idx = Math.max(0, Math.min(state.candles.length - 1, Math.round(timeToLogical(time))));
      const bar = state.candles[idx];
      if (bar) {
        const candidates = [bar.open, bar.high, bar.low, bar.close];
        let best = price, bestDist = Infinity;
        for (const cp of candidates) {
          const cy = priceToY(cp);
          if (cy !== null) {
            const d = Math.abs(cy - y);
            if (d < bestDist) { bestDist = d; best = cp; }
          }
        }
        if (bestDist <= 36) {
          time = bar.time;
          price = best;
        }
      }
    }
    return { time, price };
  }

  function dashArray(dash) {
    if (dash === "dashed") return "6 4";
    if (dash === "dotted") return "2 3";
    return "";
  }

  // ---------- SVG Overlay Renderer ----------
  function svgEl(tag, attrs, text) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null && v !== "") el.setAttribute(k, String(v));
      }
    }
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function renderOneDrawing(svg, d, w, h, isSelected, isPreview) {
    const g = svgEl("g", { "data-id": d.id, opacity: isPreview ? "0.85" : "1" });
    const color = d.color || "#ff9f1c";
    const sw = d.width || 2;
    const da = dashArray(d.dash);
    const pts = d.points || [];
    const px = pts.map((p) => ({ x: timeToX(p.time), y: priceToY(p.price), time: p.time, price: p.price }));
    const plotW = Math.max(40, w - 62);

    const addHandle = (pt, idx) => {
      if (!isSelected || isPreview) return;
      g.appendChild(svgEl("circle", {
        cx: pt.x, cy: pt.y, r: 5.5,
        fill: "#0b0c0e", stroke: color, "stroke-width": 2,
        class: "tv-handle", "data-drag": "handle", "data-id": d.id, "data-pt": idx
      }));
    };

    if (d.type === "trend" || d.type === "ray") {
      if (px.length < 2 || px[0].x === null || px[1].x === null || px[0].y === null || px[1].y === null) return;
      let x2 = px[1].x, y2 = px[1].y;
      if (d.type === "ray") {
        const dx = px[1].x - px[0].x;
        const dy = px[1].y - px[0].y;
        if (Math.abs(dx) > 0.01) {
          const targetX = dx > 0 ? plotW : 0;
          const t = (targetX - px[0].x) / dx;
          if (t > 1) { x2 = targetX; y2 = px[0].y + dy * t; }
        }
      }
      g.appendChild(svgEl("line", {
        x1: px[0].x, y1: px[0].y, x2, y2,
        stroke: color, "stroke-width": sw, "stroke-dasharray": da
      }));
      if (!isPreview) {
        g.appendChild(svgEl("line", {
          x1: px[0].x, y1: px[0].y, x2, y2,
          stroke: "transparent", "stroke-width": 14, class: "tv-hit", "data-drag": "body", "data-id": d.id
        }));
      }
      addHandle(px[0], 0);
      addHandle(px[1], 1);
    } else if (d.type === "hline" || d.type === "hray") {
      if (px.length < 1 || px[0].y === null) return;
      const y = px[0].y;
      const x1 = d.type === "hray" && px[0].x !== null ? px[0].x : 0;
      g.appendChild(svgEl("line", {
        x1, y1: y, x2: plotW, y2: y,
        stroke: color, "stroke-width": sw, "stroke-dasharray": da
      }));
      // Price tag on right edge
      const label = fmtPrice(px[0].price);
      const tagW = Math.max(46, label.length * 7 + 10);
      g.appendChild(svgEl("rect", {
        x: Math.max(0, plotW - tagW), y: y - 9, width: tagW, height: 18, rx: 3, fill: color
      }));
      g.appendChild(svgEl("text", {
        x: Math.max(0, plotW - tagW) + tagW / 2, y: y + 3.5,
        fill: "#000", "font-size": 10.5, "font-weight": 700, "font-family": "IBM Plex Mono, monospace",
        "text-anchor": "middle"
      }, label));
      if (!isPreview) {
        g.appendChild(svgEl("line", {
          x1, y1: y, x2: plotW, y2: y,
          stroke: "transparent", "stroke-width": 14, class: "tv-hit", "data-drag": "body", "data-id": d.id
        }));
      }
      if (px[0].x !== null) addHandle(px[0], 0);
    } else if (d.type === "vline") {
      if (px.length < 1 || px[0].x === null) return;
      const x = px[0].x;
      const plotH = Math.max(40, h - 26);
      g.appendChild(svgEl("line", {
        x1: x, y1: 0, x2: x, y2: plotH,
        stroke: color, "stroke-width": sw, "stroke-dasharray": da
      }));
      const lbl = formatBkkFromSec(px[0].time, true);
      const tw = lbl.length * 6.5 + 10;
      g.appendChild(svgEl("rect", {
        x: Math.max(2, Math.min(plotW - tw, x - tw / 2)), y: plotH - 19, width: tw, height: 18, rx: 3, fill: color
      }));
      g.appendChild(svgEl("text", {
        x: Math.max(2, Math.min(plotW - tw, x - tw / 2)) + tw / 2, y: plotH - 6.5,
        fill: "#000", "font-size": 10, "font-weight": 700, "font-family": "IBM Plex Mono, monospace",
        "text-anchor": "middle"
      }, lbl));
      if (!isPreview) {
        g.appendChild(svgEl("line", {
          x1: x, y1: 0, x2: x, y2: plotH,
          stroke: "transparent", "stroke-width": 14, class: "tv-hit", "data-drag": "body", "data-id": d.id
        }));
      }
      if (px[0].y !== null) addHandle(px[0], 0);
    } else if (d.type === "channel") {
      if (px.length < 2 || px[0].x === null || px[1].x === null || px[0].y === null || px[1].y === null) return;
      const p0 = px[0], p1 = px[1];
      let dy = 0;
      if (px.length >= 3 && px[2].y !== null && px[2].x !== null) {
        const dx = p1.x - p0.x;
        const baseY = Math.abs(dx) > 0.01 ? p0.y + ((px[2].x - p0.x) / dx) * (p1.y - p0.y) : p0.y;
        dy = px[2].y - baseY;
      }
      const p0b = { x: p0.x, y: p0.y + dy };
      const p1b = { x: p1.x, y: p1.y + dy };
      const polyPts = p0.x + "," + p0.y + " " + p1.x + "," + p1.y + " " + p1b.x + "," + p1b.y + " " + p0b.x + "," + p0b.y;
      g.appendChild(svgEl("polygon", {
        points: polyPts, fill: color, "fill-opacity": "0.13", "pointer-events": "none"
      }));
      g.appendChild(svgEl("line", { x1: p0.x, y1: p0.y, x2: p1.x, y2: p1.y, stroke: color, "stroke-width": sw, "stroke-dasharray": da }));
      g.appendChild(svgEl("line", { x1: p0b.x, y1: p0b.y, x2: p1b.x, y2: p1b.y, stroke: color, "stroke-width": sw, "stroke-dasharray": da }));
      g.appendChild(svgEl("line", {
        x1: p0.x, y1: p0.y + dy / 2, x2: p1.x, y2: p1.y + dy / 2,
        stroke: color, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: "0.7"
      }));
      addHandle(p0, 0);
      addHandle(p1, 1);
      if (px[2] && px[2].x !== null && px[2].y !== null) addHandle(px[2], 2);
    } else if (d.type === "fib") {
      if (px.length < 2 || px[0].x === null || px[1].x === null || px[0].y === null || px[1].y === null) return;
      const xL = Math.min(px[0].x, px[1].x);
      const xR = Math.max(px[0].x, px[1].x);
      const spanX = Math.max(40, xR - xL);
      const pHigh = pts[0].price;
      const pLow = pts[1].price;
      const diff = pHigh - pLow;
      const ys = FIB_LEVELS.map((lv) => priceToY(pHigh - diff * lv));
      for (let i = 0; i < FIB_LEVELS.length - 1; i++) {
        if (ys[i] === null || ys[i + 1] === null) continue;
        const top = Math.min(ys[i], ys[i + 1]);
        const hh = Math.abs(ys[i + 1] - ys[i]);
        g.appendChild(svgEl("rect", {
          x: xL, y: top, width: spanX, height: hh,
          fill: FIB_COLORS[i], "fill-opacity": "0.08", "pointer-events": "none"
        }));
      }
      FIB_LEVELS.forEach((lv, i) => {
        const y = ys[i];
        if (y === null) return;
        const pr = pHigh - diff * lv;
        const lc = FIB_COLORS[i];
        g.appendChild(svgEl("line", {
          x1: xL, y1: y, x2: xL + spanX, y2: y,
          stroke: lc, "stroke-width": lv === 0.5 || lv === 0.618 ? 1.5 : 1,
          "stroke-dasharray": lv === 0 || lv === 1 ? "" : "4 3"
        }));
        g.appendChild(svgEl("text", {
          x: xL + 4, y: y - 3, fill: lc, "font-size": 10, "font-weight": 600,
          "font-family": "IBM Plex Mono, monospace"
        }, (lv * 100).toFixed(1).replace(/\.0$/, "") + "% (" + fmtPrice(pr) + ")"));
      });
      g.appendChild(svgEl("line", {
        x1: px[0].x, y1: px[0].y, x2: px[1].x, y2: px[1].y,
        stroke: color, "stroke-width": 1, "stroke-dasharray": "3 3", opacity: "0.7"
      }));
      if (!isPreview) {
        g.appendChild(svgEl("line", {
          x1: px[0].x, y1: px[0].y, x2: px[1].x, y2: px[1].y,
          stroke: "transparent", "stroke-width": 14, class: "tv-hit", "data-drag": "body", "data-id": d.id
        }));
      }
      addHandle(px[0], 0);
      addHandle(px[1], 1);
    } else if (d.type === "rect" || d.type === "measure") {
      if (px.length < 2 || px[0].x === null || px[1].x === null || px[0].y === null || px[1].y === null) return;
      const x = Math.min(px[0].x, px[1].x);
      const y = Math.min(px[0].y, px[1].y);
      const rw = Math.max(2, Math.abs(px[1].x - px[0].x));
      const rh = Math.max(2, Math.abs(px[1].y - px[0].y));
      const isUp = pts[1].price >= pts[0].price;
      const mColor = d.type === "measure" ? (isUp ? "#19e07a" : "#ff4d4d") : color;
      g.appendChild(svgEl("rect", {
        x, y, width: rw, height: rh,
        fill: mColor, "fill-opacity": d.type === "measure" ? "0.14" : "0.16",
        stroke: mColor, "stroke-width": sw, "stroke-dasharray": d.type === "measure" ? "4 3" : da,
        "pointer-events": "none"
      }));
      if (!isPreview) {
        g.appendChild(svgEl("rect", {
          x, y, width: rw, height: rh,
          fill: "none", stroke: "transparent", "stroke-width": 12,
          class: "tv-hit", "data-drag": "body", "data-id": d.id
        }));
      }
      if (d.type === "measure") {
        const dp = pts[1].price - pts[0].price;
        const pct = pts[0].price ? (dp / pts[0].price) * 100 : 0;
        const bars = Math.abs(Math.round(timeToLogical(pts[1].time) - timeToLogical(pts[0].time)));
        const txt = (dp >= 0 ? "+" : "") + fmtPrice(dp) + " (" + (pct >= 0 ? "+" : "") + pct.toFixed(2) + "%) · " + bars + " bars";
        const bw = txt.length * 6.5 + 14;
        const bx = Math.max(4, Math.min(plotW - bw, x + rw / 2 - bw / 2));
        const by = y > 26 ? y - 22 : y + rh + 4;
        g.appendChild(svgEl("rect", { x: bx, y: by, width: bw, height: 18, rx: 3, fill: mColor }));
        g.appendChild(svgEl("text", {
          x: bx + bw / 2, y: by + 12.5, fill: "#000", "font-size": 10.5, "font-weight": 700,
          "font-family": "IBM Plex Mono, monospace", "text-anchor": "middle"
        }, txt));
      }
      addHandle(px[0], 0);
      addHandle(px[1], 1);
    } else if (d.type === "text") {
      if (px.length < 1 || px[0].x === null || px[0].y === null) return;
      const txt = d.text || "Note";
      const tw = Math.max(36, txt.length * 7.2 + 14);
      g.appendChild(svgEl("rect", {
        x: px[0].x, y: px[0].y - 20, width: tw, height: 20, rx: 4,
        fill: "#14161a", stroke: color, "stroke-width": 1.5,
        class: isPreview ? "" : "tv-hit-fill", "data-drag": "body", "data-id": d.id
      }));
      g.appendChild(svgEl("text", {
        x: px[0].x + 7, y: px[0].y - 6.5, fill: color, "font-size": 11.5, "font-weight": 600,
        "font-family": "IBM Plex Mono, monospace",
        class: isPreview ? "" : "tv-hit-fill", "data-drag": "body", "data-id": d.id
      }, txt));
      addHandle(px[0], 0);
    }

    svg.appendChild(g);
  }

  function renderOverlay() {
    const svg = $("draw-overlay");
    if (!svg || !chart || !mainSeries) return;
    layoutOverlay();
    const rect = svg.getBoundingClientRect();
    const w = rect.width || 0;
    const h = rect.height || 0;
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.innerHTML = "";
    if (w === 0 || h === 0) return;

    const list = getDrawings();
    list.forEach((d) => {
      renderOneDrawing(svg, d, w, h, d.id === state.selectedId, false);
    });

    if (state.draft && state.hoverPt) {
      const preview = {
        id: "__preview__",
        type: state.draft.type,
        color: state.style.color,
        width: state.style.width,
        dash: state.style.dash,
        points: state.draft.points.concat([state.hoverPt])
      };
      renderOneDrawing(svg, preview, w, h, false, true);
    }
  }

  // ---------- Drawing Interaction ----------
  function setTool(tool) {
    state.tool = tool;
    state.draft = null;
    state.hoverPt = null;
    if (tool !== "cursor") state.selectedId = null;
    document.querySelectorAll("#draw-toolbar .tv-tool[data-tool]").forEach((b) => {
      b.classList.toggle("is-on", b.dataset.tool === tool);
    });
    $("draw-overlay").classList.toggle("is-drawing", tool !== "cursor");
    updateStyleBar();
    updateDrawBanner();
    renderOverlay();
  }

  function updateDrawBanner() {
    const banner = $("draw-banner");
    const txt = $("draw-banner-text");
    if (state.tool === "cursor") {
      banner.hidden = true;
      return;
    }
    const need = TOOL_POINTS[state.tool] || 1;
    const have = state.draft ? state.draft.points.length : 0;
    const label = TOOL_LABELS[state.tool] || state.tool;
    txt.textContent = label + ": click/tap point " + (have + 1) + " of " + need + (state.magnet ? " (Magnet ON)" : "");
    banner.hidden = false;
  }

  function updateStyleBar() {
    const bar = $("style-bar");
    const delBtn = $("style-del");
    const sel = state.selectedId ? getDrawings().find((d) => d.id === state.selectedId) : null;
    const show = state.tool !== "cursor" || !!sel;
    bar.hidden = !show;
    delBtn.hidden = !sel;
    const activeStyle = sel ? { color: sel.color, width: sel.width, dash: sel.dash } : state.style;
    document.querySelectorAll("#style-colors .tv-swatch").forEach((b) => {
      b.classList.toggle("is-on", b.dataset.color === activeStyle.color);
    });
    document.querySelectorAll("#style-widths button").forEach((b) => {
      b.classList.toggle("is-on", Number(b.dataset.width) === Number(activeStyle.width));
    });
    document.querySelectorAll("#style-dashes button").forEach((b) => {
      b.classList.toggle("is-on", b.dataset.dash === activeStyle.dash);
    });
  }

  function overlayCoords(e) {
    const r = $("draw-overlay").getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function setupOverlayEvents() {
    const svg = $("draw-overlay");

    svg.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const { x, y } = overlayCoords(e);

      if (state.tool !== "cursor") {
        e.preventDefault();
        e.stopPropagation();
        const pt = snapPoint(x, y);
        const need = TOOL_POINTS[state.tool] || 1;
        if (state.tool === "text") {
          state.pendingTextPt = pt;
          $("text-note-input").value = "";
          $("modal-text").hidden = false;
          setTimeout(() => $("text-note-input").focus(), 30);
          return;
        }
        if (!state.draft) {
          state.draft = { type: state.tool, points: [pt] };
        } else {
          state.draft.points.push(pt);
        }
        if (state.draft.points.length >= need) {
          pushUndo();
          const created = {
            id: uid(),
            type: state.draft.type,
            points: state.draft.points.slice(0, need),
            color: state.style.color,
            width: state.style.width,
            dash: state.style.dash
          };
          getDrawings().push(created);
          state.selectedId = created.id;
          state.draft = null;
          state.hoverPt = null;
          saveDrawings();
          setTool("cursor");
        } else {
          updateDrawBanner();
          renderOverlay();
        }
        return;
      }

      // Cursor mode: check if user clicked a drawing handle or body
      const target = e.target;
      const dragType = target && target.getAttribute ? target.getAttribute("data-drag") : null;
      const drawId = target && target.getAttribute ? target.getAttribute("data-id") : null;
      if (dragType && drawId) {
        e.preventDefault();
        e.stopPropagation();
        state.selectedId = drawId;
        updateStyleBar();
        renderOverlay();
        if (state.locked) {
          showToast("Drawings are locked");
          return;
        }
        const d = getDrawings().find((item) => item.id === drawId);
        if (!d) return;
        pushUndo();
        const ptIdx = dragType === "handle" ? Number(target.getAttribute("data-pt")) : -1;
        state.drag = {
          type: dragType,
          id: drawId,
          ptIdx,
          startX: x,
          startY: y,
          origPx: d.points.map((p) => ({ x: timeToX(p.time), y: priceToY(p.price) }))
        };
        svg.setPointerCapture(e.pointerId);
      }
    });

    svg.addEventListener("pointermove", (e) => {
      const { x, y } = overlayCoords(e);
      if (state.tool !== "cursor" && state.draft) {
        state.hoverPt = snapPoint(x, y);
        renderOverlay();
        return;
      }
      if (state.drag) {
        e.preventDefault();
        const d = getDrawings().find((item) => item.id === state.drag.id);
        if (!d) return;
        if (state.drag.type === "handle") {
          d.points[state.drag.ptIdx] = snapPoint(x, y);
        } else if (state.drag.type === "body") {
          const dx = x - state.drag.startX;
          const dy = y - state.drag.startY;
          d.points = state.drag.origPx.map((op) => ({
            time: xToTime((op.x || 0) + dx),
            price: yToPrice((op.y || 0) + dy)
          }));
        }
        renderOverlay();
      }
    });

    const endDrag = () => {
      if (state.drag) {
        state.drag = null;
        saveDrawings();
      }
    };
    svg.addEventListener("pointerup", endDrag);
    svg.addEventListener("pointercancel", endDrag);

    // Deselect when clicking empty chart area in cursor mode
    $("tv-chart").addEventListener("pointerdown", () => {
      if (state.tool === "cursor" && state.selectedId) {
        state.selectedId = null;
        updateStyleBar();
        renderOverlay();
      }
    });
  }

  function deleteSelected() {
    if (!state.selectedId) return;
    if (state.locked) { showToast("Drawings are locked"); return; }
    const list = getDrawings();
    const idx = list.findIndex((d) => d.id === state.selectedId);
    if (idx >= 0) {
      pushUndo();
      list.splice(idx, 1);
      state.selectedId = null;
      saveDrawings();
      updateStyleBar();
      renderOverlay();
    }
  }

  function doUndo() {
    if (!state.undoStack.length) return;
    state.redoStack.push(JSON.stringify(getDrawings()));
    state.drawingsBySymbol[state.symbol] = JSON.parse(state.undoStack.pop());
    state.selectedId = null;
    saveDrawings();
    updateStyleBar();
    renderOverlay();
  }

  function doRedo() {
    if (!state.redoStack.length) return;
    state.undoStack.push(JSON.stringify(getDrawings()));
    state.drawingsBySymbol[state.symbol] = JSON.parse(state.redoStack.pop());
    state.selectedId = null;
    saveDrawings();
    updateStyleBar();
    renderOverlay();
  }

  // ---------- UI Builders & Modals ----------
  function updateQuickPills() {
    const wrap = $("quick-pills");
    wrap.innerHTML = "";
    QUICK_SYMS.forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tv-qpill" + (s === state.symbol ? " is-on" : "");
      btn.textContent = s;
      btn.addEventListener("click", () => loadSymbolData(s, state.tf, true));
      wrap.appendChild(btn);
    });
  }

  function renderSymbolList() {
    const q = ($("sym-search").value || "").trim().toLowerCase();
    const cat = state.symCat;
    const list = $("sym-list");
    list.innerHTML = "";

    const filtered = SYMBOLS.filter((item) => {
      if (cat === "thai" && item.group !== "thai") return false;
      if (cat === "fnb" && item.sub !== "fnb") return false;
      if (cat === "asia" && item.group !== "asia") return false;
      if (cat === "stocks" && item.group !== "stocks") return false;
      if (cat === "crypto" && item.group !== "crypto") return false;
      if (cat === "indices" && item.group !== "indices") return false;
      if (q && !item.code.toLowerCase().includes(q) && !item.name.toLowerCase().includes(q)) return false;
      return true;
    });

    filtered.forEach((item) => {
      const row = document.createElement("div");
      row.className = "tv-sym-row" + (item.code === state.symbol ? " is-active" : "");
      const cnt = (state.drawingsBySymbol[item.code] || []).length;
      row.innerHTML =
        "<div class='tv-sym-row-left'>" +
          "<span class='tv-sym-row-code'>" + item.code + "</span>" +
          "<span class='tv-sym-row-name'>" + item.name + "</span>" +
        "</div>" +
        "<div class='tv-sym-row-right'>" +
          (cnt > 0 ? "<span class='tv-sym-draw-badge'>● " + cnt + "</span>" : "") +
          "<span class='tv-sym-tag'>" + (item.isCash ? item.sub : "perp") + "</span>" +
        "</div>";
      row.addEventListener("click", () => {
        $("modal-symbols").hidden = true;
        loadSymbolData(item.code, state.tf, true);
      });
      list.appendChild(row);
    });
  }

  function renderSnapshots() {
    $("snap-count").textContent = String(state.snapshots.length);
    const list = $("snap-list");
    list.innerHTML = "";
    if (!state.snapshots.length) {
      list.innerHTML = "<div class='tv-snap-empty'>No saved snapshots yet. Name your current setup above and click Save Snapshot.</div>";
      return;
    }
    state.snapshots.forEach((snap) => {
      const item = document.createElement("div");
      item.className = "tv-snap-item";
      const dCount = Array.isArray(snap.drawings) ? snap.drawings.length : 0;
      item.innerHTML =
        "<div class='tv-snap-meta'>" +
          "<div class='tv-snap-title'></div>" +
          "<div class='tv-snap-sub'>" + snap.symbol + " · " + snap.tf + " · " + dCount + " lines · " + snap.savedAt + "</div>" +
        "</div>" +
        "<div class='tv-snap-btns'>" +
          "<button type='button' class='tv-btn tv-btn-sm tv-btn-amber' data-act='load'>Load</button>" +
          "<button type='button' class='tv-btn tv-btn-sm tv-btn-danger' data-act='del'>Del</button>" +
        "</div>";
      item.querySelector(".tv-snap-title").textContent = snap.name;
      item.querySelector("[data-act='load']").addEventListener("click", async () => {
        state.chartType = snap.chartType || "candles";
        $("sel-chart-type").value = state.chartType;
        if (snap.indicators) {
          state.indicators = Object.assign({}, state.indicators, snap.indicators);
          syncIndicatorCheckboxes();
        }
        state.drawingsBySymbol[snap.symbol] = JSON.parse(JSON.stringify(snap.drawings || []));
        saveDrawings();
        $("modal-save").hidden = true;
        await loadSymbolData(snap.symbol, snap.tf || "1h", false);
        showToast("Loaded snapshot: " + snap.name);
      });
      item.querySelector("[data-act='del']").addEventListener("click", () => {
        state.snapshots = state.snapshots.filter((s) => s.id !== snap.id);
        saveSnapshots();
        renderSnapshots();
      });
      list.appendChild(item);
    });
  }

  function exportJson() {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      drawingsBySymbol: state.drawingsBySymbol,
      snapshots: state.snapshots
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const day = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = "piyaster-tv-drawings-" + day + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Exported JSON drawings & snapshots");
  }

  function importJsonFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || ""));
        const mode = (document.querySelector("input[name='import-mode']:checked") || {}).value || "merge";
        const incomingDrawings = data.drawingsBySymbol || {};
        const incomingSnaps = Array.isArray(data.snapshots) ? data.snapshots : [];
        if (mode === "replace") {
          state.drawingsBySymbol = incomingDrawings;
          state.snapshots = incomingSnaps;
        } else {
          Object.entries(incomingDrawings).forEach(([sym, arr]) => {
            if (!Array.isArray(arr)) return;
            const cur = state.drawingsBySymbol[sym] || [];
            const seen = new Set(cur.map((d) => d.id));
            arr.forEach((d) => { if (!d.id || !seen.has(d.id)) cur.push(d); });
            state.drawingsBySymbol[sym] = cur;
          });
          const seenS = new Set(state.snapshots.map((s) => s.id));
          incomingSnaps.forEach((s) => { if (!s.id || !seenS.has(s.id)) state.snapshots.push(s); });
        }
        saveDrawings();
        saveSnapshots();
        renderSnapshots();
        renderOverlay();
        showToast("Imported drawings (" + mode + ")");
      } catch {
        showToast("Invalid JSON file");
      }
    };
    reader.readAsText(file);
  }

  async function copyShareLink() {
    const payload = { s: state.symbol, tf: state.tf, d: getDrawings() };
    const encoded = b64UrlEncode(JSON.stringify(payload));
    let baseUrl;
    try {
      baseUrl = window.top.location.origin + window.top.location.pathname;
    } catch {
      baseUrl = location.origin + location.pathname.replace(/tradingview\/.*$/, "");
    }
    const shareUrl = baseUrl + "#tradingview?tv=" + encoded;
    if (shareUrl.length > 4000) {
      showToast("Too many drawings for a URL (>4000 chars) — use Export JSON instead.", 4000);
      return;
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Share link copied to clipboard!");
    } catch {
      showToast("Share link ready (clipboard blocked in headless)");
    }
  }

  async function exportPng() {
    if (!chart) return;
    try {
      const mainCanvas = chart.takeScreenshot();
      const rsiVisible = !$("rsi-wrap").hidden && rsiChart;
      const rsiCanvas = rsiVisible ? rsiChart.takeScreenshot() : null;
      const hdrH = 38;
      const w = mainCanvas.width;
      const h = hdrH + mainCanvas.height + (rsiCanvas ? rsiCanvas.height : 0);

      const out = document.createElement("canvas");
      out.width = w;
      out.height = h;
      const ctx = out.getContext("2d");
      ctx.fillStyle = "#0b0c0e";
      ctx.fillRect(0, 0, w, h);

      // Header watermark
      ctx.fillStyle = "#14161a";
      ctx.fillRect(0, 0, w, hdrH);
      ctx.strokeStyle = "#262930";
      ctx.beginPath();
      ctx.moveTo(0, hdrH - 0.5);
      ctx.lineTo(w, hdrH - 0.5);
      ctx.stroke();

      ctx.fillStyle = "#ff9f1c";
      ctx.font = "bold 15px 'IBM Plex Mono', monospace";
      ctx.fillText(state.symbol + " · " + state.tf.toUpperCase(), 14, 24);

      const priceStr = $("hdr-price").textContent + "  " + $("hdr-chg").textContent;
      ctx.fillStyle = "#e8eaed";
      ctx.font = "13px 'IBM Plex Mono', monospace";
      ctx.fillText(priceStr, 175, 24);

      const stamp = fmtBkkFull.format(new Date()) + " ICT · Piyaster TradingView";
      ctx.fillStyle = "#8a919e";
      ctx.font = "11px 'IBM Plex Mono', monospace";
      ctx.textAlign = "right";
      ctx.fillText(stamp, w - 14, 23);
      ctx.textAlign = "left";

      ctx.drawImage(mainCanvas, 0, hdrH);

      // Bake SVG overlay onto canvas
      const svg = $("draw-overlay");
      const svgClone = svg.cloneNode(true);
      svgClone.setAttribute("width", String(mainCanvas.width));
      svgClone.setAttribute("height", String(mainCanvas.height));
      const svgStr = new XMLSerializer().serializeToString(svgClone);
      const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
      const svgUrl = URL.createObjectURL(svgBlob);
      await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, hdrH, mainCanvas.width, mainCanvas.height);
          URL.revokeObjectURL(svgUrl);
          resolve();
        };
        img.onerror = () => { URL.revokeObjectURL(svgUrl); resolve(); };
        img.src = svgUrl;
      });

      if (rsiCanvas) {
        ctx.drawImage(rsiCanvas, 0, hdrH + mainCanvas.height);
      }

      const dataUrl = out.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = state.symbol + "-" + state.tf + ".png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast("Exported " + state.symbol + "-" + state.tf + ".png");
    } catch (e) {
      showToast("PNG export failed: " + (e && e.message ? e.message : "error"));
    }
  }

  function syncIndicatorCheckboxes() {
    document.querySelectorAll("#ind-menu input[data-ind]").forEach((cb) => {
      cb.checked = !!state.indicators[cb.dataset.ind];
    });
  }

  // ---------- Wire Events ----------
  function bindUi() {
    // Symbol modal
    $("btn-symbol").addEventListener("click", () => {
      $("sym-search").value = "";
      renderSymbolList();
      $("modal-symbols").hidden = false;
      setTimeout(() => $("sym-search").focus(), 30);
    });
    $("sym-search").addEventListener("input", renderSymbolList);
    document.querySelectorAll("#sym-cats button").forEach((b) => {
      b.addEventListener("click", () => {
        state.symCat = b.dataset.cat;
        document.querySelectorAll("#sym-cats button").forEach((x) => x.classList.toggle("is-on", x === b));
        renderSymbolList();
      });
    });

    // Timeframes
    document.querySelectorAll("#tf-group .tv-tf-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const tf = b.dataset.tf;
        if (tf !== state.tf) loadSymbolData(state.symbol, tf, false);
      });
    });

    // Chart type
    $("sel-chart-type").value = state.chartType;
    $("sel-chart-type").addEventListener("change", (e) => {
      state.chartType = e.target.value;
      savePrefs();
      renderSeries();
      requestAnimationFrame(renderOverlay);
    });

    // Indicators dropdown
    syncIndicatorCheckboxes();
    $("btn-indicators").addEventListener("click", (e) => {
      e.stopPropagation();
      const menu = $("ind-menu");
      const open = menu.hidden;
      if (open) {
        const r = $("btn-indicators").getBoundingClientRect();
        menu.style.top = (r.bottom + 4) + "px";
        menu.style.left = Math.max(8, Math.min(window.innerWidth - 205, r.left)) + "px";
      }
      menu.hidden = !open;
      $("btn-indicators").setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#ind-dropdown")) $("ind-menu").hidden = true;
    });
    document.querySelectorAll("#ind-menu input[data-ind]").forEach((cb) => {
      cb.addEventListener("change", () => {
        state.indicators[cb.dataset.ind] = cb.checked;
        savePrefs();
        renderSeries();
        requestAnimationFrame(renderOverlay);
      });
    });

    // Fit button
    $("btn-fit").addEventListener("click", () => {
      if (chart) chart.timeScale().fitContent();
    });

    // Drawing tools
    document.querySelectorAll("#draw-toolbar .tv-tool[data-tool]").forEach((b) => {
      b.addEventListener("click", () => setTool(b.dataset.tool));
    });
    $("draw-banner-cancel").addEventListener("click", () => setTool("cursor"));

    $("btn-magnet").addEventListener("click", () => {
      state.magnet = !state.magnet;
      $("btn-magnet").classList.toggle("is-on", state.magnet);
      updateDrawBanner();
      showToast(state.magnet ? "Magnet Snap ON (OHLC)" : "Magnet Snap OFF", 1600);
    });

    $("btn-lock").addEventListener("click", () => {
      state.locked = !state.locked;
      $("btn-lock").classList.toggle("is-on", state.locked);
      showToast(state.locked ? "Drawings Locked" : "Drawings Unlocked", 1600);
    });

    $("btn-undo").addEventListener("click", doUndo);
    $("btn-redo").addEventListener("click", doRedo);
    $("btn-delete").addEventListener("click", deleteSelected);
    $("style-del").addEventListener("click", deleteSelected);

    $("btn-clear").addEventListener("click", () => {
      if (state.locked) { showToast("Drawings are locked"); return; }
      const list = getDrawings();
      if (!list.length) return;
      if (!confirm("Clear all " + list.length + " drawing(s) on " + state.symbol + "?")) return;
      pushUndo();
      state.drawingsBySymbol[state.symbol] = [];
      state.selectedId = null;
      saveDrawings();
      updateStyleBar();
      renderOverlay();
    });

    // Style bar
    document.querySelectorAll("#style-colors .tv-swatch").forEach((b) => {
      b.addEventListener("click", () => {
        state.style.color = b.dataset.color;
        if (state.selectedId) {
          const d = getDrawings().find((x) => x.id === state.selectedId);
          if (d) { pushUndo(); d.color = b.dataset.color; saveDrawings(); renderOverlay(); }
        }
        updateStyleBar();
      });
    });
    document.querySelectorAll("#style-widths button").forEach((b) => {
      b.addEventListener("click", () => {
        state.style.width = Number(b.dataset.width);
        if (state.selectedId) {
          const d = getDrawings().find((x) => x.id === state.selectedId);
          if (d) { pushUndo(); d.width = Number(b.dataset.width); saveDrawings(); renderOverlay(); }
        }
        updateStyleBar();
      });
    });
    document.querySelectorAll("#style-dashes button").forEach((b) => {
      b.addEventListener("click", () => {
        state.style.dash = b.dataset.dash;
        if (state.selectedId) {
          const d = getDrawings().find((x) => x.id === state.selectedId);
          if (d) { pushUndo(); d.dash = b.dataset.dash; saveDrawings(); renderOverlay(); }
        }
        updateStyleBar();
      });
    });

    // Text modal
    const commitText = () => {
      const val = ($("text-note-input").value || "").trim();
      $("modal-text").hidden = true;
      if (val && state.pendingTextPt) {
        pushUndo();
        const created = {
          id: uid(),
          type: "text",
          points: [state.pendingTextPt],
          text: val,
          color: state.style.color,
          width: state.style.width,
          dash: state.style.dash
        };
        getDrawings().push(created);
        state.selectedId = created.id;
        saveDrawings();
      }
      state.pendingTextPt = null;
      setTool("cursor");
    };
    $("btn-text-ok").addEventListener("click", commitText);
    $("text-note-input").addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); commitText(); }
    });

    // Save modal
    $("btn-save-modal").addEventListener("click", () => {
      updateSaveBadge();
      renderSnapshots();
      $("snap-name").value = state.symbol + " " + state.tf + " setup";
      $("modal-save").hidden = false;
    });
    $("btn-save-snap").addEventListener("click", () => {
      const name = ($("snap-name").value || "").trim() || (state.symbol + " " + state.tf);
      state.snapshots.unshift({
        id: uid(),
        name,
        savedAt: fmtBkkFull.format(new Date()) + " ICT",
        symbol: state.symbol,
        tf: state.tf,
        chartType: state.chartType,
        indicators: Object.assign({}, state.indicators),
        drawings: JSON.parse(JSON.stringify(getDrawings()))
      });
      saveSnapshots();
      renderSnapshots();
      showToast("Saved snapshot: " + name);
    });
    $("btn-export-json").addEventListener("click", exportJson);
    $("btn-import-json").addEventListener("click", () => $("file-import").click());
    $("file-import").addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) importJsonFile(e.target.files[0]);
      e.target.value = "";
    });
    $("btn-share-link").addEventListener("click", copyShareLink);
    $("btn-export-png").addEventListener("click", exportPng);

    // Close modals
    document.querySelectorAll("[data-close]").forEach((b) => {
      b.addEventListener("click", () => { $(b.dataset.close).hidden = true; });
    });
    document.querySelectorAll(".tv-modal-backdrop").forEach((bg) => {
      bg.addEventListener("click", (e) => { if (e.target === bg) bg.hidden = true; });
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        if (e.key === "Escape") {
          document.querySelectorAll(".tv-modal-backdrop").forEach((m) => { m.hidden = true; });
        }
        return;
      }
      if (e.key === "Escape") {
        document.querySelectorAll(".tv-modal-backdrop").forEach((m) => { m.hidden = true; });
        setTool("cursor");
      } else if ((e.key === "Delete" || e.key === "Backspace") && state.selectedId) {
        e.preventDefault();
        deleteSelected();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        doUndo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey))) {
        e.preventDefault();
        doRedo();
      } else if (e.key === "/") {
        e.preventDefault();
        $("btn-symbol").click();
      }
    });
  }

  // ---------- Boot ----------
  async function boot() {
    loadStorage();
    applyQueryParams();
    initCharts();
    bindUi();
    setupOverlayEvents();
    setupPriceAxis();
    await loadSymbolData(state.symbol, state.tf, true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
