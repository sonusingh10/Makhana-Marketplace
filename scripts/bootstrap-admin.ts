import { hash } from 'bcryptjs';
import { db } from '../lib/db';

async function main() {
  const fullName = process.env.BOOTSTRAP_ADMIN_NAME?.trim();
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  const mobile = process.env.BOOTSTRAP_ADMIN_MOBILE?.trim();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  if (!fullName || !email || !mobile || !password || password.length < 16) {
    throw new Error('Set BOOTSTRAP_ADMIN_NAME, BOOTSTRAP_ADMIN_EMAIL, BOOTSTRAP_ADMIN_MOBILE, and a BOOTSTRAP_ADMIN_PASSWORD of at least 16 characters.');
  }
  const existingAdmins = await db.user.count({ where: { role: 'ADMIN' } });
  if (existingAdmins > 0) throw new Error('Bootstrap refused: an administrator already exists.');
  await db.user.create({ data: {
    fullName, email, mobile, passwordHash: await hash(password, 12), role: 'ADMIN', status: 'VERIFIED',
  } });
  console.info('Initial verified administrator created. Remove bootstrap environment values now.');
}

main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : 'Admin bootstrap failed.'); process.exitCode = 1; }).finally(async () => db.$disconnect());
