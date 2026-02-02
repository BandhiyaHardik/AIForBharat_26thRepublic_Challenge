import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, User, MapPin, Menu, X, LogOut, Shield } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeSwitcher from './ThemeSwitcher';

interface HeaderProps {
  className?: string;
  onViewProfile?: () => void;
  onMarketAlerts?: () => void;
  onLogout?: () => void;
  farmerName?: string;
  accountId?: string;
  isAdmin?: boolean;
  onAdminDashboard?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  className = '', 
  onViewProfile,
  onMarketAlerts,
  onLogout,
  farmerName,
  accountId,
  isAdmin = false,
  onAdminDashboard,
}) => {
  const { t, i18n } = useTranslation();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString(i18n.language === 'en' ? 'en-IN' : i18n.language, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Kolkata',
    });
  };

  return (
    <header className={`tricolor-border-bottom bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg ${className}`}>
      <div className="container mx-auto px-4 py-4">
        {/* Main Header Content */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          {/* Left Section - App Branding */}
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-3">
              {/* App Logo */}
              <div className="relative">
                <div className="w-14 h-14 rounded-full tricolor-gradient flex items-center justify-center shadow-lg ring-2 ring-white/50">
                  <span className="text-3xl animate-pulse">🇮🇳</span>
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-xs">✓</span>
                </div>
              </div>

              {/* App Title */}
              <div className="flex-1">
                <h1 className="text-2xl lg:text-4xl font-bold text-primary leading-tight">
                  {t('header.appName')}
                </h1>
                <div className="flex items-center gap-2 mt-1">
                  <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-semibold rounded-full">
                    {t('header.tagline')}
                  </span>
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                    LIVE
                  </span>
                </div>
              </div>
            </div>

            {/* Farmer Information Bar */}
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-2 px-3 py-2 bg-primary/5 rounded-lg">
                <User className="w-4 h-4 text-primary" />
                <span className="font-medium text-primary">
                  {farmerName ?? t('header.farmerName')}
                </span>
                <span className="text-xs bg-primary/10 px-2 py-1 rounded">ID: {accountId ?? 'f001'}</span>
              </div>

              <div className="flex items-center gap-2 px-3 py-2 bg-secondary/5 rounded-lg">
                <MapPin className="w-4 h-4 text-secondary" />
                <span className="text-secondary">Ahmedabad, Gujarat</span>
              </div>

              <div className="flex items-center gap-2 px-3 py-2 bg-accent/5 rounded-lg">
                <Clock className="w-4 h-4 text-accent" />
                <div className="text-accent">
                  <div className="font-mono font-semibold">
                    {formatTime(currentTime)} IST
                  </div>
                  <div className="text-xs opacity-75">
                    {formatDate(currentTime)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Section - Controls */}
          <div className="flex items-center gap-3">
            {/* Desktop Controls */}
            <div className="hidden lg:flex items-center gap-3">
              <LanguageSwitcher />
              <ThemeSwitcher />

              {isAdmin && onAdminDashboard && (
                <button
                  type="button"
                  onClick={onAdminDashboard}
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200 transition-colors hover:border-emerald-300"
                >
                  <Shield className="h-4 w-4" />
                  Admin console
                </button>
              )}
              
              {/* Quick Stats */}
              <div className="flex items-center gap-4 ml-4 pl-4 border-l border-gray-200 dark:border-gray-700">
                <div className="text-center">
                  <div className="text-lg font-bold text-green-600">500kg</div>
                  <div className="text-xs text-secondary">Current Load</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-primary">₹48/kg</div>
                  <div className="text-xs text-secondary">Best Price</div>
                </div>
              </div>

              {accountId && (
                <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-xs font-semibold text-primary">
                  <User className="h-4 w-4" />
                  <span className="truncate max-w-[140px]" title={accountId}>{accountId}</span>
                </div>
              )}

              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-2 rounded-lg border border-primary/40 px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex flex-col gap-4">
              {/* Mobile Controls */}
              <div className="flex items-center justify-between">
                <LanguageSwitcher />
                <ThemeSwitcher />
              </div>

              {/* Mobile Quick Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="text-xl font-bold text-green-600">500kg</div>
                  <div className="text-sm text-secondary">Current Load</div>
                </div>
                <div className="text-center p-3 bg-primary/5 rounded-lg">
                  <div className="text-xl font-bold text-primary">₹48/kg</div>
                  <div className="text-sm text-secondary">Best Price</div>
                </div>
              </div>

              {/* Mobile Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={onViewProfile}
                  className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors"
                >
                  View Profile
                </button>
                <button 
                  onClick={onMarketAlerts}
                  className="px-4 py-2 bg-secondary text-white rounded-lg font-medium hover:bg-secondary/90 transition-colors"
                >
                  Market Alerts
                </button>
                {isAdmin && onAdminDashboard && (
                  <button
                    onClick={onAdminDashboard}
                    className="px-4 py-2 bg-emerald-500/10 text-emerald-200 rounded-lg font-medium border border-emerald-400/60 hover:bg-emerald-500/20 transition-colors"
                  >
                    Admin console
                  </button>
                )}
                {onLogout && (
                  <button
                    onClick={onLogout}
                    className="px-4 py-2 bg-white/10 text-primary rounded-lg font-medium border border-primary/40 hover:bg-white/20 transition-colors"
                  >
                    Sign out
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="bg-gradient-to-r from-green-500/10 via-yellow-500/10 to-red-500/10 px-4 py-2">
        <div className="container mx-auto">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-green-700 dark:text-green-400 font-medium">
                  Market Open
                </span>
              </div>
              <div className="text-secondary">
                Next update in 2 minutes
              </div>
            </div>
            
            <div className="hidden md:flex items-center gap-6">
              <div className="text-green-600">
                <span className="font-semibold">↗ Prices Rising</span>
              </div>
              <div className="text-blue-600">
                <span className="font-semibold">⚡ Low Traffic</span>
              </div>
              <div className="text-orange-600">
                <span className="font-semibold">🌤️ Clear Weather</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;