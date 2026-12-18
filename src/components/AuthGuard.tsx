import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from './AuthProvider';
import { AmbientBackground } from './AmbientBackground';

export function AuthGuard({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="relative flex min-h-screen items-center justify-center p-6">
        <AmbientBackground />
        <div className="glass-surface flex flex-col items-center gap-4 rounded-3xl px-10 py-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563eb] to-[#0ea5e9] text-white shadow-lg shadow-[#2563eb]/25">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
          <div>
            <p className="font-display text-base font-semibold text-[#0f172a]">
              Checking session
            </p>
            <p className="mt-0.5 text-xs text-[#64748b]">
              Verifying administrator access
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
