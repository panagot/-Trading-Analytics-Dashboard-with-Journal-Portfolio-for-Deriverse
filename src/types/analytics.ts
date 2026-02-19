export type OrderType = 'limit' | 'market' | 'ioc';
export type Side = 'long' | 'short' | 'buy' | 'sell';

export interface Trade {
  id: string;
  symbol: string;
  side: Side;
  orderType: OrderType;
  size: number;
  price: number;
  fee: number;
  feeCurrency: string;
  timestamp: number;
  durationMs?: number;
  pnl?: number;
  pnlPercent?: number;
  annotation?: string;
}

export interface TradeWithAnnotation extends Trade {
  annotation?: string;
}

export interface DailyPnL {
  date: string;
  pnl: number;
  cumulativePnL: number;
  drawdown: number;
  peakCumulative: number;
}

export interface SessionMetric {
  session: string;
  pnl: number;
  tradeCount: number;
  volume: number;
}

export interface TimeOfDayBucket {
  hour: number;
  label: string;
  pnl: number;
  tradeCount: number;
}

export interface FeeBreakdown {
  type: string;
  amount: number;
  currency: string;
  percentOfTotal: number;
}

export interface OrderTypePerformance {
  orderType: OrderType;
  tradeCount: number;
  totalPnL: number;
  avgPnL: number;
  winRate: number;
  volume: number;
}

/** PnL by weekday (0–6) and hour (0–23) for heatmap */
export interface HeatmapCell {
  weekday: number;
  weekdayLabel: string;
  hour: number;
  hourLabel: string;
  pnl: number;
  tradeCount: number;
}

export interface PeriodComparison {
  currentPnL: number;
  previousPnL: number;
  currentWinRate: number;
  previousWinRate: number;
  currentTrades: number;
  previousTrades: number;
}
