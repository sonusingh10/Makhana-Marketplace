import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const databaseUrl = process.env.TEST_DATABASE_URL;
const enabled = Boolean(databaseUrl);
const baseUrl = 'http://127.0.0.1:3107';
const db = enabled ? new PrismaClient({ datasources: { db: { url: databaseUrl } } }) : null;
let server: ChildProcess | undefined;
let adminId: string | undefined;
let createdUserIds: string[] = [];

describe('T003 registration and admin workflow integration', { skip: !enabled }, () => {
  before(async () => {
    if (!db) return;
    await db.auditLog.deleteMany();
    await db.rateLimitBucket.deleteMany();
    await db.session.deleteMany();
    await db.user.deleteMany({ where: { role: { not: 'ADMIN' } } });
    await db.user.deleteMany({ where: { role: 'ADMIN', email: 'integration-admin@example.test' } });
    const admin = await db.user.create({ data: {
      fullName: 'Integration Admin', email: 'integration-admin@example.test', mobile: '+919999000001',
      passwordHash: await hash('integration-password-very-long', 4), role: 'ADMIN', status: 'VERIFIED',
    } });
    adminId = admin.id;
    server = spawn('npm', ['run', 'start', '--', '--hostname', '127.0.0.1', '--port', '3107'], {
      env: { ...process.env, DATABASE_URL: databaseUrl }, stdio: 'inherit',
    });
    for (let attempt = 0; attempt < 80; attempt++) {
      try { const response = await fetch(baseUrl); if (response.ok) return; } catch { /* wait for Next.js */ }
      await delay(250);
    }
    throw new Error('Next.js server did not start for integration tests.');
  });

  after(async () => {
    if (server && server.exitCode === null) { server.kill('SIGTERM'); }
    if (db) {
      if (createdUserIds.length) await db.user.deleteMany({ where: { id: { in: createdUserIds } } });
      if (adminId) await db.user.delete({ where: { id: adminId } }).catch(() => undefined);
      await db.$disconnect();
    }
  });

  it('registers a buyer, blocks admin creation, approves and rejects pending accounts with audit history', async () => {
    const unique = Date.now();
    const register = (mobile: string, name: string) => fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': `198.51.100.${(unique % 200) + 1}` },
      body: JSON.stringify({ fullName: name, mobile, email: `${mobile.slice(-4)}-${unique}@example.test`, password: 'valid-integration-password', role: 'BUSINESS_BUYER', businessName: `${name} shop`, district: 'Supaul' }),
    });
    const buyerResponse = await register('+919800000001', 'Buyer One');
    assert.equal(buyerResponse.status, 201);
    const buyer = (await buyerResponse.json()).user as { id: string; status: string };
    createdUserIds.push(buyer.id);
    assert.equal(buyer.status, 'PENDING');
    assert.equal((await fetch(`${baseUrl}/api/admin/registrations`)).status, 403);

    const forbidden = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': `203.0.113.${(unique % 200) + 1}` },
      body: JSON.stringify({ fullName: 'Bad Admin', mobile: '+919800000099', password: 'valid-integration-password', role: 'ADMIN', businessName: 'Bad', district: 'Supaul' }),
    });
    assert.equal(forbidden.status, 400);

    const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ identifier: 'integration-admin@example.test', password: 'integration-password-very-long' }),
    });
    assert.equal(adminLogin.status, 200);
    const adminCookie = adminLogin.headers.get('set-cookie')?.split(';')[0];
    assert.ok(adminCookie);
    const registrations = await fetch(`${baseUrl}/api/admin/registrations`, { headers: { cookie: adminCookie } });
    assert.equal(registrations.status, 200);

    const approve = await fetch(`${baseUrl}/api/admin/registrations/${buyer.id}/review`, {
      method: 'POST', headers: { cookie: adminCookie, 'content-type': 'application/json' }, body: JSON.stringify({ decision: 'approve' }),
    });
    assert.equal(approve.status, 200);
    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ identifier: '+919800000001', password: 'valid-integration-password' }),
    });
    assert.equal(login.status, 200);
    const sessionCookie = login.headers.get('set-cookie')?.split(';')[0];
    assert.ok(sessionCookie);
    assert.equal((await fetch(`${baseUrl}/api/auth/me`, { headers: { cookie: sessionCookie } })).status, 200);

    const secondResponse = await register('+919800000002', 'Buyer Two');
    assert.equal(secondResponse.status, 201);
    const second = (await secondResponse.json()).user as { id: string };
    createdUserIds.push(second.id);
    const reject = await fetch(`${baseUrl}/api/admin/registrations/${second.id}/review`, {
      method: 'POST', headers: { cookie: adminCookie, 'content-type': 'application/json' }, body: JSON.stringify({ decision: 'reject', reason: 'Integration test rejection' }),
    });
    assert.equal(reject.status, 200);
    const throttledAddress = `192.0.2.${(unique % 200) + 1}`;
    for (let attempt = 0; attempt < 5; attempt++) {
      const limited = await fetch(`${baseUrl}/api/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': throttledAddress }, body: '{}' });
      assert.equal(limited.status, 400);
    }
    const throttled = await fetch(`${baseUrl}/api/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': throttledAddress }, body: '{}' });
    assert.equal(throttled.status, 429);

    const audits = await db!.auditLog.findMany({ where: { actorId: adminId, targetUserId: { in: [buyer.id, second.id] } } });
    assert.equal(audits.length, 2);
    assert.deepEqual(new Set(audits.map((record) => record.action)), new Set(['REGISTRATION_APPROVED', 'REGISTRATION_REJECTED']));
  });
});
