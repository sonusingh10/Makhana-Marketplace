import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const grades = await db.productGrade.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } });
  return NextResponse.json({ grades });
}
