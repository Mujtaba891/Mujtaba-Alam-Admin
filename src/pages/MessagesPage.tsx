import { useMemo, useState } from 'react';
import { Mail, Search, Inbox, AlertCircle } from 'lucide-react';
import { useData } from '../components/DataProvider';
import { formatDateTime, getInitials } from '../lib/format';

export function MessagesPage() {
  const { messages, loading, errors } = useData();
  const [search, setSearch] = useState('');

  const filteredMessages = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter((m) => {
      const sender = (m.name || m.senderName || '').toLowerCase();
      const email = (m.email || '').toLowerCase();
      const body = (m.message || '').toLowerCase();
      const subject = (m.subject || '').toLowerCase();
      return (
        sender.includes(q) ||
        email.includes(q) ||
        body.includes(q) ||
        subject.includes(q)
      );
    });
  }, [messages, search]);

  return (
    <div className="animate-page-in space-y-5">
      {errors.messages && (
        <div
          role="alert"
          className="glass-surface flex items-center gap-3 rounded-2xl border-[#ef4444]/30 px-4 py-3 text-sm text-[#b91c1c]"
        >
          <AlertCircle className="h-4.5 w-4.5 shrink-0" />
          <span>{errors.messages}</span>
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
            placeholder="Search messages by sender, email, or content…"
            className="neu-input min-h-[44px] w-full rounded-2xl py-2.5 pr-4 pl-11 text-sm text-[#0f172a] placeholder:text-[#94a3b8]"
          />
        </div>
        <p className="tabular-nums text-xs font-medium text-[#64748b] whitespace-nowrap">
          {filteredMessages.length}{' '}
          {filteredMessages.length === 1 ? 'message' : 'messages'}
        </p>
      </div>

      {/* Inbox Cards */}
      {loading.messages ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="neu-card animate-pulse p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-4 w-32 rounded-md bg-slate-300/60" />
                <div className="h-3 w-24 rounded-md bg-slate-300/50" />
              </div>
              <div className="h-3 w-44 rounded-md bg-slate-300/45" />
              <div className="h-14 w-full rounded-xl bg-slate-300/40" />
            </div>
          ))}
        </div>
      ) : filteredMessages.length === 0 ? (
        <div className="glass-surface flex flex-col items-center justify-center rounded-[28px] px-6 py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2563eb]/10 text-[#2563eb]">
            <Inbox className="h-5 w-5" />
          </div>
          <p className="font-display text-sm font-semibold text-[#0f172a]">
            Inbox is empty
          </p>
          <p className="mt-1 max-w-sm text-xs text-[#64748b]">
            Messages sent through your portfolio contact form will appear here
            automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredMessages.map((msg) => {
            const sender = msg.name || msg.senderName || 'Anonymous Sender';
            return (
              <article
                key={msg.id}
                className="neu-card flex flex-col justify-between p-6 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563eb]/15 to-[#0ea5e9]/15 font-display text-xs font-bold text-[#2563eb]">
                        {getInitials(sender, 'MS')}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-base font-bold text-[#0f172a]">
                          {sender}
                        </h3>
                        {msg.email ? (
                          <a
                            href={`mailto:${msg.email}`}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563eb] hover:underline"
                          >
                            <Mail className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{msg.email}</span>
                          </a>
                        ) : (
                          <span className="text-xs text-[#94a3b8]">
                            No email provided
                          </span>
                        )}
                      </div>
                    </div>

                    <time className="tabular-nums shrink-0 text-[11px] text-[#64748b] whitespace-nowrap">
                      {formatDateTime(msg.timestamp)}
                    </time>
                  </div>

                  {msg.subject && (
                    <p className="mt-4 text-xs font-semibold text-[#0f172a]">
                      {msg.subject}
                    </p>
                  )}

                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#475569]">
                    {msg.message || '—'}
                  </p>
                </div>

                {msg.email && (
                  <div className="mt-5 flex justify-end border-t border-slate-200/70 pt-3.5">
                    <a
                      href={`mailto:${msg.email}?subject=${encodeURIComponent(
                        msg.subject ? `Re: ${msg.subject}` : 'Reply from Mujtaba Alam'
                      )}`}
                      className="neu-button inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-[#0f172a]"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#2563eb]" />
                      <span>Reply via Email</span>
                    </a>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
