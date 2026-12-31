import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { UserRole } from '@prisma/client';
import { db } from '@/lib/db';

const COOKIE_NAME = 'mm_session';
const SESSION_DAYS = 14;
const hash = (value: string) => createHash('sha256').update(value).digest('hex');

export async function createSession(userId: string) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000);
  await db.session.create({ data: { userId, tokenHash: hash(token), expiresAt } });
  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', expires: expiresAt,
  });
}

export async function getSessionUser() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: hash(token) },
    include: { user: { select: { id: true, fullName: true, role: true, status: true } } },
  });
  if (!session || session.expiresAt <= new Date()) return null;
  return session.user;
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: hash(token) } });
  cookieStore.delete(COOKIE_NAME);
}

export async function requireRole(role: UserRole) {
  const user = await getSessionUser();
  if (!user || user.role !== role || user.status !== 'VERIFIED') return null;
  return user;
}
