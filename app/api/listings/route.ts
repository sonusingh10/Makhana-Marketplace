import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth/session';
import { createListingSchema } from '@/lib/listings/validation';

const sellerRoles = ['FARMER', 'FPO', 'SUPPLIER'];
const listingView = {
  grade: { select: { id: true, name: true } },
  owner: { select: { id: true, fullName: true, role: true, farmerProfile: { select: { displayName: true } }, businessProfile: { select: { businessName: true } } } },
} as const;

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  if (params.get('mine') === '1') {
    const user = await getSessionUser();
    if (!user || !sellerRoles.includes(user.role) || user.status !== 'VERIFIED') return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    const listings = await db.productListing.findMany({ where: { ownerId: user.id, status: { not: 'ARCHIVED' } }, include: listingView, orderBy: { updatedAt: 'desc' } });
    return NextResponse.json({ listings });
  }
  const district = params.get('district');
  const gradeId = params.get('gradeId');
  const listings = await db.productListing.findMany({
    where: { status: 'ACTIVE', owner: { status: 'VERIFIED' }, ...(district ? { district: { equals: district, mode: 'insensitive' } } : {}), ...(gradeId ? { gradeId } : {}) },
    include: listingView,
    orderBy: { updatedAt: 'desc' },
    take: 100,
  });
  return NextResponse.json({ listings });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.status !== 'VERIFIED' || !sellerRoles.includes(user.role)) return NextResponse.json({ error: 'Verified seller account required.' }, { status: 403 });
  const parsed = createListingSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Check the listing details, price and stock values.' }, { status: 400 });
  const grade = await db.productGrade.findFirst({ where: { id: parsed.data.gradeId, active: true }, select: { id: true } });
  if (!grade) return NextResponse.json({ error: 'Choose an active product grade.' }, { status: 400 });
  const listing = await db.$transaction(async (tx) => {
    const created = await tx.productListing.create({ data: { ...parsed.data, ownerId: user.id, gradeId: grade.id, status: 'ACTIVE' } });
    await tx.listingPriceHistory.create({ data: { listingId: created.id, changedById: user.id, pricePerKg: created.pricePerKg } });
    await tx.listingStockHistory.create({ data: { listingId: created.id, changedById: user.id, stockKg: created.stockKg } });
    return created;
  });
  return NextResponse.json({ listing }, { status: 201 });
}
