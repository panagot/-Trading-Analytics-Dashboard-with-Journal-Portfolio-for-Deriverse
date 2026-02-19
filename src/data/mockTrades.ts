import { subDays } from 'date-fns';
import type { Trade, OrderType } from '../types/analytics';

const SYMBOLS = ['SOL/USDC', 'BTC/USDC', 'ETH/USDC', 'BONK/USDC'];
const ORDER_TYPES: OrderType[] = ['limit', 'market', 'ioc'];

function randomIn(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function genTrade(dayOffset: number, id: number): Trade {
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  const date = subDays(base, dayOffset);
  const timestamp = date.getTime() + Math.floor(randomIn(0, 24 * 60 * 60 * 1000));
  const side = Math.random() > 0.5 ? 'long' : 'short';
  const price = randomIn(70, 90);
  const size = randomIn(0.1, 5);
  const fee = size * price * randomIn(0.0005, 0.002);
  const pnl = (Math.random() - 0.45) * 80;
  const durationMs = Math.floor(randomIn(60_000, 3600_000));
  return {
    id: `trade-${id}`,
    symbol: pick(SYMBOLS),
    side,
    orderType: pick(ORDER_TYPES),
    size,
    price,
    fee,
    feeCurrency: 'USDC',
    timestamp,
    durationMs,
    pnl,
    pnlPercent: (pnl / (size * price)) * 100,
    annotation: id % 7 === 0 ? `Note for trade ${id}` : undefined,
  };
}

export function getMockTrades(count: number = 120): Trade[] {
  const trades: Trade[] = [];
  for (let i = 0; i < count; i++) {
    trades.push(genTrade(Math.floor(i / 4), i + 1));
  }
  return trades.sort((a, b) => a.timestamp - b.timestamp);
}

export const MOCK_TRADES = getMockTrades();
