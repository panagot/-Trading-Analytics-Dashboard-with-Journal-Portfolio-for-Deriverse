import { useMemo } from 'react';
import type { useAnalytics } from '../../hooks/useAnalytics';
import { InfoIcon } from '../ui/Tooltip';
import { formatUsd, formatDuration } from '../../utils/format';
import './OverviewCards.css';

type Analytics = ReturnType<typeof useAnalytics>;

export function OverviewCards({ analytics }: { analytics: Analytics }) {
  const {
    totalPnL,
    winRate,
    tradeCount,
    totalVolume,
    totalFees,
    avgTradeDuration,
    longShortRatio,
    longCount,
    shortCount,
    profitFactor,
    maxDrawdown,
    currentWinStreak,
    currentLossStreak,
  } = analytics;

  const pnlPositive = totalPnL >= 0;
  const profitFactorDisplay =
    profitFactor === Infinity ? '∞' : profitFactor.toFixed(2);

  const cards = useMemo(
    () => [
      {
        label: 'Total PnL',
        value: formatUsd(totalPnL, { signed: true }),
        variant: pnlPositive ? 'positive' : 'negative',
        sub: `${tradeCount} trades`,
        tooltip: 'Net profit or loss over the selected period.',
      },
      {
        label: 'Win rate',
        value: `${winRate.toFixed(1)}%`,
        variant: winRate >= 50 ? 'positive' : 'negative',
        sub: `${tradeCount} trades`,
        tooltip: 'Percentage of trades that were profitable.',
      },
      {
        label: 'Profit factor',
        value: profitFactorDisplay,
        variant: profitFactor >= 1 ? 'positive' : 'negative',
        sub: 'Gross profit ÷ |gross loss|',
        tooltip: 'Ratio of gross profit to gross loss. Above 1 means profitable.',
      },
      {
        label: 'Max drawdown',
        value: formatUsd(maxDrawdown),
        variant: 'neutral',
        sub: 'Peak-to-trough decline',
        tooltip: 'Largest drop from a cumulative PnL peak to a trough.',
      },
      {
        label: 'Volume',
        value: `$${totalVolume.toLocaleString('en-US', { maximumFractionDigits: 0 })}`,
        variant: 'neutral',
        sub: 'Trading volume',
        tooltip: 'Total notional value traded (size × price).',
      },
      {
        label: 'Total fees',
        value: formatUsd(totalFees),
        variant: 'neutral',
        sub: 'Cumulative fees',
        tooltip: 'Sum of all fees paid in the period.',
      },
      {
        label: 'Avg duration',
        value: formatDuration(avgTradeDuration),
        variant: 'neutral',
        sub: 'Per trade',
        tooltip: 'Average time from entry to exit per trade.',
      },
      {
        label: 'Long / Short',
        value: longShortRatio.toFixed(2),
        variant: 'neutral',
        sub: `${longCount} long · ${shortCount} short`,
        tooltip: 'Ratio of long to short trades. Shows directional bias.',
      },
      {
        label: 'Streak',
        value:
          currentWinStreak > 0
            ? `W${currentWinStreak}`
            : currentLossStreak > 0
              ? `L${currentLossStreak}`
              : '—',
        variant:
          currentWinStreak > 0 ? 'positive' : currentLossStreak > 0 ? 'negative' : 'neutral',
        sub: 'Current win/loss streak',
        tooltip: 'Consecutive winning (W) or losing (L) trades at end of period.',
      },
    ],
    [
      totalPnL,
      pnlPositive,
      tradeCount,
      winRate,
      totalVolume,
      totalFees,
      avgTradeDuration,
      longShortRatio,
      longCount,
      shortCount,
      profitFactor,
      profitFactorDisplay,
      maxDrawdown,
      currentWinStreak,
      currentLossStreak,
    ]
  );

  return (
    <div className="overview-cards">
      {cards.map((card) => (
        <div key={card.label} className={`overview-card overview-card--${card.variant}`}>
          <span className="overview-card-label">
            {card.label}
            {card.tooltip && <InfoIcon title={card.tooltip} />}
          </span>
          <span className="overview-card-value">{card.value}</span>
          {card.sub && <span className="overview-card-sub">{card.sub}</span>}
        </div>
      ))}
    </div>
  );
}
