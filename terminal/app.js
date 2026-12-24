/* Broke Terminal — Hyperliquid perps + CNBC cash quotes + Yahoo candles. */
(function () {
  "use strict";

  const HL = "https://api.hyperliquid.xyz/info";
  const WS_URL = "wss://api.hyperliquid.xyz/ws";
  const BSKY = "https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed";
  const CNBC = "https://quote.cnbc.com/quote-html-webservice/restQuote/symbolType/symbol";
  const NEWS_ACTORS = [
    "reuters.com", "cnbc.com", "marketwatch.com", "wsj.com",
    "apnews.com", "techcrunch.com", "businessinsider.com", "axios.com"
  ];

  const GROUPS = {
    stocks: [
      ["NVDA", "Nvidia"], ["AAPL", "Apple"], ["MSFT", "Microsoft"], ["GOOGL", "Alphabet"],
      ["AMZN", "Amazon"], ["META", "Meta"], ["TSLA", "Tesla"], ["ANT", "Anthropic"],
      ["SPCX", "SpaceX"], ["AMD", "AMD"], ["PLTR", "Palantir"], ["COIN", "Coinbase"],
      ["MU", "Micron"], ["AVGO", "Broadcom"]
    ],
    indices: [
      ["SP500", "S&P 500"], ["XYZ100", "XYZ100"], ["JP225", "Nikkei 225"], ["KR200", "KOSPI 200"],
      ["NIFTY", "Nifty 50"], ["PLATINUM", "Platinum"], ["GOLD", "Gold"], ["SILVER", "Silver"],
      ["COPPER", "Copper"], ["CL", "WTI Crude"], ["BRENTOIL", "Brent Crude"], ["NATGAS", "Nat Gas"],
      ["EUR", "Euro"]
    ],
    crypto: [
      ["BTC", "Bitcoin"], ["ETH", "Ether"], ["SOL", "Solana"], ["XRP", "XRP"],
      ["HYPE", "Hyperliquid"], ["ZEC", "Zcash"], ["DOGE", "Dogecoin"], ["BNB", "BNB"],
      ["ADA", "Cardano"], ["LINK", "Chainlink"], ["AVAX", "Avalanche"], ["SUI", "Sui"],
      ["NEAR", "NEAR"], ["LTC", "Litecoin"]
    ],
    thai: [
      ["SET", "SET", "index"], ["SET50", "SET50", "index"],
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
      ["SPALI", "Supalai", "tech"], ["SIRI", "Sansiri", "tech"],
      ["USDTHB", "USD/THB", "fx"]
    ],
    asia: [
      ["N225", "Nikkei 225", "index"], ["HSI", "Hang Seng", "index"], ["KOSPI", "KOSPI", "index"],
      ["KS200", "KOSPI 200", "index"], ["TWII", "TAIEX", "index"], ["STI", "Straits Times", "index"],
      ["SSEC", "Shanghai Comp", "index"], ["NSEI", "Nifty 50", "index"], ["KLSE", "KLCI", "index"],
      ["AXJO", "ASX 200", "index"], ["SET", "SET", "index"],
      ["SPX", "S&P 500", "index"], ["IXIC", "Nasdaq Comp", "index"], ["DJI", "Dow Jones", "index"],
      ["VIX", "VIX", "index"], ["US10Y", "US 10Y yield", "yield"], ["DXY", "US Dollar Index", "index"],
      ["USDTHB", "USD/THB", "fx"], ["SGDTHB", "SGD/THB", "fx"], ["CNYTHB", "CNY/THB", "fx"],
      ["EURTHB", "EUR/THB", "fx"], ["AUDTHB", "AUD/THB", "fx"], ["HKDTHB", "HKD/THB", "fx"],
      ["JPYTHB", "JPY/THB", "fx"]
    ]
  };

  const TAPE_EXTRA = [
    ["MSTR", "Strategy"], ["INTC", "Intel"], ["HOOD", "Robinhood"],
    ["ORCL", "Oracle"], ["NFLX", "Netflix"], ["TSM", "TSMC"],
    ["SNDK", "Sandisk"], ["MRVL", "Marvell"], ["CRWV", "CoreWeave"], ["RKLB", "Rocket Lab"]
  ];

  const CASH = {
    SET: { cnbc: ".SETI", yahoo: "^SET.BK", kind: "index", ccy: "THB", group: "thai" },
    SET50: { cnbc: ".SET50", yahoo: "^SET50.BK", kind: "index", ccy: "THB", group: "thai" },
    MALEE: { cnbc: "MALEE-TH", yahoo: "MALEE.BK", kind: "equity", ccy: "THB", group: "thai" },
    OSP: { cnbc: "OSP-TH", yahoo: "OSP.BK", kind: "equity", ccy: "THB", group: "thai" },
    SAPPE: { cnbc: "SAPPE-TH", yahoo: "SAPPE.BK", kind: "equity", ccy: "THB", group: "thai" },
    ICHI: { cnbc: "ICHI-TH", yahoo: "ICHI.BK", kind: "equity", ccy: "THB", group: "thai" },
    CBG: { cnbc: "CBG-TH", yahoo: "CBG.BK", kind: "equity", ccy: "THB", group: "thai" },
    HTC: { cnbc: "HTC-TH", yahoo: "HTC.BK", kind: "equity", ccy: "THB", group: "thai" },
    COCOCO: { cnbc: "COCOCO-TH", yahoo: "COCOCO.BK", kind: "equity", ccy: "THB", group: "thai" },
    PLUS: { cnbc: "PLUS-TH", yahoo: "PLUS.BK", kind: "equity", ccy: "THB", group: "thai" },
    SNNP: { cnbc: "SNNP-TH", yahoo: "SNNP.BK", kind: "equity", ccy: "THB", group: "thai" },
    KCG: { cnbc: "KCG-TH", yahoo: "KCG.BK", kind: "equity", ccy: "THB", group: "thai" },
    CPF: { cnbc: "CPF-TH", yahoo: "CPF.BK", kind: "equity", ccy: "THB", group: "thai" },
    TU: { cnbc: "TU-TH", yahoo: "TU.BK", kind: "equity", ccy: "THB", group: "thai" },
    TFG: { cnbc: "TFG-TH", yahoo: "TFG.BK", kind: "equity", ccy: "THB", group: "thai" },
    GFPT: { cnbc: "GFPT-TH", yahoo: "GFPT.BK", kind: "equity", ccy: "THB", group: "thai" },
    BTG: { cnbc: "BTG-TH", yahoo: "BTG.BK", kind: "equity", ccy: "THB", group: "thai" },
    MINT: { cnbc: "MINT-TH", yahoo: "MINT.BK", kind: "equity", ccy: "THB", group: "thai" },
    CENTEL: { cnbc: "CENTEL-TH", yahoo: "CENTEL.BK", kind: "equity", ccy: "THB", group: "thai" },
    M: { cnbc: "M-TH", yahoo: "M.BK", kind: "equity", ccy: "THB", group: "thai" },
    CPALL: { cnbc: "CPALL-TH", yahoo: "CPALL.BK", kind: "equity", ccy: "THB", group: "thai" },
    CPAXT: { cnbc: "CPAXT-TH", yahoo: "CPAXT.BK", kind: "equity", ccy: "THB", group: "thai" },
    CRC: { cnbc: "CRC-TH", yahoo: "CRC.BK", kind: "equity", ccy: "THB", group: "thai" },
    BJC: { cnbc: "BJC-TH", yahoo: "BJC.BK", kind: "equity", ccy: "THB", group: "thai" },
    HMPRO: { cnbc: "HMPRO-TH", yahoo: "HMPRO.BK", kind: "equity", ccy: "THB", group: "thai" },
    GLOBAL: { cnbc: "GLOBAL-TH", yahoo: "GLOBAL.BK", kind: "equity", ccy: "THB", group: "thai" },
    DOHOME: { cnbc: "DOHOME-TH", yahoo: "DOHOME.BK", kind: "equity", ccy: "THB", group: "thai" },
    KBANK: { cnbc: "KBANK-TH", yahoo: "KBANK.BK", kind: "equity", ccy: "THB", group: "thai" },
    SCB: { cnbc: "SCB-TH", yahoo: "SCB.BK", kind: "equity", ccy: "THB", group: "thai" },
    BBL: { cnbc: "BBL-TH", yahoo: "BBL.BK", kind: "equity", ccy: "THB", group: "thai" },
    KTB: { cnbc: "KTB-TH", yahoo: "KTB.BK", kind: "equity", ccy: "THB", group: "thai" },
    TTB: { cnbc: "TTB-TH", yahoo: "TTB.BK", kind: "equity", ccy: "THB", group: "thai" },
    TISCO: { cnbc: "TISCO-TH", yahoo: "TISCO.BK", kind: "equity", ccy: "THB", group: "thai" },
    KKP: { cnbc: "KKP-TH", yahoo: "KKP.BK", kind: "equity", ccy: "THB", group: "thai" },
    KTC: { cnbc: "KTC-TH", yahoo: "KTC.BK", kind: "equity", ccy: "THB", group: "thai" },
    MTC: { cnbc: "MTC-TH", yahoo: "MTC.BK", kind: "equity", ccy: "THB", group: "thai" },
    SAWAD: { cnbc: "SAWAD-TH", yahoo: "SAWAD.BK", kind: "equity", ccy: "THB", group: "thai" },
    TIDLOR: { cnbc: "TIDLOR-TH", yahoo: "TIDLOR.BK", kind: "equity", ccy: "THB", group: "thai" },
    PTT: { cnbc: "PTT-TH", yahoo: "PTT.BK", kind: "equity", ccy: "THB", group: "thai" },
    PTTEP: { cnbc: "PTTEP-TH", yahoo: "PTTEP.BK", kind: "equity", ccy: "THB", group: "thai" },
    PTTGC: { cnbc: "PTTGC-TH", yahoo: "PTTGC.BK", kind: "equity", ccy: "THB", group: "thai" },
    TOP: { cnbc: "TOP-TH", yahoo: "TOP.BK", kind: "equity", ccy: "THB", group: "thai" },
    OR: { cnbc: "OR-TH", yahoo: "OR.BK", kind: "equity", ccy: "THB", group: "thai" },
    GULF: { cnbc: "GULF-TH", yahoo: "GULF.BK", kind: "equity", ccy: "THB", group: "thai" },
    GPSC: { cnbc: "GPSC-TH", yahoo: "GPSC.BK", kind: "equity", ccy: "THB", group: "thai" },
    BGRIM: { cnbc: "BGRIM-TH", yahoo: "BGRIM.BK", kind: "equity", ccy: "THB", group: "thai" },
    EGCO: { cnbc: "EGCO-TH", yahoo: "EGCO.BK", kind: "equity", ccy: "THB", group: "thai" },
    RATCH: { cnbc: "RATCH-TH", yahoo: "RATCH.BK", kind: "equity", ccy: "THB", group: "thai" },
    IVL: { cnbc: "IVL-TH", yahoo: "IVL.BK", kind: "equity", ccy: "THB", group: "thai" },
    SCC: { cnbc: "SCC-TH", yahoo: "SCC.BK", kind: "equity", ccy: "THB", group: "thai" },
    SCGP: { cnbc: "SCGP-TH", yahoo: "SCGP.BK", kind: "equity", ccy: "THB", group: "thai" },
    BANPU: { cnbc: "BANPU-TH", yahoo: "BANPU.BK", kind: "equity", ccy: "THB", group: "thai" },
    DELTA: { cnbc: "DELTA-TH", yahoo: "DELTA.BK", kind: "equity", ccy: "THB", group: "thai" },
    HANA: { cnbc: "HANA-TH", yahoo: "HANA.BK", kind: "equity", ccy: "THB", group: "thai" },
    KCE: { cnbc: "KCE-TH", yahoo: "KCE.BK", kind: "equity", ccy: "THB", group: "thai" },
    ADVANC: { cnbc: "ADVANC-TH", yahoo: "ADVANC.BK", kind: "equity", ccy: "THB", group: "thai" },
    TRUE: { cnbc: "TRUE-TH", yahoo: "TRUE.BK", kind: "equity", ccy: "THB", group: "thai" },
    AOT: { cnbc: "AOT-TH", yahoo: "AOT.BK", kind: "equity", ccy: "THB", group: "thai" },
    BEM: { cnbc: "BEM-TH", yahoo: "BEM.BK", kind: "equity", ccy: "THB", group: "thai" },
    BTS: { cnbc: "BTS-TH", yahoo: "BTS.BK", kind: "equity", ccy: "THB", group: "thai" },
    BDMS: { cnbc: "BDMS-TH", yahoo: "BDMS.BK", kind: "equity", ccy: "THB", group: "thai" },
    BH: { cnbc: "BH-TH", yahoo: "BH.BK", kind: "equity", ccy: "THB", group: "thai" },
    BCH: { cnbc: "BCH-TH", yahoo: "BCH.BK", kind: "equity", ccy: "THB", group: "thai" },
    CHG: { cnbc: "CHG-TH", yahoo: "CHG.BK", kind: "equity", ccy: "THB", group: "thai" },
    WHA: { cnbc: "WHA-TH", yahoo: "WHA.BK", kind: "equity", ccy: "THB", group: "thai" },
    CPN: { cnbc: "CPN-TH", yahoo: "CPN.BK", kind: "equity", ccy: "THB", group: "thai" },
    LH: { cnbc: "LH-TH", yahoo: "LH.BK", kind: "equity", ccy: "THB", group: "thai" },
    SPALI: { cnbc: "SPALI-TH", yahoo: "SPALI.BK", kind: "equity", ccy: "THB", group: "thai" },
    SIRI: { cnbc: "SIRI-TH", yahoo: "SIRI.BK", kind: "equity", ccy: "THB", group: "thai" },
    N225: { cnbc: ".N225", yahoo: "^N225", kind: "index", ccy: "JPY", group: "asia" },
    HSI: { cnbc: ".HSI", yahoo: "^HSI", kind: "index", ccy: "HKD", group: "asia" },
    KOSPI: { cnbc: ".KS11", yahoo: "^KS11", kind: "index", ccy: "KRW", group: "asia" },
    KS200: { cnbc: ".KS200", yahoo: "^KS200", kind: "index", ccy: "KRW", group: "asia" },
    TWII: { cnbc: ".TWII", yahoo: "^TWII", kind: "index", ccy: "TWD", group: "asia" },
    STI: { cnbc: ".STI", yahoo: "^STI", kind: "index", ccy: "SGD", group: "asia" },
    SSEC: { cnbc: ".SSEC", yahoo: "000001.SS", kind: "index", ccy: "CNY", group: "asia" },
    NSEI: { cnbc: ".NSEI", yahoo: "^NSEI", kind: "index", ccy: "INR", group: "asia" },
    KLSE: { cnbc: ".KLSE", yahoo: "^KLSE", kind: "index", ccy: "MYR", group: "asia" },
    AXJO: { cnbc: ".AXJO", yahoo: "^AXJO", kind: "index", ccy: "AUD", group: "asia" },
    SPX: { cnbc: ".SPX", yahoo: "^GSPC", kind: "index", ccy: "USD", group: "asia" },
    IXIC: { cnbc: ".IXIC", yahoo: "^IXIC", kind: "index", ccy: "USD", group: "asia" },
    DJI: { cnbc: ".DJI", yahoo: "^DJI", kind: "index", ccy: "USD", group: "asia" },
    VIX: { cnbc: ".VIX", yahoo: "^VIX", kind: "index", ccy: "USD", group: "asia" },
    US10Y: { cnbc: "US10Y", yahoo: "^TNX", kind: "yield", ccy: "USD", group: "asia" },
    DXY: { cnbc: ".DXY", yahoo: "DX-Y.NYB", kind: "index", ccy: "USD", group: "asia" },
    USDTHB: { cnbc: "THB=", yahoo: "THB=X", kind: "fx", ccy: "THB", group: "asia" },
    SGDTHB: { cnbc: "SGDTHB=", yahoo: "SGDTHB=X", kind: "fx", ccy: "THB", group: "asia" },
    CNYTHB: { cnbc: "CNYTHB=", yahoo: "CNYTHB=X", kind: "fx", ccy: "THB", group: "asia" },
    EURTHB: { cnbc: "EURTHB=", yahoo: "EURTHB=X", kind: "fx", ccy: "THB", group: "asia" },
    AUDTHB: { cnbc: "AUDTHB=", yahoo: "AUDTHB=X", kind: "fx", ccy: "THB", group: "asia" },
    HKDTHB: { cnbc: "HKDTHB=", yahoo: "HKDTHB=X", kind: "fx", ccy: "THB", group: "asia" },
    JPYTHB: { cnbc: "JPYTHB=", yahoo: "JPYTHB=X", kind: "fx", ccy: "THB", group: "asia", yahooScale: 100 }
  };

  const CNBC_TO_ID = {};
  Object.keys(CASH).forEach((id) => { CNBC_TO_ID[CASH[id].cnbc] = id; });

  const ALIASES = {
    SPX: "SP500", SPY: "SP500", QQQ: "XYZ100", NDX: "XYZ100",
    OIL: "CL", WTI: "CL", BRENT: "BRENTOIL", XAU: "GOLD", GOOG: "GOOGL",
    NVIDIA: "NVDA", APPLE: "AAPL", MICROSOFT: "MSFT", ALPHABET: "GOOGL", GOOGLE: "GOOGL",
    AMAZON: "AMZN", FACEBOOK: "META", TESLA: "TSLA", ANTHROPIC: "ANT", SPACEX: "SPCX",
    PALANTIR: "PLTR", COINBASE: "COIN", BITCOIN: "BTC", ETHER: "ETH", ETHEREUM: "ETH",
    SOLANA: "SOL", GOLD: "GOLD", SILVER: "SILVER",
    SETI: "SET", "SET.BK": "SET", "^SET.BK": "SET", SETINDEX: "SET",
    "MALEE.BK": "MALEE", "OSP.BK": "OSP", "SAPPE.BK": "SAPPE", "ICHI.BK": "ICHI",
    "PTT.BK": "PTT", "DELTA.BK": "DELTA", "AOT.BK": "AOT", "CPALL.BK": "CPALL",
    "KBANK.BK": "KBANK", "SCB.BK": "SCB", "ADVANC.BK": "ADVANC", "BDMS.BK": "BDMS",
    "GULF.BK": "GULF", NIKKEI: "N225", ".N225": "N225", ".HSI": "HSI",
    ".KS11": "KOSPI", KS11: "KOSPI", ".SETI": "SET",
    THB: "USDTHB", "USD/THB": "USDTHB", "THB=": "USDTHB", USDTHB: "USDTHB",
    "SGD/THB": "SGDTHB", "CNY/THB": "CNYTHB", "EUR/THB": "EURTHB",
    "AUD/THB": "AUDTHB", "HKD/THB": "HKDTHB", "JPY/THB": "JPYTHB",
    TAIEX: "TWII", NIFTY50: "NSEI", KLCI: "KLSE", ASX: "AXJO",
    NASDAQ: "IXIC", DOW: "DJI", YIELD: "US10Y", TNX: "US10Y"
  };
  Object.keys(CASH).forEach((id) => {
    ALIASES[id] = id;
    ALIASES[CASH[id].cnbc] = id;
    if (CASH[id].yahoo) ALIASES[CASH[id].yahoo.replace("^", "")] = id;
  });
  GROUPS.thai.forEach((r) => { ALIASES[r[0] + ".BK"] = r[0]; });

  const FN_MAP = {
    VAP: "VAP", "1": "VAP", SUM: "VAP", SUMMARY: "VAP",
    HEAT: "HEAT", "2": "HEAT", HEATMAP: "HEAT",
    MOV: "MOV", "3": "MOV", MOVERS: "MOV",
    BT: "BT", "4": "BT", BACKTEST: "BT",
    NEWS: "NEWS", "5": "NEWS",
    PANIC: "PANIC", "6": "PANIC",
    HELP: "HELP", "?": "HELP", "98": "HELP",
    "99": "SOUND"
  };

  const TF = {
    "1H": { interval: "1m", ms: 60 * 60 * 1000 },
    "1D": { interval: "5m", ms: 24 * 60 * 60 * 1000 },
    "1W": { interval: "1h", ms: 7 * 24 * 60 * 60 * 1000 },
    "1M": { interval: "4h", ms: 30 * 24 * 60 * 60 * 1000 },
    "300D": { interval: "1d", ms: 300 * 24 * 60 * 60 * 1000 }
  };

  const state = {
    group: "stocks",
    sector: "all",
    symbol: "NVDA",
    fn: "VAP",
    tf: "1D",
    chartType: "area",
    sound: false,
    history: [{ symbol: "NVDA", fn: "VAP", group: "stocks" }],
    histIdx: 0,
    markets: {},
    quotes: {},
    books: {},
    candles: {},
    spark: {},
    liveTrades: [],
    topTrades: [],
    seenTids: new Set(),
    news: [],
    newsSeen: new Set(),
    newsReady: false,
    alerts: [],
    lastAlertAt: 0,
    updates: 0,
    updPerSec: 0,
    wsOk: false,
    feedError: "",
    tvMode: false,
    tvSymbol: "",
    hover: null,
    audio: null,
    candleFile: null,
    candleError: ""
  };

  const $ = (id) => document.getElementById(id);

  function isCash(sym) { return !!CASH[sym]; }

  function coinOf(sym) {
    if (isCash(sym)) return null;
    const m = state.markets[sym];
    return m ? m.coin : null;
  }

  function cashRows() {
    const rows = GROUPS[state.group] || [];
    if (state.group !== "thai" || state.sector === "all") return rows;
    return rows.filter((r) => r[2] === state.sector || r[2] === "index");
  }

  function monitorRows() {
    if (state.group === "thai") return cashRows();
    return GROUPS[state.group] || [];
  }

  function metaOf(sym) {
    if (state.markets[sym]) return state.markets[sym];
    if (CASH[sym]) {
      const row = (GROUPS[CASH[sym].group] || []).find((r) => r[0] === sym)
        || GROUPS.thai.find((r) => r[0] === sym)
        || GROUPS.asia.find((r) => r[0] === sym);
      return {
        symbol: sym,
        name: row ? row[1] : sym,
        group: CASH[sym].group,
        coin: null,
        available: !!(state.quotes[sym] && state.quotes[sym].available)
      };
    }
    for (const g of Object.keys(GROUPS)) {
      const row = GROUPS[g].find((r) => r[0] === sym);
      if (row) return { symbol: sym, name: row[1], group: g, coin: null, available: false };
    }
    const extra = TAPE_EXTRA.find((r) => r[0] === sym);
    if (extra) return { symbol: sym, name: extra[1], group: "stocks", coin: null, available: false };
    return { symbol: sym, name: sym, group: "stocks", coin: null, available: false };
  }

  function displaySec(sym) {
    const m = metaOf(sym);
    if (isCash(sym)) {
      const c = CASH[sym];
      if (c.kind === "fx") return (m.name || sym) + " Curncy";
      if (c.kind === "yield") return "US10Y Govt";
      if (c.kind === "index") return (m.name || sym) + " Index";
      return sym + " TB Equity";
    }
    if (m.group === "crypto") return sym + " Crypto";
    if (m.group === "indices") {
      if (["GOLD", "SILVER", "PLATINUM", "COPPER", "CL", "BRENTOIL", "NATGAS"].includes(sym)) return sym + " Comdty";
      if (sym === "EUR") return "EUR Curncy";
      return sym + " Index";
    }
    return sym + " US Equity";
  }

  function unitOf(sym) {
    if (!isCash(sym)) return "$";
    const c = CASH[sym];
    if (c.kind === "yield") return "%";
    if (c.kind === "fx") return "THB";
    if (c.kind === "index") return "pts";
    if (c.ccy === "THB") return "฿";
    return c.ccy || "";
  }

  function pxDecimals(n, sym) {
    if (isCash(sym) && CASH[sym].kind === "fx") return Math.abs(n) >= 10 ? 4 : 4;
    if (sym === "EUR") return 5;
    const a = Math.abs(n);
    if (a >= 1) return 2;
    if (a >= 0.1) return 4;
    return 6;
  }

  function fmtPx(n, sym) {
    if (n == null || !isFinite(n)) return "—";
    const d = pxDecimals(n, sym);
    const body = n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
    if (!isCash(sym)) return body;
    const u = unitOf(sym);
    if (u === "฿") return "฿" + body;
    if (u === "%") return body + "%";
    return body;
  }

  function fmtChg(n, sym) {
    if (n == null || !isFinite(n)) return "—";
    const q = quote(sym);
    const ref = q && q.last != null ? q.last : n;
    const d = pxDecimals(ref, sym);
    const body = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
    return (n > 0 ? "+" : n < 0 ? "-" : "") + body;
  }

  function fmtPct(n) {
    if (n == null || !isFinite(n)) return "—";
    return (n > 0 ? "+" : "") + n.toFixed(2);
  }

  function fmtCompact(n) {
    if (n == null || !isFinite(n)) return "—";
    const a = Math.abs(n);
    if (a >= 1e9) return (n / 1e9).toFixed(2) + "B";
    if (a >= 1e6) return (n / 1e6).toFixed(2) + "M";
    if (a >= 1e3) return (n / 1e3).toFixed(1) + "K";
    return n.toFixed(a >= 10 ? 0 : 2);
  }

  function fmtTime(ms) {
    if (!ms) return "—";
    const d = new Date(ms);
    return d.toLocaleTimeString("en-GB", { hour12: false });
  }

  function clsDir(n) {
    if (n > 0) return "up";
    if (n < 0) return "down";
    return "";
  }

  async function hlPost(body) {
    const res = await fetch(HL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error("Hyperliquid HTTP " + res.status);
    return res.json();
  }

  function quote(sym) {
    return state.quotes[sym] || null;
  }

  function ensureQuote(sym) {
    if (!state.quotes[sym]) {
      state.quotes[sym] = {
        last: null, prev: null, chg: null, pct: null, bid: null, ask: null,
        volNtl: null, volBase: null, time: null, available: false, flash: 0,
        open: null, high: null, low: null
      };
    }
    return state.quotes[sym];
  }

  function parseCnbcNum(raw, allowUnch) {
    if (raw == null) return null;
    const t = String(raw).trim();
    if (!t || t === "--" || t === "N/A") return null;
    if (t === "UNCH") return allowUnch ? 0 : null;
    const n = parseFloat(t.replace(/[%+,]/g, ""));
    return isFinite(n) ? n : null;
  }

  function parseCnbcTime(raw) {
    if (!raw) return Date.now();
    const t = Date.parse(raw);
    if (isFinite(t)) return t;
    const d = Date.parse(raw + "T00:00:00Z");
    return isFinite(d) ? d : Date.now();
  }

  async function fetchCnbcChunk(symbols) {
    const url = CNBC + "?symbols=" + symbols.map(encodeURIComponent).join("|") +
      "&requestMethod=itv&noform=1&partnerId=2&fund=1&exthrs=1&output=json";
    const res = await fetch(url);
    if (!res.ok) throw new Error("CNBC HTTP " + res.status);
    const data = await res.json();
    let quotes = (((data || {}).FormattedQuoteResult) || {}).FormattedQuote || [];
    if (!Array.isArray(quotes)) quotes = [quotes];
    return quotes;
  }

  function applyCnbcQuote(row) {
    if (!row || !row.symbol) return;
    const id = CNBC_TO_ID[row.symbol];
    if (!id) return;
    const last = parseCnbcNum(row.last, false);
    if (last == null) {
      const q = ensureQuote(id);
      q.available = false;
      return;
    }
    const q = ensureQuote(id);
    if (q.last != null && last !== q.last) q.flash = last > q.last ? 1 : -1;
    q.last = last;
    const chg = parseCnbcNum(row.change, true);
    const pct = parseCnbcNum(row.change_pct, true);
    q.chg = chg;
    q.pct = pct;
    q.prev = parseCnbcNum(row.previous_day_closing, false);
    let open = parseCnbcNum(row.open, false);
    let high = parseCnbcNum(row.high, false);
    let low = parseCnbcNum(row.low, false);
    if (open === 0 && high === 0 && low === 0 && last) {
      open = high = low = null;
    }
    q.open = open;
    q.high = high;
    q.low = low;
    q.volBase = parseCnbcNum(row.volume, false);
    q.volNtl = q.volBase;
    q.bid = parseCnbcNum(row.bid, false);
    q.ask = parseCnbcNum(row.ask, false);
    q.time = parseCnbcTime(row.last_time || row.last_timedate);
    q.available = true;
    q.name = row.name || row.shortName;
    state.updates += 1;
    pushSpark(id, last);
    if (!state.markets[id]) {
      state.markets[id] = {
        symbol: id, coin: null, dex: "cnbc", available: true,
        name: metaOf(id).name, group: CASH[id].group
      };
    } else {
      state.markets[id].available = true;
    }
  }

  async function pollCnbc() {
    const ids = Object.keys(CASH);
    const symbols = ids.map((id) => CASH[id].cnbc);
    try {
      for (let i = 0; i < symbols.length; i += 25) {
        const chunk = symbols.slice(i, i + 25);
        const rows = await fetchCnbcChunk(chunk);
        rows.forEach(applyCnbcQuote);
      }
      if (state.feedError === "CNBC quotes unavailable") state.feedError = "";
    } catch (e) {
      if (!Object.keys(CASH).some((id) => state.quotes[id] && state.quotes[id].available)) {
        state.feedError = "CNBC quotes unavailable";
      }
    }
    scheduleRender();
  }

  async function loadCandleFile() {
    try {
      const res = await fetch("./thai-candles.json?t=" + Date.now(), { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      state.candleFile = await res.json();
      state.candleError = "";
    } catch (e) {
      state.candleFile = null;
      state.candleError = "Candle cache unavailable";
    }
  }

  function cashCandles(sym, tf) {
    const file = state.candleFile;
    const row = file && file.symbols && file.symbols[sym];
    if (!row || !row.series) return [];
    const scale = (CASH[sym] && CASH[sym].yahooScale) || 1;
    const pick = (key) => ((row.series[key] && row.series[key].candles) || []).map((c) => ({
      t: c[0], o: c[1] * scale, h: c[2] * scale, l: c[3] * scale, c: c[4] * scale, v: c[5] || 0, n: 0
    }));
    let rows = [];
    if (tf === "1H") {
      rows = pick("5m");
      if (!rows.length) rows = pick("15m");
      const cut = Date.now() - 60 * 60 * 1000;
      const sliced = rows.filter((c) => c.t >= cut);
      return sliced.length ? sliced : rows.slice(-12);
    }
    if (tf === "1D") {
      rows = pick("15m");
      if (!rows.length) rows = pick("5m");
      return rows;
    }
    if (tf === "1W") {
      rows = pick("1h");
      const cut = Date.now() - 7 * 24 * 3600 * 1000;
      const sliced = rows.filter((c) => c.t >= cut);
      return sliced.length ? sliced : rows;
    }
    if (tf === "1M") {
      rows = pick("1h");
      if (!rows.length) rows = pick("1d");
      return rows;
    }
    rows = pick("1d");
    if (rows.length < 20) {
      const hourly = pick("1h");
      if (hourly.length) rows = aggregateDaily(hourly);
    }
    return rows.slice(-300);
  }

  function aggregateDaily(rows) {
    const map = new Map();
    rows.forEach((c) => {
      const day = new Date(c.t).toISOString().slice(0, 10);
      const prev = map.get(day);
      if (!prev) map.set(day, { t: c.t, o: c.o, h: c.h, l: c.l, c: c.c, v: c.v || 0, n: 0 });
      else {
        prev.h = Math.max(prev.h, c.h);
        prev.l = Math.min(prev.l, c.l);
        prev.c = c.c;
        prev.v += c.v || 0;
      }
    });
    return Array.from(map.values());
  }

  /* ---------- market discovery + snapshots ---------- */
  async function discoverMarkets() {
    const [xyz, main] = await Promise.all([
      hlPost({ type: "metaAndAssetCtxs", dex: "xyz" }),
      hlPost({ type: "metaAndAssetCtxs" })
    ]);
    ingestMeta("xyz", xyz);
    ingestMeta("", main);
  }

  function ingestMeta(dex, payload) {
    const meta = payload[0];
    const ctxs = payload[1];
    (meta.universe || []).forEach((u, i) => {
      const coin = u.name;
      const symbol = coin.includes(":") ? coin.split(":")[1] : coin;
      const delisted = !!u.isDelisted;
      state.markets[symbol] = {
        symbol,
        coin,
        dex,
        szDecimals: u.szDecimals,
        available: !delisted,
        name: metaOf(symbol).name,
        group: metaOf(symbol).group
      };
      if (!delisted && ctxs[i]) applyCtx(symbol, ctxs[i]);
    });
  }

  function applyCtx(sym, ctx) {
    if (isCash(sym)) return;
    const q = ensureQuote(sym);
    const last = num(ctx.midPx) || num(ctx.markPx);
    const prev = num(ctx.prevDayPx);
    if (last != null) {
      if (q.last != null && last !== q.last) q.flash = last > q.last ? 1 : -1;
      q.last = last;
      q.time = Date.now();
    }
    q.prev = prev;
    if (last != null && prev) {
      q.chg = last - prev;
      q.pct = (last - prev) / prev * 100;
    }
    q.volNtl = num(ctx.dayNtlVlm);
    q.volBase = num(ctx.dayBaseVlm);
    q.available = true;
    if (ctx.impactPxs && ctx.impactPxs.length === 2) {
      if (q.bid == null) q.bid = num(ctx.impactPxs[0]);
      if (q.ask == null) q.ask = num(ctx.impactPxs[1]);
    }
  }

  function num(x) {
    const n = typeof x === "number" ? x : parseFloat(x);
    return isFinite(n) ? n : null;
  }

  function applyMid(coin, px) {
    const symbol = coin.includes(":") ? coin.split(":")[1] : coin;
    if (isCash(symbol)) return;
    const last = num(px);
    if (last == null) return;
    const q = ensureQuote(symbol);
    if (q.last != null && last !== q.last) q.flash = last > q.last ? 1 : -1;
    q.last = last;
    q.time = Date.now();
    q.available = true;
    if (q.prev) {
      q.chg = last - q.prev;
      q.pct = (last - q.prev) / q.prev * 100;
    }
    state.updates += 1;
    pushSpark(symbol, last);
    checkSharpMove(symbol, q);
  }

  function pushSpark(sym, px) {
    if (!state.spark[sym]) state.spark[sym] = [];
    const a = state.spark[sym];
    a.push(px);
    if (a.length > 80) a.shift();
  }

  /* ---------- candles / vwap / vap ---------- */
  async function loadCandles(sym, interval, lookbackMs) {
    const coin = coinOf(sym);
    if (!coin) return [];
    const end = Date.now();
    const start = end - lookbackMs;
    const rows = await hlPost({
      type: "candleSnapshot",
      req: { coin, interval, startTime: start, endTime: end }
    });
    return (rows || []).map((c) => ({
      t: c.t, T: c.T,
      o: num(c.o), h: num(c.h), l: num(c.l), c: num(c.c),
      v: num(c.v) || 0, n: c.n || 0
    }));
  }

  function vwapStats(candles) {
    if (!candles || !candles.length) return null;
    let pv = 0, vol = 0, ntl = 0, trades = 0;
    const closes = [];
    candles.forEach((c) => {
      const typ = (c.h + c.l + c.c) / 3;
      pv += typ * c.v;
      vol += c.v;
      ntl += typ * c.v;
      trades += c.n;
      closes.push(c.c);
    });
    if (!vol) return null;
    const vwap = pv / vol;
    const mean = closes.reduce((a, b) => a + b, 0) / closes.length;
    const variance = closes.reduce((a, b) => a + (b - mean) * (b - mean), 0) / closes.length;
    return {
      vwap, vol, ntl, trades,
      avg: trades ? vol / trades : 0,
      std: Math.sqrt(variance)
    };
  }

  function volumeAtPrice(candles, buckets) {
    if (!candles.length) return [];
    let lo = Infinity, hi = -Infinity;
    candles.forEach((c) => { lo = Math.min(lo, c.l); hi = Math.max(hi, c.h); });
    if (!(hi > lo)) return [];
    const n = buckets || 18;
    const step = (hi - lo) / n;
    const rows = Array.from({ length: n }, (_, i) => ({
      px: lo + (i + 0.5) * step, up: 0, dn: 0
    }));
    candles.forEach((c) => {
      const mid = (c.h + c.l) / 2;
      let idx = Math.floor((mid - lo) / step);
      if (idx < 0) idx = 0;
      if (idx >= n) idx = n - 1;
      if (c.c >= c.o) rows[idx].up += c.v;
      else rows[idx].dn += c.v;
    });
    return rows;
  }

  /* ---------- websocket ---------- */
  let ws = null;
  let wsTimer = null;
  let wantedSubs = [];

  function currentMonitorSyms() {
    return monitorRows().map((r) => r[0]).filter((s) => !isCash(s));
  }

  function rebuildSubs() {
    const subs = [
      { type: "allMids" },
      { type: "allMids", dex: "xyz" }
    ];
    const watch = new Set(currentMonitorSyms());
    if (!isCash(state.symbol)) watch.add(state.symbol);
    TAPE_EXTRA.forEach((r) => watch.add(r[0]));
    watch.forEach((sym) => {
      const coin = coinOf(sym);
      if (!coin) return;
      subs.push({ type: "l2Book", coin });
      subs.push({ type: "trades", coin });
    });
    wantedSubs = subs;
    if (ws && ws.readyState === 1) {
      subs.forEach((subscription) => {
        ws.send(JSON.stringify({ method: "subscribe", subscription }));
      });
    }
  }

  function connectWs() {
    if (wsTimer) { clearTimeout(wsTimer); wsTimer = null; }
    try { if (ws) ws.close(); } catch (e) {}
    ws = new WebSocket(WS_URL);
    ws.onopen = () => {
      state.wsOk = true;
      rebuildSubs();
    };
    ws.onmessage = (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch (e) { return; }
      if (msg.channel === "allMids" && msg.data && msg.data.mids) {
        const mids = msg.data.mids;
        Object.keys(mids).forEach((coin) => applyMid(coin, mids[coin]));
        scheduleRender();
      } else if (msg.channel === "l2Book" && msg.data) {
        applyBook(msg.data);
        scheduleRender();
      } else if (msg.channel === "trades" && Array.isArray(msg.data)) {
        msg.data.forEach(ingestTrade);
        scheduleRender();
      }
    };
    ws.onclose = () => {
      state.wsOk = false;
      wsTimer = setTimeout(connectWs, 1500);
    };
    ws.onerror = () => {
      try { ws.close(); } catch (e) {}
    };
  }

  function applyBook(book) {
    const coin = book.coin;
    const symbol = coin.includes(":") ? coin.split(":")[1] : coin;
    if (isCash(symbol)) return;
    const bids = (book.levels && book.levels[0]) || [];
    const asks = (book.levels && book.levels[1]) || [];
    state.books[symbol] = {
      bids: bids.map((l) => ({ px: num(l.px), sz: num(l.sz), n: l.n })),
      asks: asks.map((l) => ({ px: num(l.px), sz: num(l.sz), n: l.n })),
      time: book.time
    };
    const q = ensureQuote(symbol);
    if (bids[0]) q.bid = num(bids[0].px);
    if (asks[0]) q.ask = num(asks[0].px);
  }

  function ingestTrade(t) {
    if (!t || t.tid == null) return;
    if (state.seenTids.has(t.tid)) return;
    state.seenTids.add(t.tid);
    if (state.seenTids.size > 8000) {
      const first = state.seenTids.values().next().value;
      state.seenTids.delete(first);
    }
    const symbol = t.coin.includes(":") ? t.coin.split(":")[1] : t.coin;
    if (isCash(symbol)) return;
    const px = num(t.px), sz = num(t.sz);
    if (px == null || sz == null) return;
    const value = px * sz;
    const rec = {
      tid: t.tid, symbol, px, sz, value,
      side: t.side === "B" ? "buy" : "sell",
      time: t.time || Date.now()
    };
    if (symbol === state.symbol) {
      state.liveTrades.unshift(rec);
      if (state.liveTrades.length > 40) state.liveTrades.pop();
    }
    state.topTrades.push(rec);
    state.topTrades.sort((a, b) => b.value - a.value);
    if (state.topTrades.length > 20) state.topTrades.length = 20;
    if (value >= 25000) fireAlert(rec);
    if (state.sound && value >= 25000) tickSound();
    const q = ensureQuote(symbol);
    q.last = px;
    q.time = rec.time;
    state.updates += 1;
  }

  function fireAlert(rec) {
    const verb = rec.side === "buy" ? "bought" : "sold";
    const name = metaOf(rec.symbol).name;
    const text = name + ": $" + fmtCompact(rec.value) + " " + verb + " at " + fmtPx(rec.px, rec.symbol);
    state.alerts.unshift({ time: rec.time, symbol: rec.symbol, text });
    if (state.alerts.length > 12) state.alerts.pop();
    state.lastAlertAt = Date.now();
    renderAlerts();
  }

  function checkSharpMove(sym, q) {
    if (!q.pct || Math.abs(q.pct) < 6) return;
    const key = "mv:" + sym + ":" + (q.pct > 0 ? "u" : "d");
    if (state.seenTids.has(key)) return;
    state.seenTids.add(key);
    const text = metaOf(sym).name + " sharp 24h move " + fmtPct(q.pct) + "%";
    state.alerts.unshift({ time: Date.now(), symbol: sym, text });
    state.lastAlertAt = Date.now();
  }

  function tickSound() {
    try {
      if (!state.audio) state.audio = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = state.audio;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      g.gain.value = 0.04;
      o.connect(g); g.connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + 0.05);
    } catch (e) {}
  }

  /* ---------- REST fallbacks ---------- */
  async function pollFallback() {
    try {
      if (!state.wsOk) {
        const [m1, m2] = await Promise.all([
          hlPost({ type: "allMids" }),
          hlPost({ type: "allMids", dex: "xyz" })
        ]);
        Object.keys(m1 || {}).forEach((c) => applyMid(c, m1[c]));
        Object.keys(m2 || {}).forEach((c) => applyMid(c, m2[c]));
      }
      const [xyz, main] = await Promise.all([
        hlPost({ type: "metaAndAssetCtxs", dex: "xyz" }),
        hlPost({ type: "metaAndAssetCtxs" })
      ]);
      ingestMeta("xyz", xyz);
      ingestMeta("", main);
      const coin = coinOf(state.symbol);
      if (coin) {
        const [book, trades] = await Promise.all([
          hlPost({ type: "l2Book", coin }),
          hlPost({ type: "recentTrades", coin })
        ]);
        if (book) applyBook(book);
        (trades || []).forEach(ingestTrade);
      }
      if (state.feedError === "Hyperliquid feed unavailable") state.feedError = "";
    } catch (e) {
      state.feedError = "Hyperliquid feed unavailable";
    }
    scheduleRender();
  }

  /* ---------- news ---------- */
  async function loadNews() {
    const items = [];
    await Promise.all(NEWS_ACTORS.map(async (actor) => {
      try {
        const url = BSKY + "?actor=" + encodeURIComponent(actor) + "&limit=30&filter=posts_no_replies";
        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();
        (data.feed || []).forEach((row) => {
          const post = row.post || {};
          const rec = post.record || {};
          const ext = post.embed && post.embed.external;
          const title = (ext && ext.title) || rec.text || "";
          if (!title) return;
          const href = (ext && ext.uri) || bskyPermalink(post);
          const id = post.uri || (actor + title);
          items.push({
            id,
            actor,
            source: actor.replace(".com", ""),
            title: title.replace(/\s+/g, " ").trim(),
            href,
            time: Date.parse(rec.createdAt || post.indexedAt) || Date.now()
          });
        });
      } catch (e) {}
    }));
    items.sort((a, b) => b.time - a.time);
    items.forEach((it) => {
      if (state.newsReady && !state.newsSeen.has(it.id)) it.isNew = true;
      else it.isNew = false;
      state.newsSeen.add(it.id);
    });
    if (items.length) {
      state.news = items.slice(0, 80);
      state.newsReady = true;
    }
    renderNews();
    renderNewsStrip();
  }

  function bskyPermalink(post) {
    const handle = post.author && post.author.handle;
    const uri = post.uri || "";
    const rkey = uri.split("/").pop();
    if (handle && rkey) return "https://bsky.app/profile/" + handle + "/post/" + rkey;
    return "https://bsky.app";
  }

  /* ---------- rendering ---------- */
  let renderQueued = false;
  function scheduleRender() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(() => {
      renderQueued = false;
      renderQuotes();
      renderMonitor();
      renderTape();
      renderAlerts();
      if (state.fn === "VAP") {
        renderBook();
        renderTrades();
      }
      if (state.fn === "HEAT") drawHeat();
      if (state.fn === "MOV") renderMovers();
      if (state.fn === "PANIC") renderPanic();
    });
  }

  function ohlcHtml(q, sym) {
    if (!q || !isCash(sym)) return "";
    const cell = (k, v) => "<span>" + k + " <b>" + (v == null ? "—" : (k === "Vol" ? fmtCompact(v) : fmtPx(v, sym))) + "</b></span>";
    return cell("Open", q.open) + cell("High", q.high) + cell("Low", q.low) +
      cell("Prev", q.prev) + cell("Vol", q.volBase);
  }

  function renderQuotes() {
    const q = quote(state.symbol);
    const m = metaOf(state.symbol);
    const unit = unitOf(state.symbol);
    const name = (m.name || state.symbol) + (unit === "$" ? " $" : " " + unit);
    const px = q && q.available ? fmtPx(q.last, state.symbol) : "UNAVAIL";
    const chg = q && q.available ? ((q.chg >= 0 ? "▲ " : "▼ ") + fmtChg(q.chg, state.symbol) + "  " + fmtPct(q.pct) + "%") : "—";
    const ba = q && q.bid != null && q.ask != null ? fmtPx(q.bid, state.symbol) + " / " + fmtPx(q.ask, state.symbol) : "— / —";
    const dir = q && q.chg != null ? clsDir(q.chg) : "";
    const live = isCash(state.symbol) ? "CNBC quote" : "Live 24/7";
    ["lq", "rq"].forEach((p) => {
      $(p + "Name").textContent = name;
      $(p + "Px").textContent = px;
      $(p + "Chg").textContent = chg;
      $(p + "Chg").className = "q-chg " + dir;
      $(p + "Ba").textContent = ba;
      $(p + "Time").textContent = "At " + (q && q.time ? fmtTime(q.time) : "—");
      $(p + "Vol").textContent = "Vol " + (q && (q.volNtl != null || q.volBase != null) ? fmtCompact(q.volNtl != null ? q.volNtl : q.volBase) : "—");
      $(p + "Ago").textContent = (isCash(state.symbol) ? "Prev close " : "24h ago ") + (q && q.prev != null ? fmtPx(q.prev, state.symbol) : "—");
      $(p + "Live").textContent = live;
      const strip = $(p + "Ohlc");
      if (isCash(state.symbol) && q && q.available) {
        strip.hidden = false;
        strip.innerHTML = ohlcHtml(q, state.symbol);
      } else {
        strip.hidden = true;
        strip.innerHTML = "";
      }
      drawSpark($(p + "Spark"), state.spark[state.symbol] || []);
    });
    $("secBox").textContent = displaySec(state.symbol);
    $("fnBox").textContent = state.fn;
    $("leftCrimsonTitle").textContent = displaySec(state.symbol);
    $("rightCrimsonTitle").textContent = displaySec(state.symbol);
    $("chartSym").textContent = m.name || state.symbol;
    $("btnSound").textContent = state.sound ? "99) Sound on" : "99) Sound off";
    $("sectorFilters").hidden = state.group !== "thai";
    $("chgHead").textContent = isCashGroup() ? "Chg" : "Chg 24h";
    $("pctHead").textContent = isCashGroup() ? "%Chg" : "%24h";
    const asof = $("chartAsOf");
    if (isCash(state.symbol) && state.candleFile && state.candleFile.updated_at) {
      asof.textContent = "Candles " + state.candleFile.updated_at;
    } else if (isCash(state.symbol) && state.candleError) {
      asof.textContent = state.candleError;
    } else {
      asof.textContent = "";
    }
  }

  function isCashGroup() {
    return state.group === "thai" || state.group === "asia";
  }

  function drawSpark(svg, pts) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    if (!pts.length) return;
    const min = Math.min.apply(null, pts);
    const max = Math.max.apply(null, pts);
    const span = max - min || 1;
    const d = pts.map((p, i) => {
      const x = (i / Math.max(pts.length - 1, 1)) * 88;
      const y = 20 - ((p - min) / span) * 18;
      return (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }).join(" ");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#d7dde3");
    path.setAttribute("stroke-width", "1.2");
    svg.appendChild(path);
  }

  function renderMonitor() {
    const body = $("monitorBody");
    const rows = monitorRows();
    const sig = state.group + ":" + state.sector + ":" + rows.map((r) => r[0]).join(",");
    if (body.dataset.sig !== sig) {
      body.innerHTML = "";
      body.dataset.sig = sig;
      rows.forEach((r, i) => {
        const tr = document.createElement("tr");
        tr.dataset.sym = r[0];
        tr.innerHTML = "<td class='desc'><span class='rn'>" + (21 + i) + ")</span><span class='nm'></span></td>" +
          "<td class='last'></td><td class='chg'></td><td class='pct'></td><td class='tm col-time'></td>" +
          "<td class='bid'></td><td class='ask'></td><td class='val'></td>";
        tr.addEventListener("click", () => selectSymbol(tr.dataset.sym, true));
        body.appendChild(tr);
      });
    }
    rows.forEach((r, i) => {
      const tr = body.children[i];
      const q = quote(r[0]);
      const cash = isCash(r[0]);
      const m = state.markets[r[0]];
      tr.classList.toggle("sel", r[0] === state.symbol);
      tr.querySelector(".nm").textContent = r[1];
      const last = tr.querySelector(".last");
      const missing = cash ? (!q || q.last == null) : (!m || !m.available || !q || q.last == null);
      if (missing) {
        last.textContent = "UNAVAIL";
        last.className = "last muted";
        tr.querySelector(".chg").textContent = "—";
        tr.querySelector(".pct").textContent = "—";
        tr.querySelector(".tm").textContent = "—";
        tr.querySelector(".bid").textContent = "—";
        tr.querySelector(".ask").textContent = "—";
        tr.querySelector(".val").textContent = "—";
        return;
      }
      last.textContent = fmtPx(q.last, r[0]);
      last.className = "last " + clsDir(q.chg);
      if (q.flash) {
        last.classList.add(q.flash > 0 ? "flash-up" : "flash-dn");
        q.flash = 0;
      }
      const chg = tr.querySelector(".chg");
      const pct = tr.querySelector(".pct");
      chg.textContent = fmtChg(q.chg, r[0]);
      pct.textContent = fmtPct(q.pct);
      chg.className = "chg " + clsDir(q.chg);
      pct.className = "pct " + clsDir(q.pct);
      tr.querySelector(".tm").textContent = q.time ? fmtTime(q.time) : "—";
      tr.querySelector(".bid").textContent = q.bid != null ? fmtPx(q.bid, r[0]) : "—";
      tr.querySelector(".ask").textContent = q.ask != null ? fmtPx(q.ask, r[0]) : "—";
      tr.querySelector(".val").textContent = q.volNtl != null ? fmtCompact(q.volNtl) : "—";
    });
  }

  function renderTape() {
    const items = [];
    ["stocks", "indices", "crypto", "thai", "asia"].forEach((g) => {
      GROUPS[g].forEach((r) => items.push(r[0]));
    });
    TAPE_EXTRA.forEach((r) => items.push(r[0]));
    const seen = new Set();
    let count = 0;
    const html = items.filter((sym) => {
      if (seen.has(sym)) return false;
      seen.add(sym);
      return true;
    }).map((sym) => {
      count++;
      const q = quote(sym);
      if (!q || q.last == null) return "<span class='tape-item'>" + sym + " —</span>";
      const dir = clsDir(q.pct);
      return "<span class='tape-item'>" + sym + " " + fmtPx(q.last, sym) +
        " <span class='" + dir + "'>" + (q.pct >= 0 ? "↑" : "↓") + fmtPct(q.pct) + "%</span></span>";
    }).join("");
    const track = $("tapeTrack");
    if (track.dataset.sig !== html) {
      const kids = track.children;
      const fresh = track.dataset.sig === undefined || kids.length === 0;
      if (!fresh && kids.length === count * 2) {
        // Same symbols: update text in place so the scroll animation keeps running (no restart or jump).
        const tmp = document.createElement("div");
        tmp.innerHTML = html;
        const next = tmp.children;
        for (let i = 0; i < count; i++) {
          const h = next[i].innerHTML;
          if (kids[i].innerHTML !== h) kids[i].innerHTML = h;
          if (kids[i + count].innerHTML !== h) kids[i + count].innerHTML = h;
        }
      } else {
        track.innerHTML = html + html;
      }
      track.dataset.sig = html;
      tuneTapeSpeed();
    }
  }

  // Keep the bottom ticker at a calm reading pace regardless of how many symbols it holds.
  function tuneTapeSpeed() {
    const track = $("tapeTrack");
    if (!track || !track.children.length) return;
    const halfWidth = track.scrollWidth / 2;
    if (!halfWidth) return;
    const speed = window.innerWidth <= 768 ? 38 : 44; // px per second
    const secs = Math.max(90, Math.round(halfWidth / speed));
    const cur = parseFloat(track.style.animationDuration);
    // Only change the duration when it moves by more than 3s, so live price updates never stutter the tape.
    if (!cur || Math.abs(secs - cur) > 3) track.style.animationDuration = secs + "s";
  }

  function renderAlerts() {
    const bar = $("alertBar");
    const a = state.alerts[0];
    $("alertText").textContent = a
      ? fmtTime(a.time) + "  " + a.symbol + "  " + a.text
      : (state.feedError || "Watching for trades ≥ $25K and sharp moves…");
    bar.classList.toggle("hot", Date.now() - state.lastAlertAt < 4000);
  }

  function cashUnavailable(kind) {
    return kind + " unavailable — CNBC/Yahoo cash feeds do not publish live " +
      (kind === "Order book" ? "Level 2 order books" :
        kind === "Volume at Price" ? "Volume-at-Price ticks" : "trade ticks") +
      " for SET, Asia, or FX symbols.";
  }

  function renderBook() {
    const el = $("orderBook");
    if (isCash(state.symbol)) {
      el.innerHTML = "<div class='muted pad'>" + cashUnavailable("Order book") + "</div>";
      $("spreadLbl").textContent = "";
      return;
    }
    const book = state.books[state.symbol];
    if (!book || (!book.bids.length && !book.asks.length)) {
      el.innerHTML = "<div class='muted pad'>Order book unavailable</div>";
      $("spreadLbl").textContent = "";
      return;
    }
    const bids = book.bids.slice(0, 8);
    const asks = book.asks.slice(0, 8);
    const maxSz = Math.max.apply(null, bids.concat(asks).map((l) => l.sz).concat([1]));
    const bestBid = bids[0] && bids[0].px;
    const bestAsk = asks[0] && asks[0].px;
    if (bestBid && bestAsk) {
      $("spreadLbl").textContent = "Sprd " + fmtPx(bestAsk - bestBid, state.symbol);
    }
    let html = "<div class='book-row muted'><span>Size</span><span>Bid</span><span>Ask</span><span>Size</span></div>";
    const n = Math.max(bids.length, asks.length);
    for (let i = 0; i < n; i++) {
      const b = bids[i], a = asks[i];
      const bw = b ? (b.sz / maxSz * 100) : 0;
      const aw = a ? (a.sz / maxSz * 100) : 0;
      html += "<div class='book-row bid'><i class='barfill' style='width:" + bw + "%'></i>" +
        "<span>" + (b ? fmtCompact(b.sz) : "") + "</span>" +
        "<span>" + (b ? fmtPx(b.px, state.symbol) : "") + "</span>" +
        "<span class='ask'>" + (a ? fmtPx(a.px, state.symbol) : "") + "</span>" +
        "<span class='ask'>" + (a ? fmtCompact(a.sz) : "") + "</span></div>";
    }
    el.innerHTML = html;
  }

  function renderTrades() {
    if (isCash(state.symbol)) {
      $("liveTrades").innerHTML = "<div class='muted pad'>" + cashUnavailable("Live trades") + "</div>";
      $("topTrades").innerHTML = "<div class='muted pad'>" + cashUnavailable("Top trades") + "</div>";
      $("tpsLbl").textContent = "";
      return;
    }
    const live = $("liveTrades");
    if (!state.liveTrades.length) {
      live.innerHTML = "<div class='muted pad'>No live trades yet</div>";
    } else {
      live.innerHTML = state.liveTrades.slice(0, 16).map(tradeHtml).join("");
    }
    const top = $("topTrades");
    if (!state.topTrades.length) {
      top.innerHTML = "<div class='muted pad'>No large trades yet</div>";
    } else {
      top.innerHTML = state.topTrades.slice(0, 12).map(tradeHtml).join("");
    }
    const recent = state.liveTrades.filter((t) => Date.now() - t.time < 5000).length;
    $("tpsLbl").textContent = (recent / 5).toFixed(1) + "/s";
  }

  function tradeHtml(t) {
    const big = t.value >= 25000 ? " big" : "";
    return "<div class='trade-row " + t.side + big + "'>" +
      "<span>" + fmtTime(t.time) + "</span>" +
      "<span>" + t.symbol + "</span>" +
      "<span>" + fmtPx(t.px, t.symbol) + "</span>" +
      "<span>$" + fmtCompact(t.value) + "</span></div>";
  }

  async function renderVap() {
    const body = $("vapTable").querySelector("tbody");
    if (isCash(state.symbol)) {
      const q = quote(state.symbol);
      const stats = q && q.available
        ? "Last " + fmtPx(q.last, state.symbol) +
          " · Chg " + fmtChg(q.chg, state.symbol) +
          " · " + fmtPct(q.pct) + "%" +
          " · Open " + fmtPx(q.open, state.symbol) +
          " · High " + fmtPx(q.high, state.symbol) +
          " · Low " + fmtPx(q.low, state.symbol) +
          " · Prev " + fmtPx(q.prev, state.symbol) +
          " · Vol " + fmtCompact(q.volBase)
        : "Quote unavailable";
      body.innerHTML = "<tr><td colspan='7' class='muted'>VWAP / trade-window stats unavailable for cash symbols. " +
        stats + "</td></tr>";
      $("vapUnavail").hidden = false;
      $("vapUnavail").textContent = cashUnavailable("Volume at Price");
      const canvas = $("vapChart");
      const { ctx, w, h } = fitCanvas(canvas);
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);
      return;
    }
    const coin = coinOf(state.symbol);
    if (!coin) {
      body.innerHTML = "<tr><td colspan='7' class='muted'>VWAP unavailable — market not listed</td></tr>";
      $("vapUnavail").hidden = false;
      $("vapUnavail").textContent = "Volume profile unavailable";
      return;
    }
    $("vapUnavail").hidden = true;
    try {
      const c24 = await loadCandles(state.symbol, "5m", 24 * 3600 * 1000);
      state.candles.vap = c24;
      const now = Date.now();
      const wins = [
        ["24h", c24],
        ["1h", c24.filter((c) => c.t >= now - 3600 * 1000)],
        ["15m", c24.filter((c) => c.t >= now - 15 * 60 * 1000)]
      ];
      const labels = { "24h": "Last 24 hours", "1h": "Last hour", "15m": "Last 15 minutes" };
      body.innerHTML = wins.map(([k, cs]) => {
        const s = vwapStats(cs);
        if (!s) return "<tr><td>" + labels[k] + "</td><td colspan='6' class='muted'>Unavailable</td></tr>";
        return "<tr><td>" + labels[k] + "</td><td>" + fmtPx(s.vwap, state.symbol) + "</td><td>" +
          fmtCompact(s.vol) + "</td><td>$" + fmtCompact(s.ntl) + "</td><td>" +
          s.trades.toLocaleString("en-US") + "</td><td>" + s.avg.toFixed(2) + "</td><td>" +
          fmtPx(s.std, state.symbol) + "</td></tr>";
      }).join("");
      drawVap(volumeAtPrice(c24, 18));
    } catch (e) {
      body.innerHTML = "<tr><td colspan='7' class='muted'>VWAP unavailable</td></tr>";
      $("vapUnavail").hidden = false;
    }
  }

  function fitCanvas(canvas) {
    const r = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.floor(r.width));
    const h = Math.max(1, Math.floor(r.height));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function drawVap(rows) {
    const canvas = $("vapChart");
    const { ctx, w, h } = fitCanvas(canvas);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    if (!rows.length) return;
    const max = Math.max.apply(null, rows.map((r) => r.up + r.dn).concat([1]));
    let poc = 0;
    rows.forEach((r, i) => { if (r.up + r.dn > rows[poc].up + rows[poc].dn) poc = i; });
    const bw = w / rows.length;
    rows.forEach((r, i) => {
      const tot = r.up + r.dn;
      const bh = (tot / max) * (h - 8);
      const x = i * bw + 1;
      const y = h - bh;
      if (i === poc) {
        ctx.fillStyle = "#ff4a3d";
        ctx.fillRect(x, y, bw - 2, bh);
      } else {
        const upH = tot ? bh * (r.up / tot) : 0;
        ctx.fillStyle = "#3a6cff";
        ctx.fillRect(x, y, bw - 2, bh - upH);
        ctx.fillStyle = "#ffe93b";
        ctx.fillRect(x, y + (bh - upH), bw - 2, upH);
      }
    });
  }

  /* ---------- price chart ---------- */
  async function loadPriceChart() {
    if (state.tvMode) return;
    const canvas = $("priceChart");
    const un = $("chartUnavail");
    $("tvWrap").hidden = true;
    canvas.hidden = false;
    if (isCash(state.symbol)) {
      if (!state.candleFile) await loadCandleFile();
      const rows = cashCandles(state.symbol, state.tf);
      state.candles.px = rows;
      if (!rows.length) {
        un.hidden = false;
        un.textContent = state.candleError || ("No Yahoo candles cached for " + state.symbol);
        return;
      }
      un.hidden = true;
      if (!state.spark[state.symbol] || state.spark[state.symbol].length < 8) {
        state.spark[state.symbol] = rows.slice(-80).map((c) => c.c);
      }
      drawPriceChart();
      return;
    }
    const coin = coinOf(state.symbol);
    if (!coin) {
      un.hidden = false;
      un.textContent = "No Hyperliquid market for " + state.symbol;
      return;
    }
    un.hidden = true;
    try {
      const spec = TF[state.tf];
      const rows = await loadCandles(state.symbol, spec.interval, spec.ms);
      state.candles.px = rows;
      if (!state.spark[state.symbol] || state.spark[state.symbol].length < 8) {
        state.spark[state.symbol] = rows.slice(-80).map((c) => c.c);
      }
      drawPriceChart();
    } catch (e) {
      un.hidden = false;
      un.textContent = "Chart unavailable";
    }
  }

  function drawPriceChart() {
    const canvas = $("priceChart");
    if (canvas.hidden) return;
    const rows = state.candles.px || [];
    const { ctx, w, h } = fitCanvas(canvas);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    if (!rows.length) {
      ctx.fillStyle = "#8f9aa6";
      ctx.fillText("No candles", 8, 16);
      return;
    }
    const volH = Math.max(36, h * 0.22);
    const priceH = h - volH - 8;
    let lo = Infinity, hi = -Infinity, vmax = 0;
    rows.forEach((c) => {
      lo = Math.min(lo, c.l); hi = Math.max(hi, c.h); vmax = Math.max(vmax, c.v);
    });
    const pad = (hi - lo) * 0.06 || 1;
    lo -= pad; hi += pad;
    const xOf = (i) => (i / Math.max(rows.length - 1, 1)) * (w - 56) + 4;
    const yOf = (p) => 6 + (1 - (p - lo) / (hi - lo)) * (priceH - 10);

    ctx.strokeStyle = "#2c3238";
    ctx.lineWidth = 1;
    for (let g = 0; g < 4; g++) {
      const y = 6 + g * (priceH - 10) / 3;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w - 52, y); ctx.stroke();
      const px = hi - g * (hi - lo) / 3;
      ctx.fillStyle = "#8f9aa6";
      ctx.fillText(fmtPx(px, state.symbol), w - 50, y + 3);
    }

    if (state.chartType === "candles") {
      const cw = Math.max(1, (w - 60) / rows.length - 1);
      rows.forEach((c, i) => {
        const x = xOf(i);
        const up = c.c >= c.o;
        ctx.strokeStyle = up ? "#22e05a" : "#ff4a3d";
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath(); ctx.moveTo(x, yOf(c.h)); ctx.lineTo(x, yOf(c.l)); ctx.stroke();
        const top = yOf(Math.max(c.o, c.c));
        const bot = yOf(Math.min(c.o, c.c));
        ctx.fillRect(x - cw / 2, top, cw, Math.max(1, bot - top));
      });
    } else {
      ctx.beginPath();
      rows.forEach((c, i) => {
        const x = xOf(i), y = yOf(c.c);
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      });
      if (state.chartType === "area") {
        ctx.lineTo(xOf(rows.length - 1), priceH);
        ctx.lineTo(xOf(0), priceH);
        ctx.closePath();
        ctx.fillStyle = "rgba(20, 40, 110, 0.85)";
        ctx.fill();
        ctx.beginPath();
        rows.forEach((c, i) => {
          const x = xOf(i), y = yOf(c.c);
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        });
      }
      ctx.strokeStyle = "#d7dde3";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    rows.forEach((c, i) => {
      const x = xOf(i);
      const bh = vmax ? (c.v / vmax) * (volH - 6) : 0;
      ctx.fillStyle = c.c >= c.o ? "#22e05a" : "#ff4a3d";
      ctx.fillRect(x, h - bh, Math.max(1, (w - 60) / rows.length - 1), bh);
    });

    if (state.hover && state.hover.i >= 0 && state.hover.i < rows.length) {
      const c = rows[state.hover.i];
      const x = xOf(state.hover.i);
      ctx.strokeStyle = "#ffe93b";
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, yOf(c.c)); ctx.lineTo(w - 52, yOf(c.c)); ctx.stroke();
    }
  }

  /* ---------- heatmap / movers / panic / backtest ---------- */
  function trackedForHeat() {
    const out = [];
    if (isCashGroup()) {
      const rows = state.group === "thai" ? GROUPS.thai : GROUPS.asia;
      let anyVol = false;
      rows.forEach((r) => {
        const q = quote(r[0]);
        if (q && q.available && q.pct != null) {
          const vol = q.volBase || 0;
          if (vol > 0) anyVol = true;
          out.push({
            sym: r[0], name: r[1], vol: vol, pct: q.pct || 0, last: q.last,
            cash: true, kind: (CASH[r[0]] && CASH[r[0]].kind) || "equity"
          });
        }
      });
      if (!anyVol) out.forEach((it) => { it.vol = 1; });
      $("heatNote").textContent = state.group === "thai"
        ? "Thai heatmap — SET names by session share volume (equal tiles if volume is unpublished). THB prices, not USD notional. Click a tile to load."
        : "Asia & FX heatmap — tiles use published volume when present. Index points, yields, and THB FX are not mixed with Hyperliquid USD notional. Click a tile to load.";
      return out;
    }
    $("heatNote").textContent = "Heatmap — Hyperliquid names by 24h USD notional, colored by % change. Thai / Asia cash names use their own heatmap on those tabs so THB and USD are not mixed.";
    ["stocks", "indices", "crypto"].forEach((g) => {
      GROUPS[g].forEach((r) => {
        const q = quote(r[0]);
        if (q && q.available && q.volNtl) out.push({ sym: r[0], name: r[1], vol: q.volNtl, pct: q.pct || 0, last: q.last });
      });
    });
    return out;
  }

  function drawHeat() {
    const canvas = $("heatChart");
    const items = trackedForHeat().sort((a, b) => b.vol - a.vol);
    $("heatUnavail").hidden = items.length > 0;
    const { ctx, w, h } = fitCanvas(canvas);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    if (!items.length) return;
    const tiles = squarify(items, 0, 0, w, h);
    state.heatTiles = tiles;
    tiles.forEach((t) => {
      const p = t.item.pct;
      const mag = Math.min(Math.abs(p) / 6, 1);
      if (p >= 0) ctx.fillStyle = "rgb(" + Math.round(10 + 20 * mag) + "," + Math.round(60 + 140 * mag) + "," + Math.round(30 + 40 * mag) + ")";
      else ctx.fillStyle = "rgb(" + Math.round(80 + 140 * mag) + "," + Math.round(20 + 20 * mag) + "," + Math.round(24) + ")";
      ctx.fillRect(t.x + 1, t.y + 1, t.w - 2, t.h - 2);
      if (t.w > 46 && t.h > 28) {
        ctx.fillStyle = "#fff";
        ctx.font = "11px Verdana";
        ctx.fillText(t.item.sym, t.x + 4, t.y + 14);
        ctx.fillStyle = "#ffe93b";
        ctx.fillText(fmtPct(t.item.pct) + "%", t.x + 4, t.y + 28);
      }
    });
  }

  function squarify(items, x, y, w, h) {
    const tiles = [];
    let cx = x, cy = y, cw = w, ch = h;
    let i = 0;
    while (i < items.length && cw > 1 && ch > 1) {
      const remainVol = items.slice(i).reduce((a, b) => a + b.vol, 0) || 1;
      const vertical = cw >= ch;
      const side = vertical ? ch : cw;
      let row = [];
      let rowVol = 0;
      let best = Infinity;
      while (i < items.length) {
        const next = items[i];
        const trial = row.concat([next]);
        const tv = rowVol + next.vol;
        const worst = worstRatio(trial, tv, side, remainVol, vertical ? cw : ch);
        if (row.length && worst > best) break;
        row = trial;
        rowVol = tv;
        best = worst;
        i++;
      }
      if (vertical) {
        const rw = Math.max(1, cw * (rowVol / remainVol));
        let yy = cy;
        row.forEach((it) => {
          const th = ch * (it.vol / rowVol);
          tiles.push({ item: it, x: cx, y: yy, w: rw, h: th });
          yy += th;
        });
        cx += rw; cw -= rw;
      } else {
        const rh = Math.max(1, ch * (rowVol / remainVol));
        let xx = cx;
        row.forEach((it) => {
          const tw = cw * (it.vol / rowVol);
          tiles.push({ item: it, x: xx, y: cy, w: tw, h: rh });
          xx += tw;
        });
        cy += rh; ch -= rh;
      }
    }
    return tiles;
  }

  function worstRatio(row, rowVol, side, total, remain) {
    const area = (rowVol / total) * side * remain;
    const thick = area / side;
    let worst = 0;
    row.forEach((it) => {
      const a = (it.vol / rowVol) * area;
      const len = a / thick;
      const r = Math.max(len / thick, thick / len);
      if (r > worst) worst = r;
    });
    return worst;
  }

  function renderMovers() {
    const all = [];
    const groups = isCashGroup() ? [state.group] : ["stocks", "indices", "crypto", "thai", "asia"];
    groups.forEach((g) => {
      GROUPS[g].forEach((r) => {
        const q = quote(r[0]);
        if (q && q.pct != null) all.push({ sym: r[0], name: r[1], q });
      });
    });
    const gain = all.slice().sort((a, b) => b.q.pct - a.q.pct).slice(0, 10);
    const lose = all.slice().sort((a, b) => a.q.pct - b.q.pct).slice(0, 10);
    fillMover($("gainTable").querySelector("tbody"), gain);
    fillMover($("loseTable").querySelector("tbody"), lose);
  }

  function fillMover(tbody, rows) {
    tbody.innerHTML = rows.map((r) =>
      "<tr data-sym='" + r.sym + "'><td class='desc'>" + r.name + "</td><td>" + fmtPx(r.q.last, r.sym) +
      "</td><td class='" + clsDir(r.q.pct) + "'>" + fmtPct(r.q.pct) + "</td><td>" +
      fmtCompact(r.q.volNtl) + "</td></tr>"
    ).join("");
    Array.from(tbody.querySelectorAll("tr")).forEach((tr) => {
      tr.addEventListener("click", () => selectSymbol(tr.dataset.sym, true));
    });
  }

  function renderPanic() {
    let rows, label, tape;
    if (state.group === "thai") {
      rows = GROUPS.thai.filter((r) => CASH[r[0]] && CASH[r[0]].kind === "equity").map((r) => quote(r[0])).filter((q) => q && q.pct != null);
      label = "Thai SET equities";
      tape = "CNBC SET session";
    } else if (state.group === "asia") {
      rows = GROUPS.asia.map((r) => quote(r[0])).filter((q) => q && q.pct != null);
      label = "Asia indices and THB FX";
      tape = "CNBC Asia/FX tape";
    } else {
      rows = GROUPS.stocks.map((r) => quote(r[0])).filter((q) => q && q.pct != null);
      label = "tracked Hyperliquid stocks";
      tape = "24h Hyperliquid tape";
    }
    const pos = rows.filter((q) => q.pct > 0).length;
    const breadth = rows.length ? pos / rows.length * 100 : 0;
    $("panicReadout").textContent = rows.length
      ? breadth.toFixed(0) + "% of " + label + " positive   (" + pos + " / " + rows.length + ")"
      : "Breadth unavailable";
    const canvas = $("panicChart");
    const { ctx, w, h } = fitCanvas(canvas);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    const buckets = Array(11).fill(0);
    rows.forEach((q) => {
      let i = Math.round(q.pct) + 5;
      if (i < 0) i = 0;
      if (i > 10) i = 10;
      buckets[i]++;
    });
    const max = Math.max.apply(null, buckets.concat([1]));
    const bw = w / buckets.length;
    buckets.forEach((n, i) => {
      const bh = (n / max) * (h - 20);
      ctx.fillStyle = i < 5 ? "#ff4a3d" : i > 5 ? "#22e05a" : "#ffe93b";
      ctx.fillRect(i * bw + 2, h - bh - 14, bw - 4, bh);
      ctx.fillStyle = "#8f9aa6";
      ctx.fillText(String(i - 5), i * bw + 4, h - 2);
    });
    let summary;
    if (!rows.length) summary = "Live quotes are unavailable, so breadth cannot be judged.";
    else if (breadth >= 70) summary = "Breadth is wide: most " + label + " are green on the " + tape + ". That is a risk-on tape, not a reason to panic.";
    else if (breadth >= 45) summary = "Breadth is mixed. Gains and losses are split, so the tape is two-way rather than a one-sided washout.";
    else if (breadth >= 25) summary = "Breadth is soft. More names are red than green. Stay selective; this is a weak tape, not automatically a crash.";
    else summary = "Breadth is washed out: most " + label + " are negative on the " + tape + ". Risk is elevated, but this screen is a monitor, not advice.";
    $("panicSum").textContent = summary;
  }

  async function runBacktest() {
    const un = $("btUnavail");
    const fast = Math.max(2, parseInt($("btFast").value, 10) || 10);
    const slow = Math.max(fast + 1, parseInt($("btSlow").value, 10) || 30);
    const fee = Math.max(0, parseFloat($("btFee").value) || 0) / 100;
    let rows = [];
    let label = "";
    if (isCash(state.symbol)) {
      if (!state.candleFile) await loadCandleFile();
      rows = cashCandles(state.symbol, "1M");
      if (rows.length < slow + 2) rows = cashCandles(state.symbol, "300D");
      label = " Yahoo candles";
      if (!rows.length) {
        un.hidden = false;
        un.textContent = state.candleError || "Backtest unavailable — no cached candles";
        return;
      }
    } else {
      const coin = coinOf(state.symbol);
      if (!coin) {
        un.hidden = false;
        un.textContent = "Backtest unavailable — market not listed";
        return;
      }
      try {
        rows = await loadCandles(state.symbol, "1h", 30 * 24 * 3600 * 1000);
        label = " hourly candles";
      } catch (e) {
        un.hidden = false;
        un.textContent = "Backtest unavailable";
        return;
      }
    }
    un.hidden = true;
    if (rows.length < slow + 2) {
      un.hidden = false;
      un.textContent = "Not enough candles for this SMA pair";
      return;
    }
    const closes = rows.map((c) => c.c);
    const sma = (n, i) => {
      if (i + 1 < n) return null;
      let s = 0;
      for (let k = i - n + 1; k <= i; k++) s += closes[k];
      return s / n;
    };
    let pos = 0, equity = 1, hold = 1, trades = 0;
    let peakS = 1, peakH = 1, ddS = 0, ddH = 0;
    const eqS = [1], eqH = [1];
    for (let i = 1; i < closes.length; i++) {
      const f = sma(fast, i), s = sma(slow, i);
      const fp = sma(fast, i - 1), sp = sma(slow, i - 1);
      const ret = closes[i] / closes[i - 1] - 1;
      hold *= 1 + ret;
      if (f != null && s != null && fp != null && sp != null) {
        if (pos === 0 && fp <= sp && f > s) { pos = 1; trades++; equity *= 1 - fee; }
        else if (pos === 1 && fp >= sp && f < s) { pos = 0; trades++; equity *= 1 - fee; }
      }
      if (pos) equity *= 1 + ret;
      peakS = Math.max(peakS, equity);
      peakH = Math.max(peakH, hold);
      ddS = Math.min(ddS, equity / peakS - 1);
      ddH = Math.min(ddH, hold / peakH - 1);
      eqS.push(equity);
      eqH.push(hold);
    }
    $("btStratRet").textContent = fmtPct((equity - 1) * 100) + "%";
    $("btHoldRet").textContent = fmtPct((hold - 1) * 100) + "%";
    $("btStratDd").textContent = fmtPct(ddS * 100) + "%";
    $("btHoldDd").textContent = fmtPct(ddH * 100) + "%";
    $("btStratN").textContent = String(trades);
    $("btHoldN").textContent = "1";
    const stamp = isCash(state.symbol) && state.candleFile && state.candleFile.updated_at
      ? " · candles " + state.candleFile.updated_at : "";
    $("btMeta").textContent = state.symbol + " · " + rows.length + label + " · SMA " + fast + "/" + slow + stamp;
    drawBt(eqS, eqH);
  }

  function drawBt(eqS, eqH) {
    const canvas = $("btChart");
    const { ctx, w, h } = fitCanvas(canvas);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    const all = eqS.concat(eqH);
    const lo = Math.min.apply(null, all);
    const hi = Math.max.apply(null, all);
    const span = hi - lo || 1;
    function line(arr, color) {
      ctx.beginPath();
      arr.forEach((v, i) => {
        const x = (i / Math.max(arr.length - 1, 1)) * (w - 8) + 4;
        const y = 8 + (1 - (v - lo) / span) * (h - 16);
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      });
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    line(eqH, "#8f9aa6");
    line(eqS, "#ffa028");
    ctx.fillStyle = "#ffa028";
    ctx.fillText("Strategy", 8, 14);
    ctx.fillStyle = "#8f9aa6";
    ctx.fillText("Buy & Hold", 80, 14);
  }

  function renderNews() {
    const el = $("newsList");
    if (!state.news.length) {
      el.innerHTML = "<div class='muted pad'>News feeds unavailable</div>";
      return;
    }
    el.innerHTML = state.news.map((n) =>
      "<a class='news-item' href='" + escapeAttr(n.href) + "' target='_blank' rel='noopener'>" +
      "<span>" + fmtTime(n.time) + "</span>" +
      "<span class='src'>" + escapeHtml(n.source) + "</span>" +
      "<span>" + escapeHtml(n.title) + "</span>" +
      (n.isNew ? "<span class='badge-new'>NEW</span>" : "<span></span>") +
      "</a>"
    ).join("");
  }

  function renderNewsStrip() {
    for (let i = 0; i < 3; i++) {
      const n = state.news[i];
      $("ns" + (i + 1) + "t").textContent = n ? fmtTime(n.time) : "—";
      $("ns" + (i + 1) + "h").textContent = n ? n.title : (i === 0 ? "News unavailable" : "");
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function escapeAttr(s) { return escapeHtml(s); }

  /* ---------- clocks ---------- */
  function marketStatus(tz, now) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false
    }).formatToParts(now);
    const map = {};
    parts.forEach((p) => { map[p.type] = p.value; });
    const wd = map.weekday;
    const hm = parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10);
    if (wd === "Sat" || wd === "Sun") return "CLOSED";
    if (tz === "America/New_York") {
      if (hm >= 240 && hm < 570) return "PRE-MARKET";
      if (hm >= 570 && hm < 960) return "OPEN";
      return "CLOSED";
    }
    if (tz === "Europe/London") return hm >= 480 && hm < 990 ? "OPEN" : "CLOSED";
    if (tz === "Asia/Hong_Kong") return ((hm >= 570 && hm < 720) || (hm >= 780 && hm < 960)) ? "OPEN" : "CLOSED";
    if (tz === "Asia/Tokyo") return ((hm >= 540 && hm < 690) || (hm >= 750 && hm < 930)) ? "OPEN" : "CLOSED";
    if (tz === "Asia/Bangkok") return ((hm >= 600 && hm < 750) || (hm >= 870 && hm < 990)) ? "OPEN" : "CLOSED";
    return "CLOSED";
  }

  function tickClocks() {
    const now = new Date();
    document.querySelectorAll(".clock").forEach((el) => {
      const tz = el.dataset.tz;
      el.querySelector(".clk-time").textContent = now.toLocaleTimeString("en-GB", { timeZone: tz, hour12: false });
      const st = marketStatus(tz, now);
      const s = el.querySelector(".clk-st");
      s.textContent = st;
      s.className = "clk-st " + (st === "OPEN" ? "open" : st === "PRE-MARKET" ? "pre" : "closed");
    });
  }

  /* ---------- navigation / commands ---------- */
  function pushHist() {
    const cur = { symbol: state.symbol, fn: state.fn, group: state.group, tv: state.tvMode, tvSymbol: state.tvSymbol };
    state.history = state.history.slice(0, state.histIdx + 1);
    state.history.push(cur);
    state.histIdx = state.history.length - 1;
  }

  function applyHist(entry) {
    state.group = entry.group;
    state.fn = entry.fn;
    state.symbol = entry.symbol;
    state.tvMode = !!entry.tv;
    state.tvSymbol = entry.tvSymbol || "";
    syncGroupTabs();
    showFn(state.fn, false);
    if (state.tvMode) showTradingView(state.tvSymbol);
    else {
      hideTradingView();
      refreshSelected();
    }
    rebuildSubs();
    scheduleRender();
  }

  function selectSymbol(sym, record) {
    const m = state.markets[sym] || metaOf(sym);
    state.tvMode = false;
    hideTradingView();
    state.symbol = sym;
    if (m && m.group && GROUPS[m.group]) state.group = m.group;
    else {
      for (const g of Object.keys(GROUPS)) {
        if (GROUPS[g].some((r) => r[0] === sym)) state.group = g;
      }
    }
    state.liveTrades = [];
    syncGroupTabs();
    if (record) pushHist();
    refreshSelected();
    rebuildSubs();
    scheduleRender();
  }

  function refreshSelected() {
    loadPriceChart();
    if (state.fn === "VAP") renderVap();
    if (state.fn === "BT") runBacktest();
    const coin = coinOf(state.symbol);
    if (coin) {
      hlPost({ type: "l2Book", coin }).then(applyBook).catch(() => {});
      hlPost({ type: "recentTrades", coin }).then((rows) => (rows || []).forEach(ingestTrade)).catch(() => {});
    } else if (isCash(state.symbol) && state.fn === "VAP") {
      renderBook();
      renderTrades();
    }
  }

  function showFn(fn, record) {
    if (fn === "HELP") { openHelp(); return; }
    if (fn === "SOUND") { toggleSound(); return; }
    state.fn = fn;
    ["VAP", "HEAT", "MOV", "BT", "NEWS", "PANIC"].forEach((k) => {
      $("panel" + k).hidden = k !== fn;
    });
    document.querySelectorAll("#fnTabs .tab").forEach((b) => b.classList.toggle("active", b.dataset.fn === fn));
    $("fnBox").textContent = fn;
    const titles = {
      VAP: "Price and Volume Dashboard",
      HEAT: "Heatmap",
      MOV: "Movers",
      BT: "Backtest",
      NEWS: "News",
      PANIC: "Should I Panic?"
    };
    $("dashTitle").textContent = titles[fn] || "";
    if (record) pushHist();
    if (fn === "VAP") renderVap();
    if (fn === "HEAT") drawHeat();
    if (fn === "MOV") renderMovers();
    if (fn === "BT") runBacktest();
    if (fn === "NEWS") renderNews();
    if (fn === "PANIC") renderPanic();
  }

  function syncGroupTabs() {
    document.querySelectorAll("#groupTabs .tab").forEach((b) => b.classList.toggle("active", b.dataset.group === state.group));
    $("sectorFilters").hidden = state.group !== "thai";
  }

  function knownSymbol(alias) {
    if (state.markets[alias] || CASH[alias]) return true;
    return Object.keys(GROUPS).some((g) => GROUPS[g].some((r) => r[0] === alias))
      || TAPE_EXTRA.some((r) => r[0] === alias);
  }

  function resolveToken(raw) {
    const t = raw.trim().toUpperCase().replace(/\s+/g, " ");
    if (!t) return null;
    if (FN_MAP[t]) return { type: "fn", fn: FN_MAP[t] };
    if (/^(2[1-9]|3[0-2])$/.test(t)) {
      const idx = parseInt(t, 10) - 21;
      const row = monitorRows()[idx];
      if (row) return { type: "sym", sym: row[0] };
    }
    const compact = t.replace(/ US EQUITY| TB EQUITY| EQUITY| INDEX| COMDTY| CURNCY| CRYPTO| GOVT/g, "").trim();
    const alias = ALIASES[compact] || compact;
    if (knownSymbol(alias)) return { type: "sym", sym: alias };
    if (/^[A-Z.^][A-Z0-9.\-=]{0,12}$/.test(alias)) return { type: "unknown", sym: alias };
    return { type: "unknown", sym: compact };
  }

  function runCommand() {
    const raw = $("cmdInput").value;
    const parts = raw.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return;
    let fn = null, sym = null, unknown = null;
    parts.forEach((p) => {
      const r = resolveToken(p);
      if (!r) return;
      if (r.type === "fn") fn = r.fn;
      else if (r.type === "sym") sym = r.sym;
      else unknown = r.sym;
    });
    if (sym) selectSymbol(sym, true);
    else if (unknown) openUnknown(unknown);
    if (fn) showFn(fn, true);
    $("cmdInput").value = "";
  }

  function openUnknown(sym) {
    state.tvMode = true;
    state.tvSymbol = sym;
    state.symbol = sym;
    $("secBox").textContent = sym + " US Equity";
    $("leftCrimsonTitle").textContent = sym + " US Equity";
    $("chartSym").textContent = sym;
    showTradingView(sym);
    pushHist();
  }

  function hideTradingView() {
    $("tvWrap").hidden = true;
    $("priceChart").hidden = false;
    $("tvChart").innerHTML = "";
  }

  function showTradingView(sym) {
    $("priceChart").hidden = true;
    $("chartUnavail").hidden = true;
    $("tvWrap").hidden = false;
    $("tvNote").textContent = sym + " is not listed on Hyperliquid or the Thai/Asia cash lists. Showing the TradingView chart.";
    const mount = $("tvChart");
    mount.innerHTML = "";
    const start = () => {
      if (!window.TradingView) {
        $("tvNote").textContent = "TradingView widget failed to load for " + sym + ".";
        return;
      }
      new window.TradingView.widget({
        autosize: true,
        symbol: sym,
        interval: "D",
        timezone: "America/New_York",
        theme: "dark",
        style: "1",
        locale: "en",
        hide_top_toolbar: false,
        allow_symbol_change: true,
        container_id: "tvChart"
      });
    };
    if (window.TradingView) start();
    else {
      const s = document.createElement("script");
      s.src = "https://s3.tradingview.com/tv.js";
      s.onload = start;
      s.onerror = () => { $("tvNote").textContent = "TradingView widget unavailable."; };
      document.head.appendChild(s);
    }
  }

  function openHelp() { $("helpModal").hidden = false; }
  function closeHelp() { $("helpModal").hidden = true; }
  function toggleSound() {
    state.sound = !state.sound;
    $("btnSound").textContent = state.sound ? "99) Sound on" : "99) Sound off";
  }

  /* ---------- events ---------- */
  function bind() {
    $("btnGo").addEventListener("click", runCommand);
    $("cmdInput").addEventListener("keydown", (e) => { if (e.key === "Enter") runCommand(); });
    $("btnHelp").addEventListener("click", openHelp);
    $("btnHelp98").addEventListener("click", openHelp);
    $("helpClose").addEventListener("click", closeHelp);
    $("helpModal").addEventListener("click", (e) => { if (e.target === $("helpModal")) closeHelp(); });
    $("btnSound").addEventListener("click", toggleSound);
    $("btnBack").addEventListener("click", () => {
      if (state.histIdx > 0) { state.histIdx--; applyHist(state.history[state.histIdx]); }
    });
    $("btnFwd").addEventListener("click", () => {
      if (state.histIdx < state.history.length - 1) { state.histIdx++; applyHist(state.history[state.histIdx]); }
    });
    document.querySelectorAll("#groupTabs .tab").forEach((b) => {
      b.addEventListener("click", () => {
        state.group = b.dataset.group;
        if (state.group !== "thai") state.sector = "all";
        syncGroupTabs();
        const first = monitorRows()[0][0];
        if (!monitorRows().some((r) => r[0] === state.symbol)) selectSymbol(first, true);
        else {
          rebuildSubs();
          renderMonitor();
          if (state.fn === "HEAT") drawHeat();
          if (state.fn === "MOV") renderMovers();
          if (state.fn === "PANIC") renderPanic();
        }
      });
    });
    document.querySelectorAll("#sectorFilters button").forEach((b) => {
      b.addEventListener("click", () => {
        state.sector = b.dataset.sector;
        document.querySelectorAll("#sectorFilters button").forEach((x) => x.classList.toggle("active", x === b));
        renderMonitor();
      });
    });
    document.querySelectorAll("#fnTabs .tab").forEach((b) => {
      b.addEventListener("click", () => showFn(b.dataset.fn, true));
    });
    document.querySelectorAll("#tfBtns button").forEach((b) => {
      b.addEventListener("click", () => {
        state.tf = b.dataset.tf;
        document.querySelectorAll("#tfBtns button").forEach((x) => x.classList.toggle("active", x === b));
        loadPriceChart();
      });
    });
    document.querySelectorAll("#ctBtns button").forEach((b) => {
      b.addEventListener("click", () => {
        state.chartType = b.dataset.ct;
        document.querySelectorAll("#ctBtns button").forEach((x) => x.classList.toggle("active", x === b));
        drawPriceChart();
      });
    });
    $("btForm").addEventListener("submit", (e) => { e.preventDefault(); runBacktest(); });
    $("priceChart").addEventListener("mousemove", (e) => {
      const rows = state.candles.px || [];
      if (!rows.length) return;
      const r = e.target.getBoundingClientRect();
      const x = e.clientX - r.left;
      const i = Math.round((x - 4) / Math.max(r.width - 56, 1) * (rows.length - 1));
      state.hover = { i: Math.max(0, Math.min(rows.length - 1, i)) };
      const c = rows[state.hover.i];
      const leg = $("chartLegend");
      leg.hidden = false;
      leg.textContent = fmtTime(c.t) + "  O " + fmtPx(c.o, state.symbol) + "  H " + fmtPx(c.h, state.symbol) +
        "  L " + fmtPx(c.l, state.symbol) + "  C " + fmtPx(c.c, state.symbol) + "  V " + fmtCompact(c.v);
      drawPriceChart();
    });
    $("priceChart").addEventListener("mouseleave", () => {
      state.hover = null;
      $("chartLegend").hidden = true;
      drawPriceChart();
    });
    $("heatChart").addEventListener("click", (e) => {
      const r = e.target.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      (state.heatTiles || []).forEach((t) => {
        if (x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h) selectSymbol(t.item.sym, true);
      });
    });
    window.addEventListener("resize", () => {
      tuneTapeSpeed();
      drawPriceChart();
      if (state.candles.vap) drawVap(volumeAtPrice(state.candles.vap, 18));
      if (state.fn === "HEAT") drawHeat();
      if (state.fn === "PANIC") renderPanic();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeHelp();
      if (e.key === "/" && document.activeElement !== $("cmdInput")) {
        e.preventDefault();
        $("cmdInput").focus();
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) pollCnbc();
    });
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => tuneTapeSpeed());

  async function boot() {
    bind();
    tickClocks();
    setInterval(tickClocks, 250);
    setInterval(() => {
      state.updPerSec = state.updates;
      state.updates = 0;
      $("updCount").textContent = String(state.updPerSec);
    }, 1000);
    try {
      await discoverMarkets();
    } catch (e) {
      state.feedError = "Hyperliquid feed unavailable";
    }
    await Promise.all([pollCnbc(), loadCandleFile()]);
    connectWs();
    refreshSelected();
    rebuildSubs();
    scheduleRender();
    loadNews();
    setInterval(pollFallback, 4000);
    setInterval(() => { if (!document.hidden) pollCnbc(); }, 25000);
    setInterval(loadNews, 60000);
    setInterval(() => { if (!state.tvMode) loadPriceChart(); }, 30000);
    setInterval(() => { if (state.fn === "VAP") renderVap(); }, 20000);
    $("cmdInput").focus();
  }

  boot();
})();
