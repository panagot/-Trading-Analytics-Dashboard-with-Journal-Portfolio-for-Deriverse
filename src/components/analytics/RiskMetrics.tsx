import type { useAnalytics } from '../../hooks/useAnalytics';
import { formatUsd } from '../../utils/format';
import './RiskMetrics.css';

type Analytics = ReturnType<typeof useAnalytics>;

export function RiskMetrics({ analytics }: { analytics: Analytics }) {
  const {
    largestGain,
    largestLoss,
    avgWin,
    avgLoss,
  } = analytics;

  const items = [
    { label: 'Largest gain', value: formatUsd(largestGain, { signed: true }), positive: true },
    { label: 'Largest loss', value: formatUsd(largestLoss, { signed: true }), positive: false },
    { label: 'Average win', value: formatUsd(avgWin, { signed: true }), positive: true },
    { label: 'Average loss', value: formatUsd(avgLoss, { signed: true }), positive: false },
  ];

  return (
    <div className="risk-metrics">
      {items.map((item) => (
        <div key={item.label} className="risk-item">
          <span className="risk-label">{item.label}</span>
          <span className={`risk-value ${item.positive ? 'text-positive' : 'text-negative'}`}>
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}
