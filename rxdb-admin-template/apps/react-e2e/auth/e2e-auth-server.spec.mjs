import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { handler } from './e2e-auth-server.mjs';

describe('e2e 模拟认证服务', () => {
  let directory;
  let server;
  let origin;

  before(async () => {
    directory = await mkdtemp(path.join(tmpdir(), 'e2e-auth-server-'));
    await writeFile(path.join(directory, 'index.html'), '<!doctype html>');
    server = createServer(handler(directory));
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    origin = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    await new Promise(resolve => server.close(resolve));
    await rm(directory, { recursive: true, force: true });
  });

  it('请求体不是 JSON 时返回 400，服务继续响应后续请求', async () => {
    const malformed = await fetch(`${origin}/auth/v1/verify`, { method: 'POST', body: '{not json' });
    assert.equal(malformed.status, 400);
    const config = await fetch(`${origin}/collaboration-api/config`);
    assert.equal(config.status, 200);
  });

  it('托管产物时路径的百分号编码非法返回 400，服务继续托管产物', async () => {
    const malformed = await fetch(`${origin}/%E0%A4%A`);
    assert.equal(malformed.status, 400);
    const page = await fetch(`${origin}/entities`);
    assert.equal(page.status, 200);
    assert.equal(await page.text(), '<!doctype html>');
  });
});
