import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
  Bar,
  CartesianGrid,
} from 'recharts';
import type { DailyPnL } from '../../types/analytics';
import { formatUsd } from '../../utils/format';
import './PnLCharts.css';

interface PnLChartsProps {
  dailyPnL: DailyPnL[];
}

export function PnLCharts({ dailyPnL }: PnLChartsProps) {
  if (!dailyPnL.length) {
    return (
      <div className="charts-empty">
        <p>No daily PnL data for the selected period.</p>
        <p className="charts-empty-hint">Select a date range with trades to see cumulative PnL and drawdown.</p>
      </div>
    );
  }

  return (
    <div className="pnl-charts">
      <div className="chart-wrap">
        <h3 className="chart-heading">Cumulative PnL</h3>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={dailyPnL} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
            <defs>
              <linearGradient id="pnlGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
            <XAxis
              dataKey="date"
              tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
              tickFormatter={(v) => v.slice(5)}
            />
            <YAxis
              tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                borderRadius: 8,
              }}
              labelStyle={{ color: 'var(--text-primary)' }}
              formatter={(value: number) => [formatUsd(value), 'Cumulative PnL']}
              labelFormatter={(label) => label}
            />
            <Area
              type="monotone"
              dataKey="cumulativePnL"
              stroke="var(--accent)"
              fill="url(#pnlGrad)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="chart-wrap">
        <h3 className="chart-heading">Drawdown</h3>
        <ResponsiveContainer width="100%" height={200}>
          <ComposedChart data={dailyPnL} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
            <XAxis
              dataKey="date"
              tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
              tickFormatter={(v) => v.slice(5)}
            />
            <YAxis
              tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                borderRadius: 8,
              }}
              formatter={(value: number) => [formatUsd(value), 'Drawdown']}
            />
            <Bar dataKey="drawdown" fill="var(--negative)" fillOpacity={0.7} radius={[4, 4, 0, 0]} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
