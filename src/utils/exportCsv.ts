/** Escape a CSV cell so commas, quotes, and newlines don't break the file. */
function escapeCsvCell(v: unknown): string {
  return '"' + String(v ?? '').replace(/"/g, '""') + '"';
}

/**
 * Export trade history to CSV format.
 */
export function exportTradesCsv(
  trades: Array<{
    id: string;
    symbol: string;
    side: string;
    orderType: string;
    size: number;
    price: number;
    fee: number;
    feeCurrency: string;
    timestamp: number;
    durationMs?: number;
    pnl?: number;
    annotation?: string;
  }>,
  filename = 'deriverse-trade-history.csv'
): void {
  const headers = [
    'Time (UTC)',
    'Symbol',
    'Side',
    'Order Type',
    'Size',
    'Price',
    'Fee',
    'Fee Currency',
    'PnL',
    'Duration (ms)',
    'Annotation',
  ];
  const rows = trades.map((t) => [
    new Date(t.timestamp).toISOString(),
    t.symbol,
    t.side,
    t.orderType,
    t.size.toFixed(6),
    t.price.toFixed(2),
    t.fee.toFixed(4),
    t.feeCurrency,
    t.pnl != null ? t.pnl.toFixed(2) : '',
    t.durationMs ?? '',
    t.annotation ?? '',
  ]);
  const csv = [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.map(escapeCsvCell).join(','))].join('\n');
  downloadBlob(csv, filename, 'text/csv;charset=utf-8');
}

/**
 * Export summary metrics to CSV.
 */
export function exportSummaryCsv(
  summary: {
    totalPnL: number;
    winRate: number;
    tradeCount: number;
    totalVolume: number;
    totalFees: number;
    profitFactor: number | string;
    maxDrawdown: number;
    periodFrom: string;
    periodTo: string;
  },
  filename = 'deriverse-analytics-summary.csv'
): void {
  const pf = summary.profitFactor === Infinity ? 'Infinity' : String(summary.profitFactor);
  const rows = [
    ['Metric', 'Value'],
    ['Period From', summary.periodFrom],
    ['Period To', summary.periodTo],
    ['Total PnL', summary.totalPnL.toFixed(2)],
    ['Win Rate (%)', summary.winRate.toFixed(2)],
    ['Trade Count', String(summary.tradeCount)],
    ['Total Volume', summary.totalVolume.toFixed(2)],
    ['Total Fees', summary.totalFees.toFixed(2)],
    ['Profit Factor', pf],
    ['Max Drawdown', summary.maxDrawdown.toFixed(2)],
  ];
  const csv = rows.map((r) => r.map(escapeCsvCell).join(',')).join('\n');
  downloadBlob(csv, filename, 'text/csv;charset=utf-8');
}

function downloadBlob(content: string, filename: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
