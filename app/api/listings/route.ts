import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth/session';
import { createListingSchema } from '@/lib/listings/validation';

const sellerRoles = ['FARMER', 'FPO', 'SUPPLIER'];
const listingView = {
  images: { select: { id: true, altText: true }, orderBy: { sortOrder: 'asc' as const } },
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
  const query = params.get('q')?.trim();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const pageSize = Math.min(24, Math.max(1, Number(params.get('pageSize')) || 12));
  const minPrice = Number(params.get('minPrice'));
  const maxPrice = Number(params.get('maxPrice'));
  const minStock = Number(params.get('minStock'));
  const allowedSorts = ['newest', 'price_asc', 'price_desc', 'stock_desc'] as const;
  type Sort = (typeof allowedSorts)[number];
  const requestedSort = params.get('sort');
  const sort: Sort = allowedSorts.includes(requestedSort as Sort) ? requestedSort as Sort : 'newest';
  const where = {
    status: 'ACTIVE' as const,
    owner: { status: 'VERIFIED' as const },
    ...(district ? { district: { equals: district, mode: 'insensitive' as const } } : {}),
    ...(gradeId ? { gradeId } : {}),
    ...(Number.isFinite(minPrice) && minPrice > 0 ? { pricePerKg: { gte: minPrice } } : {}),
    ...(Number.isFinite(maxPrice) && maxPrice > 0 ? { pricePerKg: { ...(Number.isFinite(minPrice) && minPrice > 0 ? { gte: minPrice } : {}), lte: maxPrice } } : {}),
    ...(Number.isFinite(minStock) && minStock > 0 ? { stockKg: { gte: minStock } } : {}),
    ...(query ? { OR: [
      { productName: { contains: query, mode: 'insensitive' as const } },
      { district: { contains: query, mode: 'insensitive' as const } },
      { village: { contains: query, mode: 'insensitive' as const } },
      { owner: { fullName: { contains: query, mode: 'insensitive' as const } } },
      { grade: { name: { contains: query, mode: 'insensitive' as const } } },
    ] } : {}),
  };
  const orderBy = sort === 'price_asc' ? { pricePerKg: 'asc' as const } : sort === 'price_desc' ? { pricePerKg: 'desc' as const } : sort === 'stock_desc' ? { stockKg: 'desc' as const } : { updatedAt: 'desc' as const };
  const [listings, total] = await db.$transaction([
    db.productListing.findMany({ where, include: listingView, orderBy, skip: (page - 1) * pageSize, take: pageSize }),
    db.productListing.count({ where }),
  ]);
  return NextResponse.json({ listings, page, pageSize, total, pageCount: Math.ceil(total / pageSize) });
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
