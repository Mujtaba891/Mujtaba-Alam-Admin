import { useMemo, useState } from 'react';
import { Users, MessageCircle, Mail, Search, AlertCircle } from 'lucide-react';
import { useData } from '../components/DataProvider';
import { TableSkeleton } from '../components/Skeletons';
import { formatDate, formatINR, getInitials, getWhatsAppUrl } from '../lib/format';

export function ClientsPage() {
  const { clients, loading, errors } = useData();
  const [search, setSearch] = useState('');

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.whatsapp.toLowerCase().includes(q)
    );
  }, [clients, search]);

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

      {/* Search Toolbar */}
      <div className="glass-surface flex flex-col gap-3 rounded-[24px] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients by name, email, or WhatsApp…"
            className="neu-input min-h-[44px] w-full rounded-2xl py-2.5 pr-4 pl-11 text-sm text-[#0f172a] placeholder:text-[#94a3b8]"
          />
        </div>
        <p className="tabular-nums text-xs font-medium text-[#64748b] whitespace-nowrap">
          {filteredClients.length} unique{' '}
          {filteredClients.length === 1 ? 'client' : 'clients'}
        </p>
      </div>

      {/* Clients Table */}
      <section className="glass-surface overflow-hidden rounded-[28px]">
        {loading.orders ? (
          <TableSkeleton rows={5} columns={5} />
        ) : filteredClients.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2563eb]/10 text-[#2563eb]">
              <Users className="h-5 w-5" />
            </div>
            <p className="font-display text-sm font-semibold text-[#0f172a]">
              No clients found
            </p>
            <p className="mt-1 max-w-sm text-xs text-[#64748b]">
              Unique clients are automatically aggregated from your Firestore
              orders collection by email address.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[740px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200/70 text-[11px] font-semibold tracking-wide text-[#64748b]">
                    <th className="px-6 py-4">Name</th>
                    <th className="px-4 py-4">Email</th>
                    <th className="px-4 py-4">WhatsApp</th>
                    <th className="px-4 py-4 text-right">Total Orders</th>
                    <th className="px-4 py-4 text-right">Completed Spend</th>
                    <th className="px-6 py-4 text-right">Last Order</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60">
                  {filteredClients.map((client) => {
                    const waUrl = getWhatsAppUrl(client.whatsapp, client.name);
                    return (
                      <tr
                        key={client.email}
                        className="transition-colors hover:bg-white/45"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563eb]/15 to-[#0ea5e9]/15 font-display text-xs font-bold text-[#2563eb]">
                              {getInitials(client.name, 'CL')}
                            </div>
                            <span className="font-semibold text-[#0f172a]">
                              {client.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <a
                            href={`mailto:${client.email}`}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563eb] hover:underline"
                          >
                            <Mail className="h-3.5 w-3.5 shrink-0" />
                            <span>{client.email}</span>
                          </a>
                        </td>
                        <td className="px-4 py-4">
                          {waUrl ? (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#10b981]/12 px-2.5 py-1 text-xs font-semibold text-[#047857] transition-colors hover:bg-[#10b981]/20 whitespace-nowrap"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              <span className="tabular-nums">
                                {client.whatsapp}
                              </span>
                            </a>
                          ) : (
                            <span className="text-xs text-[#94a3b8]">—</span>
                          )}
                        </td>
                        <td className="tabular-nums px-4 py-4 text-right font-semibold text-[#0f172a]">
                          {client.totalOrders}
                        </td>
                        <td className="tabular-nums px-4 py-4 text-right font-medium text-[#334155]">
                          {formatINR(client.totalSpend)}
                        </td>
                        <td className="tabular-nums px-6 py-4 text-right text-xs text-[#64748b] whitespace-nowrap">
                          {formatDate(client.lastOrderDate)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card Stack */}
            <div className="divide-y divide-slate-200/60 md:hidden">
              {filteredClients.map((client) => {
                const waUrl = getWhatsAppUrl(client.whatsapp, client.name);
                return (
                  <div key={client.email} className="space-y-3 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563eb]/15 to-[#0ea5e9]/15 font-display text-xs font-bold text-[#2563eb]">
                          {getInitials(client.name, 'CL')}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#0f172a]">
                            {client.name}
                          </p>
                          <a
                            href={`mailto:${client.email}`}
                            className="block truncate text-xs text-[#2563eb] hover:underline"
                          >
                            {client.email}
                          </a>
                        </div>
                      </div>
                      <span className="tabular-nums shrink-0 text-xs font-semibold text-[#0f172a]">
                        {client.totalOrders}{' '}
                        {client.totalOrders === 1 ? 'order' : 'orders'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs">
                      {waUrl ? (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#10b981]/12 px-3 py-1.5 font-semibold text-[#047857]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span className="tabular-nums">{client.whatsapp}</span>
                        </a>
                      ) : (
                        <span className="text-[#94a3b8]">No WhatsApp</span>
                      )}
                      <span className="tabular-nums text-[#475569]">
                        {formatINR(client.totalSpend)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
