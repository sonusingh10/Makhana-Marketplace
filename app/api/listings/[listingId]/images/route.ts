import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth/session';
import { removeListingImage, saveListingImage } from '@/lib/listings/image-storage';

const sellerRoles = ['FARMER', 'FPO', 'SUPPLIER'];
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request, context: { params: Promise<{ listingId: string }> }) {
  const user = await getSessionUser();
  if (!user || user.status !== 'VERIFIED' || !sellerRoles.includes(user.role)) return NextResponse.json({ error: 'Verified seller account required.' }, { status: 403 });
  const { listingId } = await context.params;
  const listing = await db.productListing.findFirst({ where: { id: listingId, ownerId: user.id, status: { not: 'ARCHIVED' } }, include: { _count: { select: { images: true } } } });
  if (!listing) return NextResponse.json({ error: 'Listing not found.' }, { status: 404 });
  if (listing._count.images >= 5) return NextResponse.json({ error: 'A listing can have at most 5 images.' }, { status: 400 });
  const form = await request.formData().catch(() => null);
  const file = form?.get('image');
  if (!(file instanceof File)) return NextResponse.json({ error: 'Choose an image file.' }, { status: 400 });
  if (file.size === 0 || file.size > 5 * 1024 * 1024) return NextResponse.json({ error: 'Image must be 5 MB or smaller.' }, { status: 400 });
  const bytes = Buffer.from(await file.arrayBuffer());
  let saved: Awaited<ReturnType<typeof saveListingImage>>;
  try { saved = await saveListingImage(bytes, file.type); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Invalid image.' }, { status: 400 }); }
  try {
    const image = await db.listingImage.create({ data: { listingId, ...saved, altText: file.name.slice(0, 160) } });
    return NextResponse.json({ image: { id: image.id, url: `/api/listing-images/${image.id}`, altText: image.altText } }, { status: 201 });
  } catch (error) {
    await removeListingImage(saved.storageKey);
    throw error;
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ listingId: string }> }) {
  const user = await getSessionUser();
  if (!user || user.status !== 'VERIFIED' || !sellerRoles.includes(user.role)) return NextResponse.json({ error: 'Verified seller account required.' }, { status: 403 });
  const listingId = (await context.params).listingId;
  const imageId = new URL(request.url).searchParams.get('imageId');
  if (!imageId) return NextResponse.json({ error: 'Image id is required.' }, { status: 400 });
  const image = await db.listingImage.findFirst({ where: { id: imageId, listingId, listing: { ownerId: user.id } } });
  if (!image) return NextResponse.json({ error: 'Image not found.' }, { status: 404 });
  await db.listingImage.delete({ where: { id: image.id } });
  await removeListingImage(image.storageKey);
  return NextResponse.json({ ok: true });
}
