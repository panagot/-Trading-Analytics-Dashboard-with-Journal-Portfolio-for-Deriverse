import { format } from 'date-fns';
import type { DateRange } from '../../hooks/useAnalytics';
import type { Trade } from '../../types/analytics';
import { exportTradesCsv, exportSummaryCsv } from '../../utils/exportCsv';
import './FiltersBar.css';

interface FiltersBarProps {
  symbol: string;
  onSymbolChange: (s: string) => void;
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
  symbolOptions: string[];
  trades?: Trade[];
  summary?: {
    totalPnL: number;
    winRate: number;
    tradeCount: number;
    totalVolume: number;
    totalFees: number;
    profitFactor: number;
    maxDrawdown: number;
  };
}

export function FiltersBar({
  symbol,
  onSymbolChange,
  dateRange,
  onDateRangeChange,
  symbolOptions,
  trades = [],
  summary,
}: FiltersBarProps) {
  const setPreset = (days: number) => {
    const to = new Date();
    const from = new Date(to);
    from.setDate(from.getDate() - days);
    from.setHours(0, 0, 0, 0);
    onDateRangeChange({ from, to });
  };

  const safeFormatDate = (d: Date) => (Number.isNaN(d.getTime()) ? '' : format(d, 'yyyy-MM-dd'));

  const handleFromChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = new Date(e.target.value);
    if (!Number.isNaN(next.getTime())) onDateRangeChange({ ...dateRange, from: next });
  };
  const handleToChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = new Date(e.target.value);
    if (!Number.isNaN(next.getTime())) onDateRangeChange({ ...dateRange, to: next });
  };

  return (
    <div className="filters-bar">
      <div className="filter-group">
        <label className="filter-label" htmlFor="filter-symbol">
          Symbol
        </label>
        <select
          id="filter-symbol"
          className="filter-select"
          value={symbol}
          onChange={(e) => onSymbolChange(e.target.value)}
          aria-label="Filter by symbol"
        >
          {symbolOptions.map((opt) => (
            <option key={opt || 'all'} value={opt}>
              {opt || 'All symbols'}
            </option>
          ))}
        </select>
      </div>
      <div className="filter-group">
        <label className="filter-label">Date range</label>
        <div className="date-range-inputs">
          <input
            id="filter-date-from"
            type="date"
            className="filter-input"
            value={safeFormatDate(dateRange.from)}
            onChange={handleFromChange}
            aria-label="Start date"
          />
          <span className="date-sep">→</span>
          <input
            id="filter-date-to"
            type="date"
            className="filter-input"
            value={safeFormatDate(dateRange.to)}
            onChange={handleToChange}
            aria-label="End date"
          />
        </div>
      </div>
      <div className="filter-group presets">
        <button type="button" className="preset-btn" onClick={() => setPreset(7)}>
          7D
        </button>
        <button type="button" className="preset-btn" onClick={() => setPreset(30)}>
          30D
        </button>
        <button type="button" className="preset-btn" onClick={() => setPreset(90)}>
          90D
        </button>
      </div>
      <div className="filter-group export-group">
        <label className="filter-label">Export</label>
        <div className="export-btns">
          <button
            type="button"
            className="export-btn"
            onClick={() => exportTradesCsv(trades)}
            disabled={!trades.length}
            title="Download trade history as CSV"
          >
            Trades CSV
          </button>
          <button
            type="button"
            className="export-btn"
            onClick={() =>
              summary &&
              exportSummaryCsv({
                ...summary,
                profitFactor: summary.profitFactor,
                periodFrom: format(dateRange.from, 'yyyy-MM-dd'),
                periodTo: format(dateRange.to, 'yyyy-MM-dd'),
              })
            }
            disabled={!summary}
            title="Download analytics summary as CSV"
          >
            Summary CSV
          </button>
        </div>
      </div>
    </div>
  );
}
