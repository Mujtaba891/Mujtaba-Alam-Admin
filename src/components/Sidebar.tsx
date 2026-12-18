import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  RefreshCw,
  Users,
  Mail,
  TicketPercent,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from './AuthProvider';
import { useData } from './DataProvider';
import { useToast } from './ToastProvider';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { user, signOut } = useAuth();
  const { orders, updateRequests, messages } = useData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const pendingOrdersCount = orders.filter((o) =>
    ['Pending Payment', 'Awaiting User Payment', 'In Progress'].includes(
      o.status ?? ''
    )
  ).length;

  const pendingUpdatesCount = updateRequests.filter(
    (r) => (r.status ?? '') === 'Pending Review'
  ).length;

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true, count: 0 },
    {
      to: '/orders',
      label: 'Orders',
      icon: ShoppingBag,
      end: false,
      count: pendingOrdersCount,
    },
    {
      to: '/updates',
      label: 'Update Requests',
      icon: RefreshCw,
      end: false,
      count: pendingUpdatesCount,
    },
    { to: '/clients', label: 'Clients', icon: Users, end: false, count: 0 },
    {
      to: '/messages',
      label: 'Messages',
      icon: Mail,
      end: false,
      count: messages.length,
    },
    {
      to: '/coupons',
      label: 'Coupons',
      icon: TicketPercent,
      end: false,
      count: 0,
    },
  ];

  const handleLogout = async () => {
    try {
      await signOut();
      showToast('Signed out successfully', 'info');
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Logout error:', err);
      showToast('Could not sign out. Please try again.', 'error');
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        {/* Brand */}
        <div className="mb-8 flex items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563eb] to-[#0ea5e9] font-display text-sm font-bold text-white shadow-lg shadow-[#2563eb]/25">
              MA
            </div>
            <div className="min-w-0">
              <p className="font-display truncate text-base font-bold tracking-tight text-[#0f172a]">
                Mujtaba Alam
              </p>
              <p className="truncate text-xs text-[#64748b]">Admin Console</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#475569] transition-colors hover:bg-white/70 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Main navigation" className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `group flex min-h-[44px] items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-all duration-150 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#2563eb] to-[#0ea5e9] text-white shadow-lg shadow-[#2563eb]/22'
                      : 'text-[#475569] hover:bg-white/70 hover:text-[#0f172a]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                          isActive
                            ? 'text-white'
                            : 'text-[#64748b] group-hover:text-[#2563eb]'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.count > 0 && (
                      <span
                        className={`tabular-nums rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-[#e2e8f0]/80 text-[#334155]'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Account & Sign Out */}
      <div className="mt-8 border-t border-white/70 pt-4">
        <div className="mb-3 px-2">
          <p className="truncate text-xs font-semibold text-[#0f172a]">
            Administrator
          </p>
          <p className="truncate text-xs text-[#64748b]">
            {user?.email || 'Signed in'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="neu-button flex min-h-[42px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-[#ef4444] whitespace-nowrap hover:text-[#dc2626]"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-4 left-4 z-30 hidden w-[256px] lg:block">
        <div className="glass-surface h-full rounded-[28px] overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0f172a]/25 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`fixed inset-y-3 left-3 z-50 w-[268px] max-w-[calc(100vw-24px)] transition-transform duration-200 ease-out lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-[112%]'
        }`}
      >
        <div className="glass-modal h-full rounded-[28px] overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>
    </>
  );
}
