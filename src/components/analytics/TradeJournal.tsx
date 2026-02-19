import { useMemo } from 'react';
import { format } from 'date-fns';
import type { TradeWithAnnotation } from '../../types/analytics';
import { formatUsd } from '../../utils/format';
import './TradeJournal.css';

interface TradeJournalProps {
  trades: TradeWithAnnotation[];
}

export function TradeJournal({ trades }: TradeJournalProps) {
  const byDay = useMemo(() => {
    const map = new Map<string, TradeWithAnnotation[]>();
    const sorted = [...trades].sort((a, b) => b.timestamp - a.timestamp);
    for (const t of sorted) {
      const day = format(t.timestamp, 'yyyy-MM-dd');
      if (!map.has(day)) map.set(day, []);
      map.get(day)!.push(t);
    }
    return Array.from(map.entries()).map(([date, dayTrades]) => {
      const dayPnL = dayTrades.reduce((s, x) => s + (x.pnl ?? 0), 0);
      const wins = dayTrades.filter((x) => (x.pnl ?? 0) > 0).length;
      return {
        date,
        label: format(new Date(date), 'EEE, MMM d, yyyy'),
        trades: dayTrades,
        dayPnL,
        winCount: wins,
        lossCount: dayTrades.length - wins,
      };
    });
  }, [trades]);

  if (!trades.length) {
    return (
      <div className="trade-journal-empty">
        <p>No trades in the selected period.</p>
        <p className="trade-journal-empty-hint">Adjust filters or connect your wallet to see your journal.</p>
      </div>
    );
  }

  return (
    <div className="trade-journal">
      {byDay.map((day) => (
        <article key={day.date} className="journal-day">
          <header className="journal-day-header">
            <time className="journal-day-date">{day.label}</time>
            <div className="journal-day-stats">
              <span className={day.dayPnL >= 0 ? 'text-positive' : 'text-negative'}>
                {formatUsd(day.dayPnL, { signed: true })}
              </span>
              <span className="journal-day-meta">
                {day.trades.length} trades · {day.winCount}W / {day.lossCount}L
              </span>
            </div>
          </header>
          <ul className="journal-day-trades">
            {day.trades.map((t) => (
              <li key={t.id} className="journal-trade">
                <span className="journal-trade-time">{format(t.timestamp, 'HH:mm')}</span>
                <span className="journal-trade-symbol">{t.symbol}</span>
                <span className={`journal-trade-side side-${t.side}`}>{t.side}</span>
                <span className={`journal-trade-pnl ${(t.pnl ?? 0) >= 0 ? 'text-positive' : 'text-negative'}`}>
                  {t.pnl != null ? formatUsd(t.pnl, { signed: true }) : '—'}
                </span>
                {t.annotation ? (
                  <blockquote className="journal-trade-note">{t.annotation}</blockquote>
                ) : null}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
