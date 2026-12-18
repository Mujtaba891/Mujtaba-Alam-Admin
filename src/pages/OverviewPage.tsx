import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  Clock,
  CheckCircle2,
  Users,
  ArrowRight,
  Eye,
  AlertCircle,
} from 'lucide-react';
import { useData } from '../components/DataProvider';
import { RevenueChart } from '../components/RevenueChart';
import { OrderModal } from '../components/OrderModal';
import { StatusBadge } from '../components/StatusBadge';
import { KpiSkeletonGrid, TableSkeleton } from '../components/Skeletons';
import { formatDate, formatINR, getOrderTotal } from '../lib/format';
import type { OrderRecord } from '../types';

export function OverviewPage() {
  const { orders, clients, loading, errors } = useData();
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  const stats = useMemo(() => {
    const completedOrders = orders.filter((o) => o.status === 'Completed');
    const pendingOrders = orders.filter((o) =>
      ['Pending Payment', 'In Progress', 'Awaiting User Payment'].includes(
        o.status ?? ''
      )
    );
    const totalRevenue = completedOrders.reduce(
      (sum, o) => sum + getOrderTotal(o),
      0
    );

    return {
      totalRevenue,
      pendingCount: pendingOrders.length,
      completedCount: completedOrders.length,
      clientsCount: clients.length,
    };
  }, [orders, clients]);

  const recentOrders = useMemo(() => orders.slice(0, 6), [orders]);

  // Keep modal data synced with real-time snapshot updates
  const activeModalOrder = useMemo(() => {
    if (!selectedOrder) return null;
    return orders.find((o) => o.id === selectedOrder.id) ?? selectedOrder;
  }, [orders, selectedOrder]);

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatINR(stats.totalRevenue),
      caption: 'From completed orders',
      icon: IndianRupee,
      accent: 'from-[#2563eb] to-[#0ea5e9]',
    },
    {
      label: 'Pending Orders',
      value: String(stats.pendingCount),
      caption: 'Awaiting payment or in progress',
      icon: Clock,
      accent: 'from-[#f59e0b] to-[#fbbf24]',
    },
    {
      label: 'Completed Projects',
      value: String(stats.completedCount),
      caption: `${orders.length} total orders recorded`,
      icon: CheckCircle2,
      accent: 'from-[#10b981] to-[#34d399]',
    },
    {
      label: 'Total Unique Clients',
      value: String(stats.clientsCount),
      caption: 'Grouped by client email',
      icon: Users,
      accent: 'from-[#6366f1] to-[#3b82f6]',
    },
  ];

  return (
    <div className="animate-page-in space-y-6">
      {errors.orders && (
        <div
          role="alert"
          className="glass-surface flex items-center gap-3 rounded-2xl border-[#ef4444]/30 px-4 py-3 text-sm text-[#b91c1c]"
        >
          <AlertCircle className="h-4.5 w-4.5 shrink-0" />
          <span>{errors.orders}</span>
        </div>
      )}

      {/* 4 Bento KPI Cards */}
      {loading.orders ? (
        <KpiSkeletonGrid />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="neu-card p-6 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs font-semibold text-[#64748b]">
                    {card.label}
                  </span>
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${card.accent} text-white shadow-md shadow-[#0f172a]/10`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                </div>
                <p className="font-display tabular-nums mt-4 text-3xl font-bold tracking-tight text-[#0f172a]">
                  {card.value}
                </p>
                <p className="mt-1.5 text-xs text-[#64748b]">{card.caption}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* 30-Day Revenue Chart */}
      <RevenueChart orders={orders} loading={loading.orders} />

      {/* Recent Orders Preview Table */}
      <section className="glass-surface overflow-hidden rounded-[28px]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/80 px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-[#0f172a]">
              Recent Orders
            </h2>
            <p className="text-xs text-[#64748b]">
              Latest client requests synced directly from Firestore
            </p>
          </div>
          <Link
            to="/orders"
            className="neu-button inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#2563eb] whitespace-nowrap"
          >
            <span>View All Orders</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading.orders ? (
          <TableSkeleton rows={5} columns={5} />
        ) : recentOrders.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-display text-sm font-semibold text-[#0f172a]">
              No orders yet
            </p>
            <p className="mt-1 text-xs text-[#64748b]">
              Orders placed from your portfolio will appear here in real time.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200/70 text-[11px] font-semibold tracking-wide text-[#64748b]">
                  <th className="px-6 py-3.5">Client</th>
                  <th className="px-4 py-3.5">Template / Service</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5 text-right">Amount</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60">
                {recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition-colors hover:bg-white/45"
                  >
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-[#0f172a]">
                        {order.contactDetails?.name || 'Unnamed Client'}
                      </p>
                      <p className="text-xs text-[#64748b]">
                        {order.contactDetails?.email || '—'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-[#334155]">
                      {order.selectedTemplate || 'Custom Service'}
                    </td>
                    <td className="tabular-nums px-4 py-3.5 text-xs text-[#64748b] whitespace-nowrap">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="tabular-nums px-4 py-3.5 text-right font-semibold text-[#0f172a] whitespace-nowrap">
                      {formatINR(getOrderTotal(order))}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={order.status} compact />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="neu-button inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#0f172a] whitespace-nowrap"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#2563eb]" />
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <OrderModal
        order={activeModalOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
}
