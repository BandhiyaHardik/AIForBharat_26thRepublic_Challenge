import React from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles } from 'lucide-react';
import { mandisData } from '../services/mockData';
import { calculateProfit, formatCurrency } from '../types/profit';

const AIRecommendationCard: React.FC = () => {
  const { t } = useTranslation();

  const mandis = React.useMemo(() => mandisData.map(m => ({ ...m, calc: calculateProfit(m.currentPrice, m.distance, m.waitTime) })), []);
  const best = mandis.reduce((a, b) => (a.calc.netProfit > b.calc.netProfit ? a : b), mandis[0]);

  return (
    <section className="mb-12">
      <div className="ai-gradient rounded-2xl p-8 text-white shadow-2xl relative overflow-hidden hover-lift">
        <div className="absolute top-4 right-4 opacity-30">
          <Sparkles className="w-8 h-8" />
        </div>
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="w-6 h-6" />
            <h2 className="text-2xl font-bold">{t('ai.recommendation')}</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <p className="text-lg mb-4 opacity-90">{t('ai.recommendationText')}</p>
              <div className="text-4xl font-bold mb-2">{formatCurrency(best.calc.netProfit)}</div>
              <p className="opacity-75">{t('ai.afterCosts')}</p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="text-center glass p-4 rounded-xl">
                <div className="text-2xl font-bold">{typeof best.aiScore === 'number' ? `${best.aiScore}%` : '—'}</div>
                <div className="text-sm opacity-75">{t('ai.confidence')}</div>
              </div>
              <div className="text-center glass p-4 rounded-xl">
                <div className="text-2xl font-bold">{Math.round(best.calc.profitMargin)}%</div>
                <div className="text-sm opacity-75">{t('ai.profitMargin')}</div>
              </div>
              <div className="text-center glass p-4 rounded-xl">
                <div className="text-2xl font-bold">{Math.round(best.calc.roi)}%</div>
                <div className="text-sm opacity-75">{t('ai.roi')}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AIRecommendationCard;