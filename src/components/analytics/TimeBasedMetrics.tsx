import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { SessionMetric, TimeOfDayBucket } from '../../types/analytics';
import { formatUsd } from '../../utils/format';
import './TimeBasedMetrics.css';

interface TimeBasedMetricsProps {
  sessionMetrics: SessionMetric[];
  timeOfDayMetrics: TimeOfDayBucket[];
}

export function TimeBasedMetrics({
  sessionMetrics,
  timeOfDayMetrics,
}: TimeBasedMetricsProps) {
  const sessionData = sessionMetrics.map((m) => ({
    name: m.session,
    pnl: m.pnl,
    trades: m.tradeCount,
    volume: m.volume,
  }));

  const hourData = timeOfDayMetrics
    .filter((b) => b.tradeCount > 0)
    .map((b) => ({
      name: b.label,
      pnl: b.pnl,
      trades: b.tradeCount,
    }));

  const hasNoData = sessionData.every((d) => d.trades === 0) && hourData.length === 0;
  if (hasNoData) {
    return (
      <div className="charts-empty">
        <p>No time-based data for the selected period.</p>
        <p className="charts-empty-hint">Select a range with trades to see session and hourly performance.</p>
      </div>
    );
  }

  return (
    <div className="time-based-metrics">
      <div className="chart-wrap">
        <h3 className="chart-heading">By session (Asia / London / NY)</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={sessionData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
            <XAxis
              dataKey="name"
              tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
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
              formatter={(value: number, name: string) => [
                name === 'pnl' ? formatUsd(value) : value,
                name === 'pnl' ? 'PnL' : name === 'trades' ? 'Trades' : 'Volume',
              ]}
            />
            <Bar
              dataKey="pnl"
              fill="var(--accent)"
              radius={[4, 4, 0, 0]}
              name="PnL"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="chart-wrap">
        <h3 className="chart-heading">By time of day (hour)</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={hourData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
            <XAxis
              dataKey="name"
              tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
              interval={2}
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
              formatter={(value: number, name: string) => [
                name === 'pnl' ? formatUsd(value) : value,
                name === 'pnl' ? 'PnL' : 'Trades',
              ]}
            />
            <Bar
              dataKey="pnl"
              fill="var(--positive)"
              fillOpacity={0.8}
              radius={[4, 4, 0, 0]}
              name="PnL"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
