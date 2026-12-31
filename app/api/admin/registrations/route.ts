import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/session';
import { db } from '@/lib/db';

export async function GET() {
  if (!(await requireRole('ADMIN'))) return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  const registrations = await db.user.findMany({
    where: { status: 'PENDING', role: { not: 'ADMIN' } },
    select: { id: true, fullName: true, mobile: true, email: true, role: true, createdAt: true, location: { select: { district: true, city: true, village: true } } },
    orderBy: { createdAt: 'asc' },
  });
  return NextResponse.json({ registrations });
}
