import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  normalizeEmail,
  isSameOrigin,
  handleWaitlist,
  onRequest,
} from '../../functions/api/waitlist.js';

function fakeKV() {
  const data = new Map();
  return {
    data,
    async get(k) {
      return data.has(k) ? data.get(k).value : null;
    },
    async put(k, value, opts) {
      data.set(k, { value, opts });
    },
  };
}

const ORIGIN = 'https://bobamama.example';
function post(body, headers = {}) {
  return new Request(ORIGIN + '/api/waitlist', {
    method: 'POST',
    headers: {
      Origin: ORIGIN,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'CF-Connecting-IP': '203.0.113.7',
      ...headers,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}
const emails = (kv) => [...kv.data.keys()].filter((k) => k.startsWith('email:'));

describe('waitlist normalizeEmail', () => {
  it('lowercases and trims valid emails', () => {
    assert.equal(normalizeEmail('  Foo@Example.COM '), 'foo@example.com');
  });
  it('rejects bad shapes, non-strings and overlong values', () => {
    for (const v of ['', 'a', 'a@b', 'a b@c.com', '@c.com', null, 42, {}, 'x'.repeat(250) + '@a.com', 'x'.repeat(65) + '@a.com']) {
      assert.equal(normalizeEmail(v), null, String(v));
    }
  });
});

describe('waitlist handler', () => {
  it('stores a new email and returns JSON 201', async () => {
    const kv = fakeKV();
    const res = await handleWaitlist(post({ email: 'Ann@Example.com' }), { WAITLIST: kv });
    assert.equal(res.status, 201);
    assert.deepEqual(await res.json(), { ok: true, status: 'joined' });
    assert.deepEqual(emails(kv), ['email:ann@example.com']);
    assert.ok(!Number.isNaN(Date.parse(kv.data.get('email:ann@example.com').value)));
  });

  it('dedupes by lowercase email', async () => {
    const kv = fakeKV();
    await handleWaitlist(post({ email: 'ann@example.com' }), { WAITLIST: kv });
    const res = await handleWaitlist(post({ email: 'ANN@example.com' }), { WAITLIST: kv });
    assert.equal(res.status, 200);
    assert.equal((await res.json()).status, 'duplicate');
    assert.equal(emails(kv).length, 1);
  });

  it('rejects invalid email with 400', async () => {
    const kv = fakeKV();
    const res = await handleWaitlist(post({ email: 'nope' }), { WAITLIST: kv });
    assert.equal(res.status, 400);
    assert.equal(emails(kv).length, 0);
  });

  it('rejects cross-origin and origin-less posts with 403', async () => {
    const kv = fakeKV();
    const bad = await handleWaitlist(post({ email: 'a@b.co' }, { Origin: 'https://evil.example' }), { WAITLIST: kv });
    assert.equal(bad.status, 403);
    const none = new Request(ORIGIN + '/api/waitlist', { method: 'POST', body: '{}' });
    assert.equal(isSameOrigin(none), false);
    assert.equal(emails(kv).length, 0);
  });

  it('honeypot: fake success, nothing stored', async () => {
    const kv = fakeKV();
    const res = await handleWaitlist(post({ email: 'bot@example.com', website: 'http://spam' }), { WAITLIST: kv });
    assert.equal(res.status, 200);
    assert.equal(kv.data.size, 0);
  });

  it('rate limits after 5 tries per visitor', async () => {
    const kv = fakeKV();
    for (let i = 0; i < 5; i++) {
      const r = await handleWaitlist(post({ email: `u${i}@example.com` }), { WAITLIST: kv });
      assert.equal(r.status, 201);
    }
    const res = await handleWaitlist(post({ email: 'u9@example.com' }), { WAITLIST: kv });
    assert.equal(res.status, 429);
    assert.equal(emails(kv).length, 5);
    const rl = [...kv.data.entries()].find(([k]) => k.startsWith('rl:'));
    assert.ok(rl[1].opts.expirationTtl > 0);
    assert.ok(!rl[0].includes('203.0.113.7'));
  });

  it('accepts form posts and redirects (no-JS path)', async () => {
    const kv = fakeKV();
    const req = new Request(ORIGIN + '/api/waitlist', {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'email=f%40example.com&website=',
    });
    const res = await handleWaitlist(req, { WAITLIST: kv });
    assert.equal(res.status, 303);
    assert.match(res.headers.get('Location'), /\?waitlist=joined#waitlist$/);
    assert.deepEqual(emails(kv), ['email:f@example.com']);
  });

  it('handles bad JSON, oversized bodies and a missing binding', async () => {
    const kv = fakeKV();
    assert.equal((await handleWaitlist(post('{oops'), { WAITLIST: kv })).status, 400);
    assert.equal((await handleWaitlist(post({ email: 'a@b.co', pad: 'x'.repeat(3000) }), { WAITLIST: kv })).status, 413);
    assert.equal((await handleWaitlist(post({ email: 'a@b.co' }), {})).status, 500);
  });

  it('non-POST methods get 405', () => {
    assert.equal(onRequest().status, 405);
  });
});
