import { NextResponse } from 'next/server';
import { compare } from 'bcryptjs';
import { db } from '@/lib/db';
import { createSession } from '@/lib/auth/session';
import { loginSchema } from '@/lib/auth/validation';
import { consumeRateLimit, requestAddress } from '@/lib/auth/rate-limit';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Enter your mobile or email and password.' }, { status: 400 });
  const limiter = await consumeRateLimit(`login:${requestAddress(request)}`, 10, 15 * 60 * 1000);
  if (!limiter.allowed) return NextResponse.json({ error: 'Too many sign-in attempts. Try again later.' }, { status: 429, headers: { 'Retry-After': String(limiter.retryAfterSeconds) } });
  const identifier = parsed.data.identifier.toLowerCase();
  const user = await db.user.findFirst({ where: { OR: [{ mobile: parsed.data.identifier }, { email: identifier }] } });
  if (!user || !(await compare(parsed.data.password, user.passwordHash))) {
    return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
  }
  if (user.status === 'SUSPENDED' || user.status === 'REJECTED') {
    return NextResponse.json({ error: 'This account cannot sign in. Contact support for help.' }, { status: 403 });
  }
  await createSession(user.id);
  return NextResponse.json({ user: { id: user.id, fullName: user.fullName, role: user.role, status: user.status } });
}
