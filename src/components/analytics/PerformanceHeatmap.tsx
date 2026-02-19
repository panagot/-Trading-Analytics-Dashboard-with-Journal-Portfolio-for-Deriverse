import { useMemo } from 'react';
import type { HeatmapCell } from '../../types/analytics';
import { Tooltip } from '../ui/Tooltip';
import { formatUsd } from '../../utils/format';
import './PerformanceHeatmap.css';

interface PerformanceHeatmapProps {
  cells: HeatmapCell[];
}

export function PerformanceHeatmap({ cells }: PerformanceHeatmapProps) {
  const hasNoTrades = cells.every((c) => c.tradeCount === 0);
  if (hasNoTrades) {
    return (
      <div className="charts-empty">
        <p>No trades in this period to show heatmap.</p>
        <p className="charts-empty-hint">Select a date range with trades to see PnL by weekday and hour.</p>
      </div>
    );
  }

  const { grid, minPnl, maxPnl } = useMemo(() => {
    const byKey = new Map<string, HeatmapCell>();
    cells.forEach((c) => byKey.set(`${c.weekday}-${c.hour}`, c));
    let min = 0;
    let max = 0;
    cells.forEach((c) => {
      if (c.pnl < min) min = c.pnl;
      if (c.pnl > max) max = c.pnl;
    });
    return {
      grid: byKey,
      minPnl: min,
      maxPnl: max,
    };
  }, [cells]);

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const hours = Array.from({ length: 24 }, (_, i) => i);

  const getIntensity = (pnl: number) => {
    if (pnl === 0) return 0;
    const range = Math.max(Math.abs(maxPnl - minPnl), 1);
    return Math.min(1, Math.abs(pnl) / range);
  };

  return (
    <div className="performance-heatmap">
      <div className="heatmap-legend">
        <span className="heatmap-legend-label">PnL</span>
        <span className="heatmap-legend-min text-negative">{formatUsd(minPnl)}</span>
        <div className="heatmap-legend-bar" />
        <span className="heatmap-legend-max text-positive">{formatUsd(maxPnl)}</span>
      </div>
      <div className="heatmap-grid-wrap">
        <div className="heatmap-y-labels">
          {weekdays.map((d) => (
            <div key={d} className="heatmap-y-label">
              {d}
            </div>
          ))}
        </div>
        <div className="heatmap-scroll">
          <div className="heatmap-x-labels">
            {hours.map((h) => (
              <div key={h} className="heatmap-x-label">
                {h % 6 === 0 ? `${h}` : ''}
              </div>
            ))}
          </div>
          <div className="heatmap-grid">
            {weekdays.map((_, w) => (
              <div key={w} className="heatmap-row">
                {hours.map((h) => {
                  const cell = grid.get(`${w}-${h}`);
                  const pnl = cell?.pnl ?? 0;
                  const count = cell?.tradeCount ?? 0;
                  const intensity = getIntensity(pnl);
                  const isZero = pnl === 0 && count === 0;
                  const isPositive = pnl > 0;
                  return (
                    <Tooltip
                      key={h}
                      content={
                        count > 0
                          ? `${cell!.weekdayLabel} ${cell!.hourLabel}: ${formatUsd(pnl)} (${count} trades)`
                          : 'No trades'
                      }
                    >
                      <div
                        className={`heatmap-cell ${isZero ? 'heatmap-cell--empty' : ''} ${
                          !isZero && isPositive ? 'heatmap-cell--positive' : ''
                        } ${!isZero && !isPositive ? 'heatmap-cell--negative' : ''}`}
                        style={
                          !isZero
                            ? {
                                opacity: 0.3 + intensity * 0.7,
                              }
                            : undefined
                        }
                      />
                    </Tooltip>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
