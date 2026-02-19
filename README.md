# Deriverse Trading Analytics Dashboard

A React-based trading analytics dashboard matching the [Deriverse](https://alpha.deriverse.io) UI, built for the [Superteam Earn bounty](https://superteam.fun/earn/listing/design-trading-analytics-dashboard-with-journal-and-portfolio-analysis/): *Design Trading Analytics Dashboard with Journal & Portfolio Analysis*.

## Features

### Core (bounty requirements)
- **Total PnL tracking** with visual performance indicators (overview cards, color-coded)
- **Trading volume and fee analysis** (total volume, cumulative fees, fee composition breakdown)
- **Win rate & trade count** (overview + order-type breakdown)
- **Average trade duration** (computed from mock duration data)
- **Long/Short ratio** with directional bias (counts and ratio)
- **Largest gain/loss** and **average win/loss** for risk management
- **Symbol-specific filtering** and **date range selection** (with 7D / 30D / 90D presets)
- **Historical PnL charts** with **drawdown** visualization (Recharts)
- **Time-based performance**: session (Asia / London / NY) and time-of-day (hourly) metrics
- **Detailed trade history table** with **annotation capabilities** (inline add/edit notes)
- **Fee composition** breakdown and cumulative fee display
- **Order type performance** (limit, market, IOC): PnL, win rate, volume

### Extra (to stand out)
- **Profit factor** (gross profit ÷ |gross loss|) and **max drawdown** in overview
- **Current win/loss streak** (e.g. W3 or L2) in overview
- **Period comparison** — vs previous period: PnL %, win rate %, trade count
- **Performance heatmap** — PnL by weekday × hour (spot best/worst times)
- **Trade journal** — daily grouping with day PnL and notes for review
- **CSV export** — trade history and analytics summary
- **Tooltips** on key metrics (PnL, win rate, profit factor, drawdown, streak, etc.)
- **Clear empty states** and short section descriptions

## Tech stack

- **React 18** + **TypeScript**
- **Vite**
- **date-fns** (dates)
- **Recharts** (PnL, drawdown, session/time-of-day charts)

## Design

- Dark theme aligned with [alpha.deriverse.io](https://alpha.deriverse.io): `#0a0b0d` / `#101216` backgrounds, blue accent `#4a90d9`, green/red for PnL.
- Same layout patterns: top nav (Spot, Perp, Liquidity, Portfolio, **Analytics**, Help, Logs), Connect Wallet, footer with version and connection status.
- Analytics is a dedicated tab with filters, overview cards, and sections for charts, risk, fees, order types, and trade history.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The dashboard uses **mock trade data** by default.

### Using real data

Trades are loaded in `src/views/AnalyticsDashboard.tsx` from `MOCK_TRADES` in `src/data/mockTrades.ts`. To plug in live data:

1. Replace the mock array with an async source: e.g. `const [trades, setTrades] = useState<Trade[]>([])` and a `useEffect` that fetches from your API or [@deriverse/kit](https://www.npmjs.com/package/@deriverse/kit).
2. Each trade must match the `Trade` type in `src/types/analytics.ts` (id, symbol, side, orderType, size, price, fee, feeCurrency, timestamp, and optionally durationMs, pnl, pnlPercent, annotation).
3. Pass the loaded `trades` (or `[]` while loading) into `useAnalytics`; the rest of the dashboard will update automatically. You can add a simple “Loading…” state while `trades` is empty and the request is in flight.

## Build

```bash
npm run build
npm run preview
```

## Project structure

- `src/App.tsx` – Shell with header, nav, footer; Analytics tab renders the dashboard.
- `src/views/AnalyticsDashboard.tsx` – Filters, overview, and all analytics sections.
- `src/components/analytics/` – OverviewCards, FiltersBar, PnLCharts, TimeBasedMetrics, TradeHistoryTable, FeeComposition, OrderTypePerformance, RiskMetrics.
- `src/hooks/useAnalytics.ts` – Filtering and computed metrics from trade list.
- `src/data/mockTrades.ts` – Mock trades for demo.
- `src/types/analytics.ts` – Shared types.

## Submission (bounty)

- Public GitHub repo link
- Social (e.g. Twitter) link
- All in English  
- Judging: comprehensiveness, accuracy, clarity, innovation, code quality, security

## Links

- [Deriverse](https://alpha.deriverse.io/)
- [Deriverse Docs](https://deriverse.gitbook.io/deriverse-v1)
- [Superteam Earn – Bounty](https://superteam.fun/earn/listing/design-trading-analytics-dashboard-with-journal-and-portfolio-analysis/)
