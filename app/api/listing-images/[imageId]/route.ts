import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { readListingImage } from '@/lib/listings/image-storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(_request: Request, context: { params: Promise<{ imageId: string }> }) {
  const { imageId } = await context.params;
  const image = await db.listingImage.findFirst({ where: { id: imageId, listing: { status: 'ACTIVE', owner: { status: 'VERIFIED' } } } });
  if (!image) return new NextResponse(null, { status: 404 });
  try {
    const bytes = await readListingImage(image.storageKey);
    return new NextResponse(new Uint8Array(bytes), { headers: { 'Content-Type': image.contentType, 'Content-Length': String(bytes.length), 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' } });
  } catch { return new NextResponse(null, { status: 404 }); }
}
