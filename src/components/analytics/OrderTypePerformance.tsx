import type { OrderTypePerformance as OrderTypePerformanceType } from '../../types/analytics';
import { formatUsd } from '../../utils/format';
import './OrderTypePerformance.css';

interface OrderTypePerformanceProps {
  data: OrderTypePerformanceType[];
}

export function OrderTypePerformance({ data }: OrderTypePerformanceProps) {
  const filtered = data.filter((d) => d.tradeCount > 0);

  if (!filtered.length) {
    return (
      <div className="order-type-empty">
        No order type data for the selected period.
      </div>
    );
  }

  return (
    <div className="order-type-perf">
      <table className="order-type-table">
        <thead>
          <tr>
            <th>Order type</th>
            <th>Trades</th>
            <th>Total PnL</th>
            <th>Avg PnL</th>
            <th>Win rate</th>
            <th>Volume</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((row) => (
            <tr key={row.orderType}>
              <td className="cell-type">{row.orderType}</td>
              <td className="cell-num">{row.tradeCount}</td>
              <td
                className={`cell-num ${
                  row.totalPnL >= 0 ? 'text-positive' : 'text-negative'
                }`}
              >
                {formatUsd(row.totalPnL, { signed: true })}
              </td>
              <td
                className={`cell-num ${
                  row.avgPnL >= 0 ? 'text-positive' : 'text-negative'
                }`}
              >
                {formatUsd(row.avgPnL, { signed: true })}
              </td>
              <td className="cell-num">{row.winRate.toFixed(1)}%</td>
              <td className="cell-num">
                ${row.volume.toLocaleString('en-US', { maximumFractionDigits: 0 })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
