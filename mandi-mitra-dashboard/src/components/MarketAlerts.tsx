import React from 'react';
import { useTranslation } from 'react-i18next';
import mockAlerts from '../services/mockAlerts';

const MarketAlerts: React.FC = () => {
  const { t } = useTranslation();

  const formatTime = (d: Date) => {
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <section className="mb-12">
      <div className="flex items-center gap-3 mb-6">
        <h2 className="text-2xl font-bold text-primary">{t('market.intelligence')}</h2>
        <span className="px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full pulse-live">{t('market.live')}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {mockAlerts.map(alert => (
          <div key={alert.id} className="glass p-4 rounded-xl hover-lift">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{alert.emoji}</span>
              <div>
                <p className="font-medium">{alert.message}</p>
                <p className="text-sm text-secondary">{formatTime(new Date(alert.timestamp))}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default MarketAlerts;
