import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/session';
import { db } from '@/lib/db';
import { reviewSchema } from '@/lib/auth/validation';

export async function POST(request: Request, context: { params: Promise<{ userId: string }> }) {
  const admin = await requireRole('ADMIN');
  if (!admin) return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  const parsed = reviewSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid review decision.' }, { status: 400 });
  const { userId } = await context.params;
  const result = await db.$transaction(async (tx) => {
    const updated = await tx.user.updateMany({
      where: { id: userId, status: 'PENDING', role: { not: 'ADMIN' } },
      data: {
        status: parsed.data.decision === 'approve' ? 'VERIFIED' : 'REJECTED',
        reviewedAt: new Date(),
        reviewedById: admin.id,
        rejectionReason: parsed.data.decision === 'reject' ? (parsed.data.reason || 'Registration was not approved.') : null,
      },
    });
    if (updated.count !== 1) return 0;
    await tx.auditLog.create({ data: {
      actorId: admin.id,
      targetUserId: userId,
      action: parsed.data.decision === 'approve' ? 'REGISTRATION_APPROVED' : 'REGISTRATION_REJECTED',
      metadata: parsed.data.decision === 'reject' ? { reason: parsed.data.reason || 'Registration was not approved.' } : undefined,
    } });
    return updated.count;
  });
  if (result !== 1) return NextResponse.json({ error: 'Pending registration not found.' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
