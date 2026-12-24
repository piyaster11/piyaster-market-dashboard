# Broke Terminal

A static, dual-pane Bloomberg-style market monitor. No backend.

- Hyperliquid 24/7 perpetual markets (`xyz` HIP-3 names for stocks, indices, commodities, and FX; unprefixed names for crypto) supply live quotes, books, trades, and candles.
- CNBC public quotes supply SET equities, Asia indices, and THB FX crosses. These prints may be delayed. Level 2 books and trade ticks are not available on that feed.
- Yahoo Finance historical candles for the cash symbols are cached in `thai-candles.json` and refreshed by `.github/workflows/thai-candles.yml`.
- Headlines come from public Bluesky newsroom feeds.

Prices are never invented. This project is not affiliated with Bloomberg L.P. and is not financial advice.

## Run locally

From the dashboard repo root:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080/#terminal` or `http://localhost:8080/terminal/`.

Refresh the candle cache with:

```bash
python3 scripts/fetch_thai_candles.py
```

## Commands

Type a ticker, alias, company name, monitor row (`21`–`32`), or function, then press `<GO>`.

| Input | Result |
| --- | --- |
| `NVDA`, `BTC`, `GOLD` | Load that Hyperliquid market |
| `MALEE`, `SET`, `PTT`, `OSP` | Load that Thai cash name |
| `N225`, `HSI`, `KOSPI`, `USDTHB` | Load that Asia index or THB FX cross |
| `SPX` / `SPY` | `SP500` |
| `QQQ` / `NDX` | `XYZ100` |
| `OIL` / `WTI` | `CL` |
| `BRENT` | `BRENTOIL` |
| `XAU` | `GOLD` |
| `GOOG` | `GOOGL` |
| `VAP` / `1` / `SUM` | Summary |
| `HEAT` / `2` | Heatmap |
| `MOV` / `3` | Movers |
| `BT` / `4` | SMA crossover backtest |
| `NEWS` / `5` | News |
| `PANIC` / `6` | Breadth check |
| `HELP` / `?` / `98` | Help |
| `99` | Toggle trade tick sound |

Unknown equity tickers that are not listed on Hyperliquid or the Thai/Asia cash lists open a TradingView chart. Missing markets show as unavailable.
