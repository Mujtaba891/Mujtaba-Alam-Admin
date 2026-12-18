import { useMemo, useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { Search, Eye, ShoppingBag, AlertCircle } from 'lucide-react';
import { db } from '../lib/firebase';
import { useData } from '../components/DataProvider';
import { OrderModal } from '../components/OrderModal';
import { TableSkeleton } from '../components/Skeletons';
import { useToast } from '../components/ToastProvider';
import { ORDER_STATUSES, type OrderRecord } from '../types';
import { formatDate, formatINR, getOrderTotal } from '../lib/format';

const FILTER_OPTIONS = ['All', ...ORDER_STATUSES] as const;

export function OrdersPage() {
  const { orders, loading, errors } = useData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'All' && order.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const name = (order.contactDetails?.name ?? '').toLowerCase();
      const email = (order.contactDetails?.email ?? '').toLowerCase();
      const template = (order.selectedTemplate ?? '').toLowerCase();
      const id = order.id.toLowerCase();
      return (
        name.includes(q) ||
        email.includes(q) ||
        template.includes(q) ||
        id.includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const activeModalOrder = useMemo(() => {
    if (!selectedOrder) return null;
    return orders.find((o) => o.id === selectedOrder.id) ?? selectedOrder;
  }, [orders, selectedOrder]);

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
      showToast(`Order updated to ${newStatus}`, 'success');
    } catch (err) {
      console.error('Failed to update order status:', err);
      showToast('Failed to update order status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="animate-page-in space-y-5">
      {errors.orders && (
        <div
          role="alert"
          className="glass-surface flex items-center gap-3 rounded-2xl border-[#ef4444]/30 px-4 py-3 text-sm text-[#b91c1c]"
        >
          <AlertCircle className="h-4.5 w-4.5 shrink-0" />
          <span>{errors.orders}</span>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="glass-surface flex flex-col gap-3 rounded-[24px] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, email, or template…"
            className="neu-input min-h-[44px] w-full rounded-2xl py-2.5 pr-4 pl-11 text-sm text-[#0f172a] placeholder:text-[#94a3b8]"
          />
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor="orders-status-filter"
            className="text-xs font-semibold text-[#64748b] whitespace-nowrap"
          >
            Status
          </label>
          <select
            id="orders-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="neu-input min-h-[44px] w-full rounded-2xl px-4 py-2.5 text-sm font-medium text-[#0f172a] sm:w-auto"
          >
            {FILTER_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <span className="hidden tabular-nums text-xs text-[#64748b] md:inline whitespace-nowrap">
            {filteredOrders.length} shown
          </span>
        </div>
      </div>

      {/* Orders Table / Mobile Cards */}
      <section className="glass-surface overflow-hidden rounded-[28px]">
        {loading.orders ? (
          <TableSkeleton rows={6} columns={6} />
        ) : filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2563eb]/10 text-[#2563eb]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <p className="font-display text-sm font-semibold text-[#0f172a]">
              No matching orders
            </p>
            <p className="mt-1 max-w-sm text-xs text-[#64748b]">
              {search || statusFilter !== 'All'
                ? 'Try clearing your search or selecting a different status filter.'
                : 'New orders submitted from your portfolio will appear here automatically.'}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200/70 text-[11px] font-semibold tracking-wide text-[#64748b]">
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-4 py-4">Template / Service</th>
                    <th className="px-4 py-4">Created</th>
                    <th className="px-4 py-4 text-right">Amount</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60">
                  {filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-white/45"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-[#0f172a]">
                          {order.contactDetails?.name || 'Unnamed Client'}
                        </p>
                        <p className="text-xs text-[#64748b]">
                          {order.contactDetails?.email || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-[#334155]">
                          {order.selectedTemplate || 'Custom Service'}
                        </p>
                        <p className="font-mono text-[11px] text-[#94a3b8]">
                          {order.id.slice(0, 10)}
                        </p>
                      </td>
                      <td className="tabular-nums px-4 py-4 text-xs text-[#64748b] whitespace-nowrap">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="tabular-nums px-4 py-4 text-right font-semibold text-[#0f172a] whitespace-nowrap">
                        {formatINR(getOrderTotal(order))}
                      </td>
                      <td className="px-4 py-4">
                        <select
                          aria-label={`Change status for ${order.contactDetails?.name || order.id}`}
                          value={order.status || 'Pending Payment'}
                          disabled={updatingId === order.id}
                          onChange={(e) =>
                            handleStatusUpdate(order.id, e.target.value)
                          }
                          className="neu-input min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-semibold text-[#0f172a] disabled:opacity-60"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="neu-button inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-[#0f172a] whitespace-nowrap"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#2563eb]" />
                          <span>View Details</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="divide-y divide-slate-200/60 md:hidden">
              {filteredOrders.map((order) => (
                <div key={order.id} className="space-y-3.5 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#0f172a]">
                        {order.contactDetails?.name || 'Unnamed Client'}
                      </p>
                      <p className="truncate text-xs text-[#64748b]">
                        {order.contactDetails?.email || '—'}
                      </p>
                    </div>
                    <p className="font-display tabular-nums shrink-0 text-base font-bold text-[#0f172a]">
                      {formatINR(getOrderTotal(order))}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#475569]">
                    <span className="truncate pr-2">
                      {order.selectedTemplate || 'Custom Service'}
                    </span>
                    <span className="tabular-nums shrink-0 text-[#64748b]">
                      {formatDate(order.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <select
                      aria-label={`Change status for ${order.contactDetails?.name || order.id}`}
                      value={order.status || 'Pending Payment'}
                      disabled={updatingId === order.id}
                      onChange={(e) =>
                        handleStatusUpdate(order.id, e.target.value)
                      }
                      className="neu-input min-h-[42px] flex-1 rounded-xl px-3 py-2 text-xs font-semibold text-[#0f172a] disabled:opacity-60"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="btn-primary inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Details</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <OrderModal
        order={activeModalOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
}
