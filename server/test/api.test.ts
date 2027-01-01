// Writes to the database in DATABASE_URL, so it insists on a local one.
process.env.JWT_SECRET = 'test-secret-that-is-long-enough';
process.env.TELEGRAM_BOT_TOKEN = '';
process.env.TELEGRAM_CHAT_ID = '';
const host = new URL(process.env.DATABASE_URL ?? 'postgresql://missing').hostname;
if (!['localhost', '127.0.0.1'].includes(host)) {
  throw new Error('Set DATABASE_URL to a local test database before running the tests');
}

import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { AddressInfo } from 'node:net';
import { Server } from 'node:http';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';

const { createApp } = require('../src/app') as typeof import('../src/app');
const { prisma } = require('../src/lib/prisma') as typeof import('../src/lib/prisma');

let server: Server;
let base: string;
const username = `test-admin-${Date.now()}`;

async function call(method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  return { status: res.status, body: (await res.json()) as any };
}

before(async () => {
  await prisma.admin.create({ data: { username, password: await bcrypt.hash('correct-password', 4) } });
  server = createApp().listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
});

after(async () => {
  await prisma.admin.delete({ where: { username } });
  await prisma.$disconnect();
  server.close();
});

const login = async () =>
  (await call('POST', '/admin/login', { username, password: 'correct-password' })).body.token as string;

test('health reports the database', async () => {
  assert.deepEqual(await call('GET', '/health'), { status: 200, body: { status: 'ok', database: 'up' } });
});

test('login rejects a wrong password and an unknown user alike', async () => {
  const wrong = await call('POST', '/admin/login', { username, password: 'nope' });
  const unknown = await call('POST', '/admin/login', { username: 'nobody', password: 'nope' });
  assert.equal(wrong.status, 401);
  assert.deepEqual(wrong, unknown);
});

test('admin routes refuse missing and forged tokens', async () => {
  assert.equal((await call('GET', '/messages')).status, 401);
  assert.equal((await call('POST', '/skills', { name: 'x', category: 'y' })).status, 401);
  assert.equal((await call('GET', '/messages', undefined, jwt.sign({ id: 1 }, 'secret'))).status, 401);
});

test('a project can be created, updated and deleted', async () => {
  const token = await login();
  const data = { title: 'T', description: 'D', tags: 'A,B', link: '' };
  const created = await call('POST', '/projects', data, token);
  assert.equal(created.status, 201);
  assert.equal(created.body.link, '#');
  const path = `/projects/${created.body.id}`;
  assert.equal((await call('PUT', path, { ...data, title: 'T2' }, token)).body.title, 'T2');
  assert.equal((await call('DELETE', path, undefined, token)).status, 200);
  assert.equal((await call('DELETE', path, undefined, token)).status, 404);
});

test('script links are rejected', async () => {
  const res = await call('POST', '/projects',
    { title: 'T', description: 'D', tags: 'A', link: 'javascript:alert(1)' }, await login());
  assert.equal(res.status, 400);
});

test('contact validates input and does not echo the stored row', async () => {
  assert.equal((await call('POST', '/contact', { name: 'A', email: 'bad', message: 'hi' })).status, 400);
  const email = `${username}@example.com`;
  const ok = await call('POST', '/contact', { name: 'A', email, message: 'hi' });
  assert.deepEqual(ok, { status: 201, body: { success: true } });
  assert.equal((await prisma.message.deleteMany({ where: { email } })).count, 1);
});

test('page views are counted even when the counter row is missing', async () => {
  await prisma.analytics.deleteMany({});
  assert.deepEqual(await call('POST', '/analytics/view'), { status: 201, body: { success: true } });
  assert.equal((await prisma.analytics.findUnique({ where: { id: 1 } }))?.pageViews, 1);
});

test('bad requests get a 4xx, not a 500', async () => {
  assert.equal((await call('GET', '/blogs/abc')).status, 400);
  assert.equal((await call('GET', '/nothing')).status, 404);
  assert.equal((await call('POST', '/contact', '{broken')).status, 400);
});

test('repeated failed logins are throttled', async () => {
  let status = 0;
  for (let i = 0; i < 12; i++) status = (await call('POST', '/admin/login', { username, password: 'x' })).status;
  assert.equal(status, 429);
});
