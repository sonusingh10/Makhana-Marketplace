import { NextResponse } from 'next/server';
import { hash } from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { db } from '@/lib/db';
import { registrationSchema } from '@/lib/auth/validation';
import { consumeRateLimit, requestAddress } from '@/lib/auth/rate-limit';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const limiter = await consumeRateLimit(`register:${requestAddress(request)}`, 5, 60 * 60 * 1000);
  if (!limiter.allowed) return NextResponse.json({ error: 'Too many registration attempts. Try again later.' }, { status: 429, headers: { 'Retry-After': String(limiter.retryAfterSeconds) } });
  const parsed = registrationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Check the registration details and try again.' }, { status: 400 });
  const input = parsed.data;
  try {
    const user = await db.$transaction(async (tx) => {
      const created = await tx.user.create({ data: {
        fullName: input.fullName,
        mobile: input.mobile,
        email: input.email ? input.email.toLowerCase() : null,
        passwordHash: await hash(input.password, 12),
        role: input.role,
        status: 'PENDING',
        location: { create: { district: input.district, city: input.city || null, village: input.village || null, address: input.address || null } },
        ...(input.role === 'FARMER' || input.role === 'FPO' ? {
          farmerProfile: { create: { displayName: input.businessName } },
        } : {
          businessProfile: { create: { businessName: input.businessName, contactPerson: input.fullName } },
        }),
      }, select: { id: true, fullName: true, role: true, status: true } });
      return created;
    });
    return NextResponse.json({ user, message: 'Registration submitted. Your account is pending review.' }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ error: 'An account with that mobile number or email already exists.' }, { status: 409 });
    }
    console.error('Registration failed', error);
    return NextResponse.json({ error: 'Registration is temporarily unavailable.' }, { status: 500 });
  }
}
