import { Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';

interface HeaderProps {
  onOpenMobile: () => void;
}

const ROUTE_META: Record<string, { title: string; subtitle: string }> = {
  '/': {
    title: 'Dashboard Overview',
    subtitle: 'Revenue, project activity, and recent client orders',
  },
  '/orders': {
    title: 'Orders Management',
    subtitle: 'Track project orders, update statuses, and export invoices',
  },
  '/updates': {
    title: 'Update Requests',
    subtitle: 'Review and resolve client revision requests in real time',
  },
  '/clients': {
    title: 'Clients',
    subtitle: 'Unique clients automatically grouped from portfolio orders',
  },
  '/messages': {
    title: 'Messages',
    subtitle: 'Direct inquiries from the portfolio contact form',
  },
  '/coupons': {
    title: 'Coupons',
    subtitle: 'Create discount codes and manage active promotions',
  },
};

export function Header({ onOpenMobile }: HeaderProps) {
  const location = useLocation();
  const meta = ROUTE_META[location.pathname] ?? ROUTE_META['/'];

  return (
    <header className="glass-surface sticky top-4 z-20 mb-6 flex items-center justify-between gap-4 rounded-[24px] px-4 py-3.5 sm:px-6 sm:py-4">
      <div className="flex min-w-0 items-center gap-3.5">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          className="neu-button flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#0f172a] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="font-display truncate text-lg font-bold tracking-tight text-[#0f172a] sm:text-xl">
            {meta.title}
          </h1>
          <p className="hidden truncate text-xs text-[#64748b] sm:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="hidden shrink-0 items-center gap-2 text-xs text-[#64748b] sm:flex whitespace-nowrap">
        <span>Mujtaba Alam</span>
        <span aria-hidden="true">·</span>
        <span>Founder, AI Engineer &amp; Researcher</span>
      </div>
    </header>
  );
}
