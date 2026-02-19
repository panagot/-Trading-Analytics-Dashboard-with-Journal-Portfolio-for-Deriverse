import type { FeeBreakdown } from '../../types/analytics';
import { formatUsd } from '../../utils/format';
import './FeeComposition.css';

interface FeeCompositionProps {
  breakdown: FeeBreakdown[];
  totalFees: number;
}

export function FeeComposition({ breakdown, totalFees }: FeeCompositionProps) {
  if (!breakdown.length) {
    return (
      <div className="fee-composition-empty">
        No fee data for the selected period.
      </div>
    );
  }

  return (
    <div className="fee-composition">
      <div className="fee-total">
        Cumulative fees: <strong>{formatUsd(totalFees)}</strong>
      </div>
      <div className="fee-bars">
        {breakdown.map((item) => (
          <div key={item.type} className="fee-row">
            <div className="fee-meta">
              <span className="fee-currency">{item.type}</span>
              <span className="fee-amount">{formatUsd(item.amount)}</span>
            </div>
            <div className="fee-bar-bg">
              <div
                className="fee-bar-fill"
                style={{ width: `${Math.min(100, item.percentOfTotal)}%` }}
              />
            </div>
            <span className="fee-pct">{item.percentOfTotal.toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
