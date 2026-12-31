import { NextResponse } from 'next/server';
import { compare } from 'bcryptjs';
import { db } from '@/lib/db';
import { createSession } from '@/lib/auth/session';
import { loginSchema } from '@/lib/auth/validation';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Enter your mobile or email and password.' }, { status: 400 });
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
