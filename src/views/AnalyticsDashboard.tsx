import { useState, useMemo, useCallback } from 'react';
import { subDays, startOfDay } from 'date-fns';
import { useAnalytics, type AnalyticsFilters, type DateRange } from '../hooks/useAnalytics';
import { MOCK_TRADES } from '../data/mockTrades';
import { OverviewCards } from '../components/analytics/OverviewCards';
import { FiltersBar } from '../components/analytics/FiltersBar';
import { PnLCharts } from '../components/analytics/PnLCharts';
import { TimeBasedMetrics } from '../components/analytics/TimeBasedMetrics';
import { TradeHistoryTable } from '../components/analytics/TradeHistoryTable';
import { FeeComposition } from '../components/analytics/FeeComposition';
import { OrderTypePerformance } from '../components/analytics/OrderTypePerformance';
import { RiskMetrics } from '../components/analytics/RiskMetrics';
import { PerformanceHeatmap } from '../components/analytics/PerformanceHeatmap';
import { PeriodComparison } from '../components/analytics/PeriodComparison';
import { TradeJournal } from '../components/analytics/TradeJournal';
import type { TradeWithAnnotation } from '../types/analytics';
import './AnalyticsDashboard.css';

const DEFAULT_DATE_RANGE: DateRange = {
  from: startOfDay(subDays(new Date(), 30)),
  to: new Date(),
};

const SYMBOL_OPTIONS = ['', 'SOL/USDC', 'BTC/USDC', 'ETH/USDC', 'BONK/USDC'];

export function AnalyticsDashboard() {
  const [symbol, setSymbol] = useState('');
  const [dateRange, setDateRange] = useState<DateRange>(DEFAULT_DATE_RANGE);
  const [annotations, setAnnotations] = useState<Record<string, string>>({});

  const filters: AnalyticsFilters = useMemo(
    () => ({ symbol, dateRange }),
    [symbol, dateRange]
  );

  const analytics = useAnalytics(MOCK_TRADES, filters);

  const tradesWithAnnotations: TradeWithAnnotation[] = useMemo(
    () =>
      analytics.filteredTrades.map((t) => ({
        ...t,
        annotation: annotations[t.id] ?? t.annotation,
      })),
    [analytics.filteredTrades, annotations]
  );

  const handleAnnotationChange = useCallback((tradeId: string, annotation: string) => {
    setAnnotations((prev) =>
      annotation ? { ...prev, [tradeId]: annotation } : (() => {
        const next = { ...prev };
        delete next[tradeId];
        return next;
      })()
    );
  }, []);

  return (
    <div className="analytics-dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title">
          <span className="dashboard-title-icon" aria-hidden>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="5" y="14" width="5" height="8" rx="1.5" fill="var(--accent)" opacity="0.85" />
              <rect x="11.5" y="9" width="5" height="13" rx="1.5" fill="var(--accent)" />
              <rect x="18" y="4" width="5" height="18" rx="1.5" fill="var(--positive)" />
            </svg>
          </span>
          Trading Analytics
        </h1>
        <p className="dashboard-subtitle">
          Journal & portfolio analysis for active traders
        </p>
      </div>

      <FiltersBar
        symbol={symbol}
        onSymbolChange={setSymbol}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        symbolOptions={SYMBOL_OPTIONS}
        trades={analytics.filteredTrades}
        summary={{
          totalPnL: analytics.totalPnL,
          winRate: analytics.winRate,
          tradeCount: analytics.tradeCount,
          totalVolume: analytics.totalVolume,
          totalFees: analytics.totalFees,
          profitFactor: analytics.profitFactor,
          maxDrawdown: analytics.maxDrawdown,
        }}
      />

      <PeriodComparison data={analytics.periodComparison} />

      <OverviewCards analytics={analytics} />

      <section className="dashboard-section">
        <h2 className="section-title">
          Performance & drawdown
          <span className="section-title-hint"> — Cumulative PnL and peak-to-trough decline</span>
        </h2>
        <PnLCharts dailyPnL={analytics.dailyPnL} />
      </section>

      <section className="dashboard-section">
        <h2 className="section-title">Performance heatmap (weekday × hour)</h2>
        <p className="section-desc">PnL by day of week and hour — spot your best and worst trading times.</p>
        <PerformanceHeatmap cells={analytics.heatmapData} />
      </section>

      <section className="dashboard-section">
        <h2 className="section-title">Time-based performance</h2>
        <TimeBasedMetrics
          sessionMetrics={analytics.sessionMetrics}
          timeOfDayMetrics={analytics.timeOfDayMetrics}
        />
      </section>

      <div className="dashboard-grid-2">
        <section className="dashboard-section">
          <h2 className="section-title">Risk metrics</h2>
          <RiskMetrics analytics={analytics} />
        </section>
        <section className="dashboard-section">
          <h2 className="section-title">Order type performance</h2>
          <OrderTypePerformance data={analytics.orderTypePerformance} />
        </section>
      </div>

      <section className="dashboard-section">
        <h2 className="section-title">Fee composition</h2>
        <FeeComposition breakdown={analytics.feeBreakdown} totalFees={analytics.totalFees} />
      </section>

      <section className="dashboard-section">
        <h2 className="section-title">Trade journal</h2>
        <p className="section-desc">Daily grouping with notes — review your performance by day.</p>
        <TradeJournal trades={tradesWithAnnotations} />
      </section>

      <section className="dashboard-section">
        <h2 className="section-title">Trade history</h2>
        <TradeHistoryTable
          trades={tradesWithAnnotations}
          onAnnotationChange={handleAnnotationChange}
        />
      </section>
    </div>
  );
}
