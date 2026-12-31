import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth/session';
import { updateListingSchema } from '@/lib/listings/validation';

const sellerRoles = ['FARMER', 'FPO', 'SUPPLIER'];
export async function GET(_request: Request, context: { params: Promise<{ listingId: string }> }) {
  const { listingId } = await context.params;
  const listing = await db.productListing.findFirst({
    where: { id: listingId, status: 'ACTIVE', owner: { status: 'VERIFIED' } },
    include: { grade: { select: { id: true, name: true } }, images: { select: { id: true, altText: true }, orderBy: { sortOrder: 'asc' } }, owner: { select: { id: true, fullName: true, role: true, farmerProfile: { select: { displayName: true } }, businessProfile: { select: { businessName: true } } } } },
  });
  return listing ? NextResponse.json({ listing }) : NextResponse.json({ error: 'Listing not found.' }, { status: 404 });
}
export async function PATCH(request: Request, context: { params: Promise<{ listingId: string }> }) {
  const user = await getSessionUser();
  if (!user || user.status !== 'VERIFIED' || !sellerRoles.includes(user.role)) return NextResponse.json({ error: 'Verified seller account required.' }, { status: 403 });
  const parsed = updateListingSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid listing update.' }, { status: 400 });
  const { listingId } = await context.params;
  const existing = await db.productListing.findFirst({ where: { id: listingId, ownerId: user.id, status: { not: 'ARCHIVED' } } });
  if (!existing) return NextResponse.json({ error: 'Listing not found.' }, { status: 404 });
  if (parsed.data.gradeId) {
    const grade = await db.productGrade.findFirst({ where: { id: parsed.data.gradeId, active: true }, select: { id: true } });
    if (!grade) return NextResponse.json({ error: 'Choose an active product grade.' }, { status: 400 });
  }
  const nextStock = parsed.data.stockKg ?? Number(existing.stockKg);
  const nextMinimum = parsed.data.minimumOrderKg ?? Number(existing.minimumOrderKg);
  if (nextMinimum > nextStock) return NextResponse.json({ error: 'Minimum order cannot exceed available stock.' }, { status: 400 });
  const data = parsed.data;
  const listing = await db.$transaction(async (tx) => {
    const updated = await tx.productListing.update({ where: { id: existing.id, ownerId: user.id }, data });
    if (data.pricePerKg !== undefined && Number(existing.pricePerKg) !== data.pricePerKg) {
      await tx.listingPriceHistory.create({ data: { listingId: existing.id, changedById: user.id, pricePerKg: data.pricePerKg } });
    }
    if (data.stockKg !== undefined && Number(existing.stockKg) !== data.stockKg) {
      await tx.listingStockHistory.create({ data: { listingId: existing.id, changedById: user.id, stockKg: data.stockKg } });
    }
    return updated;
  });
  return NextResponse.json({ listing });
}
