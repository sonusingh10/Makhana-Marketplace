import { randomUUID } from 'node:crypto';
import { hash } from 'bcryptjs';
import { db } from '../lib/db';

const samples = [
  { id: 'demo_listing_supaul_5', grade: '5 Sutta', district: 'Supaul', village: 'Demo Village A', price: 640, stock: 420, minimum: 50, quality: 'Demo lot, cleaned and sorted.' },
  { id: 'demo_listing_saharsa_6', grade: '6 Sutta', district: 'Saharsa', village: 'Demo Village B', price: 710, stock: 300, minimum: 25, quality: 'Fictional local demonstration listing.' },
  { id: 'demo_listing_madhubani_4', grade: '4 Sutta', district: 'Madhubani', village: 'Demo Village C', price: 590, stock: 650, minimum: 100, quality: 'Sample quality details for local UI testing.' },
  { id: 'demo_listing_darbhanga_7', grade: '7 Sutta', district: 'Darbhanga', village: 'Demo Village D', price: 820, stock: 180, minimum: 20, quality: 'Illustrative data only.' },
  { id: 'demo_listing_purnia_5', grade: '5 Sutta', district: 'Purnia', village: 'Demo Village E', price: 670, stock: 900, minimum: 100, quality: 'No real farmer or market data.' },
  { id: 'demo_listing_katihar_custom', grade: 'Other / Custom Grade', district: 'Katihar', village: 'Demo Village F', price: 560, stock: 120, minimum: 10, quality: 'Custom demo description; confirm grade details with seller in real listings.' },
];

async function main() {
  if (process.env.ENABLE_DEMO_SEED !== '1' || process.env.NODE_ENV === 'production') {
    throw new Error('Demo seeding blocked. Set ENABLE_DEMO_SEED=1 in local development only.');
  }
  const farmerIds: string[] = [];
  for (let index = 0; index < 3; index++) {
    const id = `demo_farmer_${index + 1}`;
    farmerIds.push(id);
    const email = `demo.farmer.${index + 1}@example.test`;
    await db.user.upsert({
      where: { id },
      create: { id, fullName: `Demo Farmer ${index + 1}`, email, mobile: `+91990000000${index + 1}`, passwordHash: await hash(randomUUID(), 12), role: 'FARMER', status: 'VERIFIED', farmerProfile: { create: { displayName: `Demo Farmer ${index + 1}` } } },
      update: { status: 'VERIFIED' },
    });
  }
  const grades = await db.productGrade.findMany({ where: { active: true } });
  const gradeByName = new Map(grades.map((grade) => [grade.name, grade.id]));
  for (let index = 0; index < samples.length; index++) {
    const sample = samples[index];
    const gradeId = gradeByName.get(sample.grade);
    if (!gradeId) throw new Error(`Missing configured grade: ${sample.grade}`);
    const ownerId = farmerIds[index % farmerIds.length];
    const listing = await db.productListing.upsert({
      where: { id: sample.id },
      create: { id: sample.id, ownerId, gradeId, productName: 'Makhana · Demo', description: sample.quality, qualityDescription: 'Fictional test data. Not a real market offer.', pricePerKg: sample.price, stockKg: sample.stock, minimumOrderKg: sample.minimum, district: sample.district, village: sample.village, status: 'ACTIVE', isDemo: true },
      update: { ownerId, gradeId, pricePerKg: sample.price, stockKg: sample.stock, minimumOrderKg: sample.minimum, district: sample.district, village: sample.village, status: 'ACTIVE', isDemo: true },
    });
    if (await db.listingPriceHistory.count({ where: { listingId: listing.id } }) === 0) await db.listingPriceHistory.create({ data: { listingId: listing.id, changedById: ownerId, pricePerKg: sample.price } });
    if (await db.listingStockHistory.count({ where: { listingId: listing.id } }) === 0) await db.listingStockHistory.create({ data: { listingId: listing.id, changedById: ownerId, stockKg: sample.stock } });
  }
  console.info(`Seeded ${samples.length} clearly marked fictional demo listings.`);
}

main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : 'Demo seeding failed.'); process.exitCode = 1; }).finally(async () => db.$disconnect());
