import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import type { OrderRecord } from '../types';
import { formatINR, getOrderTotal, parseFirestoreDate } from '../lib/format';
import { ChartSkeleton } from './Skeletons';

interface RevenueChartProps {
  orders: OrderRecord[];
  loading: boolean;
}

interface DayPoint {
  dateKey: string;
  label: string;
  revenue: number;
  count: number;
}

function getLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function RevenueChart({ orders, loading }: RevenueChartProps) {
  const { points, total30Day, completedCount30Day } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dayMap = new Map<string, DayPoint>();
    const list: DayPoint[] = [];

    for (let i = 29; i >= 0; i -= 1) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = getLocalDateKey(d);
      const point: DayPoint = {
        dateKey: key,
        label: new Intl.DateTimeFormat('en-IN', {
          day: 'numeric',
          month: 'short',
        }).format(d),
        revenue: 0,
        count: 0,
      };
      dayMap.set(key, point);
      list.push(point);
    }

    let total = 0;
    let count = 0;

    for (const order of orders) {
      if (order.status !== 'Completed') continue;
      const d = parseFirestoreDate(order.createdAt);
      if (!d) continue;
      const key = getLocalDateKey(d);
      const target = dayMap.get(key);
      if (!target) continue;
      const amount = getOrderTotal(order);
      target.revenue += amount;
      target.count += 1;
      total += amount;
      count += 1;
    }

    return {
      points: list,
      total30Day: total,
      completedCount30Day: count,
    };
  }, [orders]);

  return (
    <section className="glass-surface rounded-[28px] p-5 sm:p-6">
      <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-[#0f172a]">
            30-Day Revenue
          </h2>
          <p className="text-xs text-[#64748b]">
            Calculated from Completed orders over the last 30 days
          </p>
        </div>
        <div className="flex items-baseline gap-2.5">
          <span className="font-display tabular-nums text-2xl font-bold text-[#0f172a]">
            {formatINR(total30Day)}
          </span>
          <span className="tabular-nums text-xs text-[#64748b]">
            {completedCount30Day} completed
          </span>
        </div>
      </div>

      {loading ? (
        <ChartSkeleton />
      ) : total30Day === 0 ? (
        <div className="neu-input flex h-[280px] flex-col items-center justify-center rounded-[22px] p-6 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2563eb]/10 text-[#2563eb]">
            <TrendingUp className="h-5 w-5" />
          </div>
          <p className="font-display text-sm font-semibold text-[#0f172a]">
            No completed revenue in the last 30 days
          </p>
          <p className="mt-1 max-w-sm text-xs text-[#64748b]">
            Once orders are marked as Completed, daily revenue trends will plot
            automatically here.
          </p>
        </div>
      ) : (
        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={points}
              margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="revenueAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity={0.32} />
                  <stop offset="55%" stopColor="#0ea5e9" stopOpacity={0.12} />
                  <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="revenueLineStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#2563eb" />
                  <stop offset="100%" stopColor="#0ea5e9" />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="rgba(148, 163, 184, 0.22)"
                strokeDasharray="4 4"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: '#64748b', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                minTickGap={26}
              />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={58}
                tickFormatter={(value: number) => {
                  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
                  if (value >= 1000) return `₹${Math.round(value / 1000)}k`;
                  return `₹${value}`;
                }}
              />
              <Tooltip
                cursor={{ stroke: 'rgba(37,99,235,0.28)', strokeWidth: 1.5 }}
                content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const data = payload[0].payload as DayPoint;
                  return (
                    <div className="glass-modal rounded-2xl px-3.5 py-2.5 text-xs">
                      <p className="font-medium text-[#64748b]">{data.label}</p>
                      <p className="font-display tabular-nums mt-1 text-base font-bold text-[#0f172a]">
                        {formatINR(data.revenue)}
                      </p>
                      <p className="tabular-nums text-[11px] text-[#475569]">
                        {data.count} {data.count === 1 ? 'order' : 'orders'}
                      </p>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="url(#revenueLineStroke)"
                strokeWidth={2.5}
                fill="url(#revenueAreaFill)"
                activeDot={{
                  r: 5,
                  fill: '#2563eb',
                  stroke: '#ffffff',
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
