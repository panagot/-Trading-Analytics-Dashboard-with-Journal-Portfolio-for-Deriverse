import { useMemo } from 'react';
import { format, startOfDay, getHours, getDay } from 'date-fns';
import type { Trade, DailyPnL, SessionMetric, TimeOfDayBucket, FeeBreakdown, OrderTypePerformance, HeatmapCell, PeriodComparison } from '../types/analytics';
import type { OrderType } from '../types/analytics';

export interface DateRange {
  from: Date;
  to: Date;
}

export interface AnalyticsFilters {
  symbol: string;
  dateRange: DateRange;
}

function filterTrades(trades: Trade[], symbol: string, dateRange: DateRange): Trade[] {
  const from = dateRange.from.getTime();
  const to = dateRange.to.getTime();
  if (Number.isNaN(from) || Number.isNaN(to)) return [];
  return trades.filter((t) => {
    if (symbol && t.symbol !== symbol) return false;
    if (t.timestamp < from) return false;
    if (t.timestamp > to) return false;
    return true;
  });
}

/**
 * Computes filtered trades and all analytics metrics for the dashboard:
 * totalPnL, winRate, profitFactor, maxDrawdown, streaks, dailyPnL, heatmap,
 * session/time-of-day metrics, fee breakdown, order-type performance, period comparison.
 */

export function useAnalytics(
  trades: Trade[],
  filters: AnalyticsFilters
) {
  const filtered = useMemo(
    () => filterTrades(trades, filters.symbol, filters.dateRange),
    [trades, filters.symbol, filters.dateRange.from.getTime(), filters.dateRange.to.getTime()]
  );

  const totalPnL = useMemo(
    () => filtered.reduce((sum, t) => sum + (t.pnl ?? 0), 0),
    [filtered]
  );

  const wins = useMemo(() => filtered.filter((t) => (t.pnl ?? 0) > 0), [filtered]);
  const losses = useMemo(() => filtered.filter((t) => (t.pnl ?? 0) < 0), [filtered]);
  const winRate = useMemo(
    () => (filtered.length ? (wins.length / filtered.length) * 100 : 0),
    [filtered.length, wins.length]
  );
  const tradeCount = filtered.length;

  const totalVolume = useMemo(
    () => filtered.reduce((sum, t) => sum + t.size * t.price, 0),
    [filtered]
  );
  const totalFees = useMemo(
    () => filtered.reduce((sum, t) => sum + t.fee, 0),
    [filtered]
  );

  const avgTradeDuration = useMemo(() => {
    const withDuration = filtered.filter((t) => t.durationMs != null && t.durationMs > 0);
    if (!withDuration.length) return 0;
    return withDuration.reduce((s, t) => s + (t.durationMs ?? 0), 0) / withDuration.length;
  }, [filtered]);

  const longTrades = useMemo(() => filtered.filter((t) => t.side === 'long' || t.side === 'buy'), [filtered]);
  const shortTrades = useMemo(() => filtered.filter((t) => t.side === 'short' || t.side === 'sell'), [filtered]);
  const longShortRatio = useMemo(() => {
    if (shortTrades.length === 0) return longTrades.length;
    return longTrades.length / shortTrades.length;
  }, [longTrades.length, shortTrades.length]);

  const largestGain = useMemo(
    () => (filtered.length ? Math.max(...filtered.map((t) => t.pnl ?? 0), 0) : 0),
    [filtered]
  );
  const largestLoss = useMemo(
    () => (filtered.length ? Math.min(...filtered.map((t) => t.pnl ?? 0), 0) : 0),
    [filtered]
  );
  const avgWin = useMemo(
    () => (wins.length ? wins.reduce((s, t) => s + (t.pnl ?? 0), 0) / wins.length : 0),
    [wins]
  );
  const avgLoss = useMemo(
    () => (losses.length ? losses.reduce((s, t) => s + (t.pnl ?? 0), 0) / losses.length : 0),
    [losses]
  );

  const grossProfit = useMemo(() => wins.reduce((s, t) => s + (t.pnl ?? 0), 0), [wins]);
  const grossLoss = useMemo(() => Math.abs(losses.reduce((s, t) => s + (t.pnl ?? 0), 0)), [losses]);
  const profitFactor = useMemo(
    () => (grossLoss === 0 ? (grossProfit > 0 ? Infinity : 0) : grossProfit / grossLoss),
    [grossProfit, grossLoss]
  );

  const dailyPnL = useMemo((): DailyPnL[] => {
    const byDay = new Map<string, number>();
    for (const t of filtered) {
      const d = format(startOfDay(t.timestamp), 'yyyy-MM-dd');
      byDay.set(d, (byDay.get(d) ?? 0) + (t.pnl ?? 0));
    }
    const dates = Array.from(byDay.keys()).sort();
    let peak = 0;
    let cum = 0;
    return dates.map((date) => {
      const pnl = byDay.get(date) ?? 0;
      cum += pnl;
      peak = Math.max(peak, cum);
      const drawdown = peak - cum;
      return {
        date,
        pnl,
        cumulativePnL: cum,
        drawdown,
        peakCumulative: peak,
      };
    });
  }, [filtered]);

  const maxDrawdown = useMemo(
    () => (dailyPnL.length ? Math.max(...dailyPnL.map((d) => d.drawdown)) : 0),
    [dailyPnL]
  );

  const { currentWinStreak, currentLossStreak } = useMemo(() => {
    let winStreak = 0;
    let lossStreak = 0;
    for (let i = filtered.length - 1; i >= 0; i--) {
      const pnl = filtered[i].pnl ?? 0;
      if (pnl > 0) {
        if (lossStreak > 0) break;
        winStreak++;
      } else if (pnl < 0) {
        if (winStreak > 0) break;
        lossStreak++;
      }
    }
    return { currentWinStreak: winStreak, currentLossStreak: lossStreak };
  }, [filtered]);

  const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const heatmapData = useMemo((): HeatmapCell[] => {
    const grid = new Map<string, { pnl: number; count: number }>();
    for (let w = 0; w < 7; w++) {
      for (let h = 0; h < 24; h++) {
        grid.set(`${w}-${h}`, { pnl: 0, count: 0 });
      }
    }
    for (const t of filtered) {
      const d = new Date(t.timestamp);
      const w = getDay(d);
      const h = getHours(d);
      const key = `${w}-${h}`;
      const cur = grid.get(key)!;
      cur.pnl += t.pnl ?? 0;
      cur.count += 1;
    }
    return Array.from(grid.entries()).map(([key, v]) => {
      const [w, h] = key.split('-').map(Number);
      return {
        weekday: w,
        weekdayLabel: WEEKDAY_LABELS[w],
        hour: h,
        hourLabel: `${h.toString().padStart(2, '0')}:00`,
        pnl: v.pnl,
        tradeCount: v.count,
      };
    });
  }, [filtered]);

  const periodComparison = useMemo((): PeriodComparison | null => {
    const from = filters.dateRange.from.getTime();
    const to = filters.dateRange.to.getTime();
    const span = to - from;
    if (span <= 0) return null;
    const prevTo = from - 1;
    const prevFrom = prevTo - span;
    const prevTrades = filterTrades(trades, filters.symbol, { from: new Date(prevFrom), to: new Date(prevTo) });
    const prevPnL = prevTrades.reduce((s, t) => s + (t.pnl ?? 0), 0);
    const prevWins = prevTrades.filter((t) => (t.pnl ?? 0) > 0).length;
    return {
      currentPnL: totalPnL,
      previousPnL: prevPnL,
      currentWinRate: winRate,
      previousWinRate: prevTrades.length ? (prevWins / prevTrades.length) * 100 : 0,
      currentTrades: tradeCount,
      previousTrades: prevTrades.length,
    };
  }, [trades, filters, totalPnL, winRate, tradeCount]);

  const sessionMetrics = useMemo((): SessionMetric[] => {
    const sessions = ['Asia', 'London', 'NY'];
    const bySession = new Map<string, { pnl: number; count: number; volume: number }>();
    sessions.forEach((s) => bySession.set(s, { pnl: 0, count: 0, volume: 0 }));
    for (const t of filtered) {
      const h = getHours(t.timestamp);
      const session = h < 8 ? 'Asia' : h < 16 ? 'London' : 'NY';
      const cur = bySession.get(session)!;
      cur.pnl += t.pnl ?? 0;
      cur.count += 1;
      cur.volume += t.size * t.price;
    }
    return sessions.map((session) => {
      const d = bySession.get(session)!;
      return { session, pnl: d.pnl, tradeCount: d.count, volume: d.volume };
    });
  }, [filtered]);

  const timeOfDayMetrics = useMemo((): TimeOfDayBucket[] => {
    const buckets = Array.from({ length: 24 }, (_, i) => ({
      hour: i,
      label: `${i.toString().padStart(2, '0')}:00`,
      pnl: 0,
      tradeCount: 0,
    }));
    for (const t of filtered) {
      const h = getHours(t.timestamp);
      buckets[h].pnl += t.pnl ?? 0;
      buckets[h].tradeCount += 1;
    }
    return buckets;
  }, [filtered]);

  const feeBreakdown = useMemo((): FeeBreakdown[] => {
    const byCurrency = new Map<string, number>();
    for (const t of filtered) {
      const key = t.feeCurrency;
      byCurrency.set(key, (byCurrency.get(key) ?? 0) + t.fee);
    }
    const total = totalFees || 1;
    return Array.from(byCurrency.entries()).map(([type, amount]) => ({
      type,
      amount,
      currency: type,
      percentOfTotal: (amount / total) * 100,
    }));
  }, [filtered, totalFees]);

  const orderTypePerformance = useMemo((): OrderTypePerformance[] => {
    const byType = new Map<OrderType, { pnl: number; count: number; wins: number; volume: number }>();
    (['limit', 'market', 'ioc'] as const).forEach((ot) =>
      byType.set(ot, { pnl: 0, count: 0, wins: 0, volume: 0 })
    );
    for (const t of filtered) {
      const cur = byType.get(t.orderType)!;
      cur.pnl += t.pnl ?? 0;
      cur.count += 1;
      if ((t.pnl ?? 0) > 0) cur.wins += 1;
      cur.volume += t.size * t.price;
    }
    return Array.from(byType.entries()).map(([orderType, d]) => ({
      orderType,
      tradeCount: d.count,
      totalPnL: d.pnl,
      avgPnL: d.count ? d.pnl / d.count : 0,
      winRate: d.count ? (d.wins / d.count) * 100 : 0,
      volume: d.volume,
    }));
  }, [filtered]);

  return {
    filteredTrades: filtered,
    totalPnL,
    winRate,
    tradeCount,
    totalVolume,
    totalFees,
    avgTradeDuration,
    longShortRatio,
    longCount: longTrades.length,
    shortCount: shortTrades.length,
    largestGain,
    largestLoss,
    avgWin,
    avgLoss,
    profitFactor,
    maxDrawdown,
    currentWinStreak,
    currentLossStreak,
    dailyPnL,
    heatmapData,
    periodComparison,
    sessionMetrics,
    timeOfDayMetrics,
    feeBreakdown,
    orderTypePerformance,
  };
}
