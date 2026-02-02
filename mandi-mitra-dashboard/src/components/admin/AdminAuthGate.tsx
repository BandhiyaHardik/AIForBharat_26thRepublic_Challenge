import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface AdminAuthGateProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

const defaultFallback = (
  <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
    <div className="max-w-md space-y-5 rounded-3xl border border-orange-400/20 bg-slate-900/80 p-8 text-center text-slate-200 shadow-[0_32px_80px_-48px_rgba(15,23,42,0.9)]">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-500/10 text-xl font-semibold text-orange-200">
        ADMIN
      </div>
      <div className="space-y-2">
        <h1 className="text-xl font-semibold text-white">Admin access required</h1>
        <p className="text-sm text-slate-400">
          Your session is active, but this area is reserved for administrative roles. Please switch to an admin account or contact support if you believe this is an error.
        </p>
      </div>
      <div className="text-xs text-slate-500">
        This message only appears when the signed-in user lacks the admin role.
      </div>
      <div className="pt-2">
        <a
          href="/admin-auth.html"
          className="inline-flex items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/10 px-5 py-2 text-sm font-semibold text-emerald-200 hover:border-emerald-300"
        >
          Switch to admin sign-in
        </a>
      </div>
    </div>
  </div>
);

const AdminAuthGate: React.FC<AdminAuthGateProps> = ({ children, fallback }) => {
  const { state } = useAuth();
  const isAdmin = state.role === 'admin';
  const isReady = state.isAuthenticated && Boolean(state.account || state.email);

  if (!state.isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
        <div className="max-w-md space-y-4 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 text-center text-slate-200 shadow-[0_32px_80px_-48px_rgba(15,23,42,0.9)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-800 text-xl font-semibold text-slate-200">
            AUTH
          </div>
          <h1 className="text-xl font-semibold text-white">Secure login required</h1>
          <p className="text-sm text-slate-400">
            Please sign in through the Mandi-Mitra account portal and return to access the admin console.
          </p>
          <a
            href="/admin-auth.html"
            className="inline-flex items-center justify-center rounded-full border border-orange-400/40 bg-orange-500/10 px-5 py-2 text-sm font-semibold text-orange-200 hover:border-orange-300"
          >
            Go to admin login
          </a>
        </div>
      </div>
    );
  }

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
        <div className="flex items-center gap-3 rounded-full border border-slate-800 bg-slate-900/80 px-4 py-3 text-sm text-slate-300">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-orange-300" />
          </span>
          Checking admin permissions...
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return <>{fallback ?? defaultFallback}</>;
  }

  return <>{children}</>;
};

export default AdminAuthGate;
