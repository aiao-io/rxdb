import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHostTickets, HOST_TICKET_TTL_MS } from './host-tickets.mjs';

test('票据一次一换、用后即焚，租约终止后不可消费', () => {
  const now = { value: 1_000 };
  const tickets = createHostTickets(() => now.value);
  const lease = new AbortController();
  const first = tickets.mint(lease.signal, 'https://vscode.aiao.io');
  assert.ok(first);
  assert.equal(first.token.length, 43);
  assert.equal(first.expiresAt, now.value + HOST_TICKET_TTL_MS);
  const consumed = tickets.consume(first.token);
  assert.equal(consumed.origin, 'https://vscode.aiao.io');
  assert.equal(consumed.lease.aborted, false);
  assert.equal(tickets.consume(first.token), null);
  lease.abort();
  assert.equal(consumed.lease.aborted, true);
  const second = tickets.mint(lease.signal, 'https://vscode.aiao.io');
  assert.equal(second, null);
});

test('过期票据不可消费，来源必须是精确的 HTTP(S) origin', () => {
  const now = { value: 1_000 };
  const tickets = createHostTickets(() => now.value);
  const lease = new AbortController();
  const stale = tickets.mint(lease.signal, 'http://127.0.0.1:4411');
  now.value += HOST_TICKET_TTL_MS + 1;
  assert.equal(tickets.consume(stale.token), null);
  assert.equal(tickets.mint(lease.signal, 'https://vscode.aiao.io/path'), null);
  assert.equal(tickets.mint(lease.signal, 'ws://vscode.aiao.io'), null);
  assert.equal(tickets.mint(lease.signal, 'https://user@vscode.aiao.io'), null);
  assert.equal(tickets.mint(lease.signal, 'not a url'), null);
});

test('清空后未消费的票据全部失效', () => {
  const tickets = createHostTickets();
  const lease = new AbortController();
  const issued = tickets.mint(lease.signal, 'https://vscode.aiao.io');
  tickets.clear();
  assert.equal(tickets.consume(issued.token), null);
});
