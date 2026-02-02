import React from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { TrendingUp, MapPin, Bell, Sparkles } from 'lucide-react';
import LoadingSpinner from './components/LoadingSpinner';
import Header from './components/Header';
import AIRecommendationCard from './components/AIRecommendationCard';
import MarketIntelligencePanel from './components/MarketIntelligencePanel';
import MandiComparisonGrid from './components/MandiComparisonGrid';
import MarketAlertsCenter from './components/MarketAlertsCenter';
import InventoryDashboard from './components/InventoryDashboard';
import ErrorBoundary from './components/ErrorBoundary';
import ThemeProvider from './contexts/ThemeContext';
import { useAuth } from './contexts/AuthContext';
import AdminDashboard from './components/admin/AdminDashboard';
import AdminAuthGate from './components/admin/AdminAuthGate';
import { farmerProfile } from './services/mockData';
import './App.css';

function FarmerDashboard() {
  const { t, ready } = useTranslation();
  const [isLoading, setIsLoading] = React.useState(true);
  const { state: authState, logout } = useAuth();
  const [alertsOpen, setAlertsOpen] = React.useState(false);
  const navigate = useNavigate();

  const redirectToAuth = React.useCallback(() => {
    const next = encodeURIComponent(`${window.location.pathname}${window.location.search}${window.location.hash}`);
    window.location.replace(`/auth.html?next=${next}`);
  }, []);

  const handleLogout = React.useCallback(() => {
    setAlertsOpen(false);
    logout();
    redirectToAuth();
  }, [logout, redirectToAuth]);

  const handleMarketAlerts = React.useCallback(() => {
    setAlertsOpen(true);
  }, []);

  const handleCloseAlerts = React.useCallback(() => {
    setAlertsOpen(false);
  }, []);

  const handleOpenAdmin = React.useCallback(() => {
    navigate('/admin');
  }, [navigate]);

  React.useEffect(() => {
    if (!authState.isAuthenticated) {
      setAlertsOpen(false);
    }
  }, [authState.isAuthenticated]);

  // Simulate loading for better UX
  React.useEffect(() => {
    if (ready) {
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [ready]);

  const storedName = authState.raw?.name;
  const displayName =
    typeof storedName === 'string' && storedName.trim().length > 0
      ? storedName
      : farmerProfile.name.en;

  const accountLabel = authState.account ?? 'Secured session';

  React.useEffect(() => {
    if (!authState.isAuthenticated) {
      return;
    }

    if (typeof window === 'undefined' || !window.mandiIdentity) {
      return;
    }

    window.mandiIdentity?.apply?.({
      name: displayName,
      account: accountLabel,
    });
  }, [authState.isAuthenticated, displayName, accountLabel]);

  if (!authState.isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 text-slate-100">
        <div className="max-w-md space-y-6 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-500/10 text-3xl text-orange-300">
            🔒
          </div>
          <div className="space-y-3">
            <h1 className="text-2xl font-bold text-orange-200">Secure session required</h1>
            <p className="text-sm text-slate-300">
              Your login is not active right now. Please sign in through the Mandi-Mitra account portal to view farmer intelligence and mandi analytics.
            </p>
            {authState.error && (
              <p className="rounded-lg border border-orange-400/40 bg-orange-500/10 px-3 py-2 text-xs text-orange-200">
                {authState.error}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              className="btn btn-primary"
              onClick={redirectToAuth}
            >
              Go to secure login
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => window.location.reload()}
            >
              Retry session check
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show loading spinner while translations are loading
  if (!ready || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50">
        <div className="text-center">
          <div className="mb-8">
            <div className="w-20 h-20 mx-auto rounded-full tricolor-gradient flex items-center justify-center mb-4">
              <span className="text-4xl">🇮🇳</span>
            </div>
            <h1 className="text-3xl font-bold text-primary mb-2">
              Mandi-Mitra
            </h1>
            <p className="text-secondary">
              Digital Lifeline for Viksit Bharat
            </p>
          </div>
          <LoadingSpinner size="lg" message="Loading dashboard..." />
        </div>
      </div>
    );
  }

  const handleNavigateToMandi = (mandiId?: string) => {
    // Redirect to standalone navigation hand-off page inside /public
    const destination = mandiId ? `/navigation.html?mandi=${mandiId}` : '/navigation.html';
    window.location.assign(destination);
  };

  const handleViewProfile = () => {
    window.location.assign('/profile.html');
  };

  const handleCompareMarkets = () => {
    window.location.assign('/compare.html');
  };

  const quickStats = [
    {
      id: 'profit',
      title: 'Potential Profit',
      value: '₹24,000',
      detail: 'Kalupur mandi today',
      accent: 'text-green-600',
      badge: '+8% vs yesterday',
      icon: TrendingUp,
      action: () => handleNavigateToMandi('kalupur'),
    },
    {
      id: 'price',
      title: 'Best Market Price',
      value: '₹48/kg',
      detail: 'Kalupur mandi spot price',
      accent: 'text-blue-600',
      badge: 'Live update',
      icon: Bell,
      action: handleMarketAlerts,
    },
    {
      id: 'distance',
      title: 'Nearest Market',
      value: '15 km',
      detail: '25 min via NH 64',
      accent: 'text-purple-600',
      badge: 'Fastest route',
      icon: MapPin,
      action: handleCompareMarkets,
    },
    {
      id: 'ai',
      title: 'AI Confidence',
      value: '94%',
      detail: 'Recommendation accuracy',
      accent: 'text-orange-600',
      badge: 'Powered by Bedrock',
      icon: Sparkles,
      action: () => alert('🤖 AI Analysis:\n\n✅ Market conditions: Excellent\n📊 Demand: High\n🌤️ Weather: Clear\n🚛 Traffic: Light\n\nRecommendation: Sell today for maximum profit!'),
    },
  ];

  const snapshotStats = quickStats.slice(0, 4);
  const heroMetrics = snapshotStats.map((stat, index) => ({
    ...stat,
    detail: quickStats[index]?.detail ?? '',
    accent: quickStats[index]?.accent ?? 'text-primary'
  }));

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-slate-950 text-slate-100 transition-all duration-500">
        <Header
          onViewProfile={handleViewProfile}
          onMarketAlerts={handleMarketAlerts}
          onLogout={handleLogout}
          farmerName={displayName}
          accountId={accountLabel}
          isAdmin={authState.role === 'admin'}
          onAdminDashboard={authState.role === 'admin' ? handleOpenAdmin : undefined}
          className="border-b border-slate-800 bg-slate-950/95"
        />

  <main className="mx-auto flex w-full max-w-[1600px] flex-col gap-12 px-4 py-8 lg:px-6 lg:py-12">
          <section className="grid gap-8 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">
            <div className="space-y-8">
              <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-[0_40px_80px_-40px_rgba(15,23,42,0.9)]">
                <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)] lg:items-start">
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 via-amber-300 to-lime-400 text-2xl shadow-lg ring-2 ring-orange-300/40">
                        👨‍🌾
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Welcome back</p>
                        <h1 className="text-3xl font-bold text-orange-300">{displayName}</h1>
                        <p className="text-sm text-slate-400 lg:text-base">
                          {farmerProfile.location} • {farmerProfile.currentLoad}kg load ready • {accountLabel}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-inner">
                      <div className="flex flex-wrap items-center gap-3 text-[0.82rem] font-medium text-slate-200">
                        <span className="inline-flex items-center gap-2 rounded-full bg-orange-500/10 px-3 py-1 text-orange-300">
                          <TrendingUp className="h-4 w-4" /> Kalupur prices up 8%
                        </span>
                        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-emerald-300">
                          🚛 Best selling window right now
                        </span>
                        <span className="inline-flex items-center gap-2 rounded-full bg-sky-500/10 px-3 py-1 text-sky-300">
                          ⏱️ Wait time 20 min
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid min-w-[220px] gap-3 text-sm text-slate-300 sm:grid-cols-2 lg:grid-cols-1">
                    {heroMetrics.map(({ id, title, value, detail, accent }) => (
                      <div
                        key={`${id}-snapshot`}
                        className="flex min-h-[95px] flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/80 px-4 py-4 text-left shadow-lg"
                      >
                        <p className="text-[0.65rem] font-semibold uppercase tracking-wide text-slate-500">{title}</p>
                        <p className={`mt-2 text-xl font-bold ${accent}`}>{value}</p>
                        {detail && (
                          <p className="mt-2 text-[0.65rem] text-slate-500">{detail}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <AIRecommendationCard />
              <MandiComparisonGrid onNavigate={handleNavigateToMandi} />
            </div>

            <aside className="space-y-8">
              <div className="glass rounded-2xl border border-white/60 bg-white/80 p-6 shadow-lg ring-1 ring-primary/10 dark:border-gray-800/70 dark:bg-gray-900/60">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-secondary/70">Today</p>
                    <h3 className="text-lg font-semibold text-primary">Action center</h3>
                  </div>
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">4 tasks</span>
                </div>
                <div className="grid gap-3">
                  <button
                    type="button"
                    className="btn btn-primary justify-between"
                    onClick={() => handleNavigateToMandi('kalupur')}
                  >
                    <span>🚛 Sell today (₹24,000)</span>
                    <span className="text-sm font-semibold text-white/90">Go →</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline justify-between"
                    onClick={handleCompareMarkets}
                  >
                    <span>📊 Compare markets</span>
                    <span className="text-sm font-semibold text-primary/80">View</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary justify-between"
                    onClick={handleViewProfile}
                  >
                    <span>👤 View profile</span>
                    <span className="text-sm font-semibold text-secondary/80">Open</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline justify-between"
                    onClick={handleMarketAlerts}
                  >
                    <span>🔔 Manage alerts</span>
                    <span className="text-sm font-semibold text-primary/80">Configure</span>
                  </button>
                </div>
              </div>

              <div className="glass rounded-2xl border border-white/60 bg-white/80 p-6 shadow-lg ring-1 ring-primary/10 dark:border-gray-800/70 dark:bg-gray-900/60">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-secondary/70">Updated just now</p>
                    <h3 className="text-lg font-semibold text-primary">Live signals</h3>
                  </div>
                  <div className="inline-flex rounded-full bg-primary/10 p-1 text-xs">
                    <span className="rounded-full bg-primary px-3 py-1 font-semibold text-white">Today</span>
                    <span className="px-3 py-1 text-primary">Yesterday</span>
                  </div>
                </div>
                <div className="grid max-h-80 gap-3 overflow-y-auto pr-1">
                  {quickStats.map(({ id, title, value, detail, accent, badge, icon: Icon, action }) => (
                    <button
                      type="button"
                      key={id}
                      onClick={action}
                      className="group flex w-full items-center justify-between rounded-xl border border-white/50 bg-white/90 p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg dark:border-gray-800/70 dark:bg-gray-900/60"
                    >
                      <div className="flex items-center gap-3">
                        <span className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 ${accent}`}>
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-secondary/90">{title}</p>
                          <p className="text-xs text-secondary/70">{detail}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-lg font-bold ${accent}`}>{value}</p>
                        <p className="text-xs font-semibold text-primary/80">{badge}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <MarketIntelligencePanel className="glass flex flex-col gap-6 rounded-2xl border border-white/60 bg-white/80 p-6 shadow-lg ring-1 ring-primary/10 dark:border-gray-800/70 dark:bg-gray-900/60" />

              <div className="glass rounded-2xl border border-white/60 bg-white/80 p-6 shadow-lg ring-1 ring-primary/10 dark:border-gray-800/70 dark:bg-gray-900/60">
                <h3 className="mb-4 text-lg font-semibold text-primary">Next best steps</h3>
                <ul className="space-y-3 text-sm text-secondary">
                  <li className="flex items-center gap-2">
                    <span className="text-primary">1.</span>
                    Confirm transporter availability for 11:00 AM departure.
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-primary">2.</span>
                    Print digital e-Mandi slip and load checklist.
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-primary">3.</span>
                    Set price alert for Jamalpur fallback option.
                  </li>
                </ul>
              </div>
            </aside>
          </section>

          <InventoryDashboard />
        </main>

        <div className="fixed bottom-6 right-6 z-50">
          <button
            type="button"
            onClick={() => handleNavigateToMandi('kalupur')}
            className="btn btn-primary btn-icon shadow-2xl"
            title="Navigate to Best Deal - Kalupur Mandi"
          >
            🚛
          </button>
        </div>

        <footer className="tricolor-border-top bg-surface/50 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-8">
            <div className="text-center space-y-6">
              <p className="text-2xl font-bold text-primary">{t('footer.tagline')}</p>
              <div className="flex flex-wrap justify-center gap-3">
                <button type="button" className="btn btn-outline" onClick={() => alert('🤖 AWS Bedrock AI Features:\n\n• Real-time price predictions\n• Market trend analysis\n• Demand forecasting\n• Weather impact assessment\n• Optimal timing recommendations')}>
                  <TrendingUp className="h-4 w-4" />
                  {t('footer.technologies.awsBedrock')}
                </button>
                <button type="button" className="btn btn-outline" onClick={handleMarketAlerts}>
                  <Bell className="h-4 w-4" />
                  {t('footer.technologies.realTimeAnalytics')}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => alert('🎯 Hyper-Local Intelligence:\n\n• Mandi-specific insights\n• Local weather conditions\n• Traffic and road conditions\n• Regional demand patterns\n• Community-based recommendations')}>
                  <MapPin className="h-4 w-4" />
                  {t('footer.technologies.hyperLocalIntelligence')}
                </button>
              </div>
              <p className="text-sm text-secondary">Built with ❤️ for Indian farmers and the Viksit Bharat 2047 mission</p>
              <div className="flex flex-wrap justify-center gap-3">
                <button type="button" className="btn btn-primary" onClick={() => handleNavigateToMandi('kalupur')}>
                  🚛 Quick Sell - ₹24K
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleViewProfile}>
                  👤 Profile
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleMarketAlerts}>
                  🔔 Alerts
                </button>
                <button type="button" className="btn btn-outline" onClick={() => alert('📞 Support Options:\n\n• WhatsApp: +91-XXXX-XXXX\n• Toll-free: 1800-XXX-XXXX\n• Email: support@mandi-mitra.in\n• Live Chat: Available 24/7\n• Video Call: Schedule appointment')}>
                  📞 Helpdesk
                </button>
              </div>
            </div>
          </div>
        </footer>
        <MarketAlertsCenter open={alertsOpen} onClose={handleCloseAlerts} />
      </div>
    </ErrorBoundary>
  );
}

function AppRoutes() {
  const { state: authState } = useAuth();
  const fallbackTarget = authState.role === 'admin' ? '/admin' : '/';

  return (
    <Routes>
      <Route path="/" element={<FarmerDashboard />} />
      <Route
        path="/admin"
        element={
          <AdminAuthGate>
            <AdminDashboard />
          </AdminAuthGate>
        }
      />
      <Route path="*" element={<Navigate to={fallbackTarget} replace />} />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppRoutes />
    </ThemeProvider>
  );
}

export default App;