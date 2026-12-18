import { useMemo, useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { RefreshCw, Search, AlertCircle } from 'lucide-react';
import { db } from '../lib/firebase';
import { useData } from '../components/DataProvider';
import { TableSkeleton } from '../components/Skeletons';
import { useToast } from '../components/ToastProvider';
import { UPDATE_REQUEST_STATUSES } from '../types';
import { formatDateTime } from '../lib/format';

const FILTER_OPTIONS = ['All', ...UPDATE_REQUEST_STATUSES] as const;

export function UpdatesPage() {
  const { updateRequests, loading, errors } = useData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return updateRequests.filter((req) => {
      if (statusFilter !== 'All' && req.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (req.orderId ?? '').toLowerCase().includes(q) ||
        (req.updateRequestText ?? '').toLowerCase().includes(q) ||
        req.id.toLowerCase().includes(q)
      );
    });
  }, [updateRequests, search, statusFilter]);

  const handleStatusUpdate = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      await updateDoc(doc(db, 'update_requests', id), { status });
      showToast(`Request marked as ${status}`, 'success');
    } catch (err) {
      console.error('Failed to update request status:', err);
      showToast('Failed to update request status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="animate-page-in space-y-5">
      {errors.updateRequests && (
        <div
          role="alert"
          className="glass-surface flex items-center gap-3 rounded-2xl border-[#ef4444]/30 px-4 py-3 text-sm text-[#b91c1c]"
        >
          <AlertCircle className="h-4.5 w-4.5 shrink-0" />
          <span>{errors.updateRequests}</span>
        </div>
      )}

      {/* Search & Status Filter */}
      <div className="glass-surface flex flex-col gap-3 rounded-[24px] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID or request details…"
            className="neu-input min-h-[44px] w-full rounded-2xl py-2.5 pr-4 pl-11 text-sm text-[#0f172a] placeholder:text-[#94a3b8]"
          />
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor="updates-status-filter"
            className="text-xs font-semibold text-[#64748b] whitespace-nowrap"
          >
            Status
          </label>
          <select
            id="updates-status-filter"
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
        </div>
      </div>

      {/* Real-time Requests Table */}
      <section className="glass-surface overflow-hidden rounded-[28px]">
        {loading.updateRequests ? (
          <TableSkeleton rows={5} columns={4} />
        ) : filteredRequests.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2563eb]/10 text-[#2563eb]">
              <RefreshCw className="h-5 w-5" />
            </div>
            <p className="font-display text-sm font-semibold text-[#0f172a]">
              No update requests found
            </p>
            <p className="mt-1 max-w-sm text-xs text-[#64748b]">
              Client revision requests submitted against existing orders will
              sync here in real time.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200/70 text-[11px] font-semibold tracking-wide text-[#64748b]">
                    <th className="px-6 py-4 whitespace-nowrap">Request Date</th>
                    <th className="px-4 py-4 whitespace-nowrap">Order ID</th>
                    <th className="px-4 py-4">Request Details</th>
                    <th className="px-6 py-4 text-right whitespace-nowrap">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60">
                  {filteredRequests.map((req) => (
                    <tr
                      key={req.id}
                      className="transition-colors hover:bg-white/45"
                    >
                      <td className="tabular-nums px-6 py-4 align-top text-xs text-[#64748b] whitespace-nowrap">
                        {formatDateTime(req.requestedAt)}
                      </td>
                      <td className="px-4 py-4 align-top whitespace-nowrap">
                        <span className="font-mono text-xs font-medium text-[#0f172a]">
                          {req.orderId || '—'}
                        </span>
                      </td>
                      <td className="max-w-lg px-4 py-4 align-top text-sm leading-relaxed text-[#334155]">
                        {req.updateRequestText || '—'}
                      </td>
                      <td className="px-6 py-4 text-right align-top">
                        <select
                          aria-label={`Change status for update request ${req.id}`}
                          value={req.status || 'Pending Review'}
                          disabled={updatingId === req.id}
                          onChange={(e) =>
                            handleStatusUpdate(req.id, e.target.value)
                          }
                          className="neu-input min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-semibold text-[#0f172a] disabled:opacity-60"
                        >
                          {UPDATE_REQUEST_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-slate-200/60 md:hidden">
              {filteredRequests.map((req) => (
                <div key={req.id} className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#0f172a]">
                      {req.orderId || '—'}
                    </span>
                    <span className="tabular-nums text-[#64748b]">
                      {formatDateTime(req.requestedAt)}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#334155]">
                    {req.updateRequestText || '—'}
                  </p>
                  <select
                    aria-label={`Change status for update request ${req.id}`}
                    value={req.status || 'Pending Review'}
                    disabled={updatingId === req.id}
                    onChange={(e) =>
                      handleStatusUpdate(req.id, e.target.value)
                    }
                    className="neu-input min-h-[42px] w-full rounded-xl px-3 py-2 text-xs font-semibold text-[#0f172a] disabled:opacity-60"
                  >
                    {UPDATE_REQUEST_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
