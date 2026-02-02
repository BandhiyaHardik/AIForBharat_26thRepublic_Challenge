import type { MarketAlert } from '../types';

const now = Date.now();

export const mockAlerts: MarketAlert[] = [
  {
    id: 'alert-kalupur-price-spike',
    type: 'price',
    message: 'Kalupur mandi prices up 8% compared to yesterday',
    emoji: '📈',
    timestamp: new Date(now - 2 * 60 * 1000),
    priority: 'high',
    isActive: true,
    mandiId: 'kalupur',
    metadata: {
      priceChange: 8,
      expectedDuration: 45,
    },
  },
  {
    id: 'alert-jamalpur-crowd',
    type: 'crowd',
    message: 'Low crowd at Jamalpur until 1 PM',
    emoji: '⚡',
    timestamp: new Date(now - 7 * 60 * 1000),
    priority: 'medium',
    isActive: true,
    mandiId: 'jamalpur',
    metadata: {
      crowdLevel: 'low',
      expectedDuration: 60,
    },
  },
  {
    id: 'alert-naroda-weather',
    type: 'weather',
    message: 'Rain expected near Naroda around 6 PM',
    emoji: '🌧️',
    timestamp: new Date(now - 25 * 60 * 1000),
    priority: 'medium',
    isActive: true,
    mandiId: 'naroda',
    metadata: {
      weatherCondition: 'Light showers',
      expectedDuration: 90,
    },
  },
  {
    id: 'alert-logistics-route',
    type: 'transport',
    message: 'Faster route via SH-41, saves 12 minutes',
    emoji: '🚛',
    timestamp: new Date(now - 40 * 60 * 1000),
    priority: 'low',
    isActive: false,
    metadata: {
      expectedDuration: 30,
    },
  },
  {
    id: 'alert-general-mandi',
    type: 'general',
    message: 'Digital payments desk live at Kalupur platform 3',
    emoji: '📢',
    timestamp: new Date(now - 55 * 60 * 1000),
    priority: 'low',
    isActive: true,
  },
];

export default mockAlerts;
