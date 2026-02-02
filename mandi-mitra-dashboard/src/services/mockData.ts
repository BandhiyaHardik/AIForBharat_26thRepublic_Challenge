import type { MandiData } from '../types/mandi';

export const farmerProfile = {
  id: 'f001',
  name: {
    en: 'Hardik',
    gu: 'હરદીક',
  },
  location: 'Ahmedabad, Gujarat',
  currentLoad: 500,
  preferredLanguage: 'en',
  textDirection: 'ltr',
};

export const mandisData: MandiData[] = [
  {
    id: 'kalupur',
    name: 'Kalupur Mandi',
    distance: 15,
    travelTime: 25,
    currentPrice: 48,
    priceChange: 'up',
    aiScore: 94,
    demandLevel: 'high',
    volumeTraded: 120,
    waitTime: 10,
    buyerCount: 42,
    isBestChoice: true,
  },
  {
    id: 'jamalpur',
    name: 'Jamalpur Mandi',
    distance: 22,
    travelTime: 35,
    currentPrice: 45,
    priceChange: 'stable',
    aiScore: 72,
    demandLevel: 'medium',
    volumeTraded: 95,
    waitTime: 20,
    buyerCount: 31,
    isBestChoice: false,
  },
  {
    id: 'naroda',
    name: 'Naroda Mandi',
    distance: 28,
    travelTime: 45,
    currentPrice: 42,
    priceChange: 'down',
    aiScore: 58,
    demandLevel: 'low',
    volumeTraded: 60,
    waitTime: 35,
    buyerCount: 18,
    isBestChoice: false,
  },
];

export default {
  farmerProfile,
  mandisData,
};
