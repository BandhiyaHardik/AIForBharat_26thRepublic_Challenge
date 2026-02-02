import { env } from '../config/env.js';
import { connectToDatabase, disconnectFromDatabase } from '../config/database.js';
import { logger } from '../utils/logger.js';
import { User } from '../models/User.js';
import { FarmerProfile } from '../models/FarmerProfile.js';
import { Mandi } from '../models/Mandi.js';
import { MarketAlert } from '../models/MarketAlert.js';
import { InventoryItem } from '../models/InventoryItem.js';
import { generateNextInventoryFid, resetInventoryFidSequence } from '../utils/inventory-fid.js';
import { generateNextFarmerId } from '../utils/farmer-id.js';

async function seed() {
  await connectToDatabase();

  const adminEmail = 'admin@mandi-mitra.in';
  const farmerEmail = 'hardik@mandi-mitra.in';

  const admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    const passwordHash = await User.hashPassword('Admin@1234');
    await User.create({
      email: adminEmail,
      passwordHash,
      name: { en: 'Mandi-Mitra Admin' },
      role: 'admin',
      phone: '+91-90000-00000',
      preferredLanguage: 'en',
    });
    logger.info('Seeded admin user');
  }

  let farmer = await User.findOne({ email: farmerEmail });
  if (!farmer) {
    const passwordHash = await User.hashPassword('Farmer@1234');
    farmer = await User.create({
      email: farmerEmail,
      passwordHash,
      name: { en: 'Hardik' },
      role: 'farmer',
      phone: '+91-95555-55555',
      preferredLanguage: 'en',
      farmerId: await generateNextFarmerId(),
    });
    logger.info('Seeded farmer user');
  } else if (!farmer.farmerId) {
    farmer.farmerId = await generateNextFarmerId();
    await farmer.save();
  }

  const existingProfile = await FarmerProfile.findOne({ user: farmer._id });
  if (!existingProfile) {
    await FarmerProfile.create({
      user: farmer._id,
      location: 'Ahmedabad, Gujarat',
      currentLoad: 500,
      preferredLanguage: 'en',
      textDirection: 'ltr',
      holdings: [
        { crop: 'Potatoes', quantityKg: 500, lastUpdated: new Date() },
        { crop: 'Onions', quantityKg: 320, lastUpdated: new Date() },
      ],
    });
    logger.info('Seeded farmer profile');
  }

  const inventorySeed = [
    {
      crop: 'Potatoes',
      variety: 'Jyoti',
      grade: 'A',
      quantityKg: 400,
      status: 'stored' as const,
      condition: 'cooled' as const,
      storageLocation: 'Cold Storage · Bay 1',
      minPricePerKg: 40,
      targetPricePerKg: 48,
      tags: ['priority lot', 'export-ready'],
    },
    {
      crop: 'Onions',
      variety: 'N-53',
      grade: 'A',
      quantityKg: 250,
      status: 'reserved' as const,
      condition: 'dry' as const,
      storageLocation: 'Warehouse · Rack 3',
      minPricePerKg: 32,
      targetPricePerKg: 38,
      tags: ['reserved order'],
    },
    {
      crop: 'Tomatoes',
      variety: 'Arka Rakshak',
      grade: 'B',
      quantityKg: 120,
      status: 'in-transit' as const,
      condition: 'fresh' as const,
      storageLocation: 'Transit · Gujarat Logistics',
      minPricePerKg: 26,
      targetPricePerKg: 32,
      expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      tags: ['quick sale'],
    },
  ];

  await InventoryItem.deleteMany({ user: farmer._id });
  await resetInventoryFidSequence(farmer._id);

  for (const lot of inventorySeed) {
    const fid = await generateNextInventoryFid(farmer._id);
    await InventoryItem.create({
      user: farmer._id,
      fid,
      ...lot,
    });
  }
  logger.info('Seeded farmer inventory');

  const mandis = [
    {
      code: 'kalupur',
      name: 'Kalupur Mandi',
      distanceKm: 15,
      travelTimeMinutes: 25,
      currentPrice: 48,
      priceChange: 'up',
      aiScore: 94,
      demandLevel: 'high',
      volumeTraded: 120,
      waitTimeMinutes: 10,
      buyerCount: 42,
      isBestChoice: true,
      weatherOutlook: 'Clear skies, ideal trading window',
    },
    {
      code: 'jamalpur',
      name: 'Jamalpur Mandi',
      distanceKm: 22,
      travelTimeMinutes: 35,
      currentPrice: 45,
      priceChange: 'stable',
      aiScore: 72,
      demandLevel: 'medium',
      volumeTraded: 95,
      waitTimeMinutes: 20,
      buyerCount: 31,
      isBestChoice: false,
      weatherOutlook: 'Humid afternoon, moderate trading',
    },
    {
      code: 'naroda',
      name: 'Naroda Mandi',
      distanceKm: 28,
      travelTimeMinutes: 45,
      currentPrice: 42,
      priceChange: 'down',
      aiScore: 58,
      demandLevel: 'low',
      volumeTraded: 60,
      waitTimeMinutes: 35,
      buyerCount: 18,
      isBestChoice: false,
      weatherOutlook: 'Light showers expected in the evening',
    },
  ];

  for (const mandi of mandis) {
    await Mandi.findOneAndUpdate({ code: mandi.code }, mandi, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
  logger.info('Seeded mandi intelligence data');

  const alerts = [
    {
      type: 'price' as const,
      message: 'Kalupur prices up 8% compared to yesterday',
      emoji: '📈',
      priority: 'high' as const,
      mandiCode: 'kalupur',
    },
    {
      type: 'crowd' as const,
      message: 'Low crowd at Jamalpur until 1 PM',
      emoji: '⚡',
      priority: 'medium' as const,
      mandiCode: 'jamalpur',
    },
    {
      type: 'weather' as const,
      message: 'Rain expected near Naroda around 6 PM',
      emoji: '🌧️',
      priority: 'medium' as const,
      mandiCode: 'naroda',
    },
  ];

  await MarketAlert.deleteMany({});
  await MarketAlert.insertMany(alerts);
  logger.info('Seeded market alerts');
}

seed()
  .catch((error) => {
    logger.error('Seed script failed', error);
    process.exit(1);
  })
  .finally(async () => {
    await disconnectFromDatabase();
    logger.info('Seed script complete');
    process.exit(0);
  });
