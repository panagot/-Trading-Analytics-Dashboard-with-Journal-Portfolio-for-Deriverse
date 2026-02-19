import { useState } from 'react';
import { format } from 'date-fns';
import type { TradeWithAnnotation } from '../../types/analytics';
import { formatUsd } from '../../utils/format';
import './TradeHistoryTable.css';

interface TradeHistoryTableProps {
  trades: TradeWithAnnotation[];
  onAnnotationChange?: (tradeId: string, annotation: string) => void;
}

export function TradeHistoryTable({
  trades,
  onAnnotationChange,
}: TradeHistoryTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const startEdit = (t: TradeWithAnnotation) => {
    setEditingId(t.id);
    setEditValue(t.annotation ?? '');
  };

  const saveEdit = (tradeId: string) => {
    onAnnotationChange?.(tradeId, editValue);
    setEditingId(null);
    setEditValue('');
  };

  if (!trades.length) {
    return (
      <div className="trade-history-empty">
        No trades in the selected period. Connect wallet or adjust filters.
      </div>
    );
  }

  return (
    <div className="trade-history-wrap">
      <div className="trade-history-scroll">
        <table className="trade-history-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Symbol</th>
              <th>Side</th>
              <th>Type</th>
              <th>Size</th>
              <th>Price</th>
              <th>Fee</th>
              <th>PnL</th>
              <th>Duration</th>
              <th>Annotation</th>
            </tr>
          </thead>
          <tbody>
            {[...trades].reverse().map((t) => (
              <tr key={t.id}>
                <td className="cell-mono">{format(t.timestamp, 'MMM d, HH:mm')}</td>
                <td>{t.symbol}</td>
                <td>
                  <span className={`side-badge side-${t.side}`}>{t.side}</span>
                </td>
                <td className="cell-mono">{t.orderType}</td>
                <td className="cell-num">{t.size.toFixed(4)}</td>
                <td className="cell-num">${t.price.toFixed(2)}</td>
                <td className="cell-num text-muted">${t.fee.toFixed(4)}</td>
                <td className={`cell-num ${(t.pnl ?? 0) >= 0 ? 'text-positive' : 'text-negative'}`}>
                  {t.pnl != null ? formatUsd(t.pnl, { signed: true }) : '—'}
                </td>
                <td className="cell-mono">
                  {t.durationMs != null
                    ? t.durationMs >= 60000
                      ? `${(t.durationMs / 60000).toFixed(0)}m`
                      : `${(t.durationMs / 1000).toFixed(0)}s`
                    : '—'}
                </td>
                <td className="cell-annotation">
                  {editingId === t.id ? (
                    <div className="annotation-edit">
                      <input
                        type="text"
                        className="annotation-input"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={() => saveEdit(t.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit(t.id);
                          if (e.key === 'Escape') {
                            setEditingId(null);
                            setEditValue('');
                          }
                        }}
                        autoFocus
                        placeholder="Add note..."
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="annotation-btn"
                      onClick={() => startEdit(t)}
                      title="Add or edit annotation"
                    >
                      {t.annotation ? (
                        <span className="annotation-text">{t.annotation}</span>
                      ) : (
                        <span className="annotation-placeholder">+ Note</span>
                      )}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
