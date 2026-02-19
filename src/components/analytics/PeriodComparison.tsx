import type { PeriodComparison as PeriodComparisonType } from '../../types/analytics';
import { formatUsd } from '../../utils/format';
import './PeriodComparison.css';

interface PeriodComparisonProps {
  data: PeriodComparisonType | null;
}

function formatChange(current: number, previous: number, formatter: (n: number) => string): string {
  if (previous === 0) return current === 0 ? '—' : formatter(current);
  const pct = ((current - previous) / Math.abs(previous)) * 100;
  const sign = pct >= 0 ? '+' : '';
  return `${sign}${pct.toFixed(1)}%`;
}

export function PeriodComparison({ data }: PeriodComparisonProps) {
  if (!data) return null;

  const pnlChange = formatChange(data.currentPnL, data.previousPnL, (n) => formatUsd(n, { signed: true }));
  const winRateChange = formatChange(data.currentWinRate, data.previousWinRate, (n) => `${n.toFixed(1)}%`);

  const pnlUp = data.currentPnL >= data.previousPnL;
  const winRateUp = data.currentWinRate >= data.previousWinRate;

  return (
    <div className="period-comparison">
      <span className="period-comparison-label">vs previous period</span>
      <div className="period-comparison-items">
        <div className="period-item">
          <span className="period-item-name">PnL</span>
          <span className={`period-item-value ${pnlUp ? 'text-positive' : 'text-negative'}`}>
            {pnlChange}
          </span>
        </div>
        <div className="period-item">
          <span className="period-item-name">Win rate</span>
          <span className={`period-item-value ${winRateUp ? 'text-positive' : 'text-negative'}`}>
            {winRateChange}
          </span>
        </div>
        <div className="period-item">
          <span className="period-item-name">Trades</span>
          <span className="period-item-value">{data.currentTrades} vs {data.previousTrades}</span>
        </div>
      </div>
    </div>
  );
}
