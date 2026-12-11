const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');

let server;
let origin;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test('health endpoint reports API readiness', async () => {
  const response = await fetch(`${origin}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok', service: 'ServiceConnect API' });
});

test('protected booking endpoint rejects an unsigned request', async () => {
  const response = await fetch(`${origin}/api/bookings/mine`);
  assert.equal(response.status, 401);
  assert.equal((await response.json()).message, 'Please sign in to continue.');
});

test('registration validates required fields without a database write', async () => {
  const response = await fetch(`${origin}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });
  assert.equal(response.status, 400);
  assert.equal((await response.json()).message, 'Name, email, and password are required.');
});

test('unknown API paths return a JSON 404', async () => {
  const response = await fetch(`${origin}/api/not-a-route`);
  assert.equal(response.status, 404);
  assert.match((await response.json()).message, /Route not found/);
});
