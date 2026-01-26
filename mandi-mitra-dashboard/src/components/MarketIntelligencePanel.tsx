/**
 * Market Intelligence Panel Component
 * Real-time market alerts and updates with live data
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, TrendingUp, TrendingDown, AlertTriangle, Cloud, Users, Clock, Zap, RefreshCw } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { MarketAlert } from '../types/market';
import { formatAlertTimestamp } from '../types/market';

interface MarketIntelligencePanelProps {
  className?: string;
}

// Mock market alerts data
const generateMockAlerts = (): MarketAlert[] => [
  {
    id: '1',
    type: 'price',
    message: 'Kalupur prices up 8%',
    emoji: '📈',
    timestamp: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
    priority: 'high',
    isActive: true,
    mandiId: 'kalupur',
    metadata: {
      priceChange: 8,
    }
  },
  {
    id: '2',
    type: 'crowd',
    message: 'Low crowd at Jamalpur',
    emoji: '⚡',
    timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
    priority: 'medium',
    isActive: true,
    mandiId: 'jamalpur',
    metadata: {
      crowdLevel: 'low',
      expectedDuration: 30,
    }
  },
  {
    id: '3',
    type: 'weather',
    message: 'Rain expected at 11 AM',
    emoji: '🌧️',
    timestamp: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
    priority: 'medium',
    isActive: true,
    metadata: {
      weatherCondition: 'rain',
      expectedDuration: 120,
    }
  },
  {
    id: '4',
    type: 'transport',
    message: 'Highway traffic cleared',
    emoji: '🚛',
    timestamp: new Date(Date.now() - 8 * 60 * 1000), // 8 minutes ago
    priority: 'low',
    isActive: true,
  },
  {
    id: '5',
    type: 'price',
    message: 'Naroda prices down 3%',
    emoji: '📉',
    timestamp: new Date(Date.now() - 12 * 60 * 1000), // 12 minutes ago
    priority: 'medium',
    isActive: true,
    mandiId: 'naroda',
    metadata: {
      priceChange: -3,
    }
  }
];

type AlertFilter = 'all' | 'price' | 'crowd' | 'weather' | 'transport';

export const MarketIntelligencePanel: React.FC<MarketIntelligencePanelProps> = ({
  className = ''
}) => {
  const { t } = useTranslation();
  const [alerts, setAlerts] = useState<MarketAlert[]>(() => generateMockAlerts());
  const isLive = true;
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [selectedFilter, setSelectedFilter] = useState<AlertFilter>('all');

  // Initialize alerts and simulate real-time updates
  useEffect(() => {
    // Simulate real-time updates every 30 seconds
    const interval = setInterval(() => {
      setLastUpdate(new Date());
      
      // Occasionally add new alerts
      if (Math.random() > 0.7) {
        const newAlert: MarketAlert = {
          id: Date.now().toString(),
          type: ['price', 'crowd', 'weather', 'transport'][Math.floor(Math.random() * 4)] as MarketAlert['type'],
          message: 'New market update available',
          emoji: ['📊', '👥', '🌤️', '🚚'][Math.floor(Math.random() * 4)],
          timestamp: new Date(),
          priority: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)] as MarketAlert['priority'],
          isActive: true,
        };
        
        setAlerts(prev => [newAlert, ...prev.slice(0, 9)]); // Keep only 10 most recent
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const filteredAlerts = selectedFilter === 'all' 
    ? alerts 
    : alerts.filter(alert => alert.type === selectedFilter);

  const getPriorityColor = (priority: MarketAlert['priority']) => {
    switch (priority) {
      case 'high': return 'border-red-200 bg-red-50 dark:bg-red-900/20';
      case 'medium': return 'border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20';
      case 'low': return 'border-green-200 bg-green-50 dark:bg-green-900/20';
      default: return 'border-gray-200 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const getTypeColor = (type: MarketAlert['type']) => {
    switch (type) {
      case 'price': return 'text-blue-600 dark:text-blue-400';
      case 'crowd': return 'text-purple-600 dark:text-purple-400';
      case 'weather': return 'text-gray-600 dark:text-gray-400';
      case 'transport': return 'text-orange-600 dark:text-orange-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const refreshAlerts = () => {
    setAlerts(generateMockAlerts());
    setLastUpdate(new Date());
  };

  return (
    <section className={`${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <Bell className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold text-primary">{t('market.intelligence')}</h2>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full pulse-live">
              {t('market.live')}
            </span>
            {isLive && (
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-secondary">
            Last update: {formatAlertTimestamp(lastUpdate)}
          </span>
          <button
            onClick={refreshAlerts}
            className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
            aria-label="Refresh alerts"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {([
          { key: 'all', label: 'All Alerts', icon: Bell },
          { key: 'price', label: 'Prices', icon: TrendingUp },
          { key: 'crowd', label: 'Crowd', icon: Users },
          { key: 'weather', label: 'Weather', icon: Cloud },
          { key: 'transport', label: 'Transport', icon: Zap }
        ] as Array<{ key: AlertFilter; label: string; icon: LucideIcon }>).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setSelectedFilter(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedFilter === key
                ? 'bg-primary text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="text-sm">{label}</span>
            {key === 'all' && (
              <span className="px-2 py-1 bg-white/20 rounded-full text-xs">
                {alerts.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Alerts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAlerts.map((alert) => (
          <div
            key={alert.id}
            className={`glass p-4 rounded-xl border hover-lift transition-all duration-200 ${getPriorityColor(alert.priority)}`}
          >
            <div className="flex items-start gap-3">
              <div className="text-2xl flex-shrink-0">
                {alert.emoji}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs font-medium uppercase tracking-wide ${getTypeColor(alert.type)}`}>
                    {alert.type}
                  </span>
                  {alert.priority === 'high' && (
                    <AlertTriangle className="w-3 h-3 text-red-500" />
                  )}
                </div>
                
                <p className="font-medium text-gray-800 dark:text-gray-200 mb-2">
                  {alert.message}
                </p>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-secondary flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatAlertTimestamp(alert.timestamp)}
                  </span>
                  
                  {alert.metadata?.expectedDuration && (
                    <span className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">
                      {alert.metadata.expectedDuration}min
                    </span>
                  )}
                </div>

                {/* Additional metadata display */}
                {alert.metadata?.priceChange && (
                  <div className="mt-2 flex items-center gap-1">
                    {alert.metadata.priceChange > 0 ? (
                      <TrendingUp className="w-3 h-3 text-green-500" />
                    ) : (
                      <TrendingDown className="w-3 h-3 text-red-500" />
                    )}
                    <span className={`text-xs font-medium ${
                      alert.metadata.priceChange > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {alert.metadata.priceChange > 0 ? '+' : ''}{alert.metadata.priceChange}%
                    </span>
                  </div>
                )}

                {alert.metadata?.crowdLevel && (
                  <div className="mt-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      alert.metadata.crowdLevel === 'low' 
                        ? 'bg-green-100 text-green-700' 
                        : alert.metadata.crowdLevel === 'medium'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {alert.metadata.crowdLevel} crowd
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredAlerts.length === 0 && (
        <div className="text-center py-12">
          <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">
            No {selectedFilter !== 'all' ? selectedFilter : ''} alerts at the moment
          </p>
          <button
            onClick={refreshAlerts}
            className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            Refresh Alerts
          </button>
        </div>
      )}

      {/* Summary Stats */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center p-4 glass rounded-xl">
          <div className="text-2xl font-bold text-primary">{alerts.length}</div>
          <div className="text-sm text-secondary">Total Alerts</div>
        </div>
        <div className="text-center p-4 glass rounded-xl">
          <div className="text-2xl font-bold text-red-600">
            {alerts.filter(a => a.priority === 'high').length}
          </div>
          <div className="text-sm text-secondary">High Priority</div>
        </div>
        <div className="text-center p-4 glass rounded-xl">
          <div className="text-2xl font-bold text-green-600">
            {alerts.filter(a => a.type === 'price' && a.message.includes('up')).length}
          </div>
          <div className="text-sm text-secondary">Price Increases</div>
        </div>
        <div className="text-center p-4 glass rounded-xl">
          <div className="text-2xl font-bold text-blue-600">
            {alerts.filter(a => a.isActive).length}
          </div>
          <div className="text-sm text-secondary">Active Now</div>
        </div>
      </div>
    </section>
  );
};

export default MarketIntelligencePanel;