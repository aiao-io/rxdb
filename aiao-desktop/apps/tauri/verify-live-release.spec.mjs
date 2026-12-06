import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { verifyLiveRelease } from './verify-live-release.mjs';

const base = 'https://downloads.example.test/desktop';
const latestUrl = `${base}/latest.json`;
const installersUrl = `${base}/installers.json`;
const platforms = { 'darwin-aarch64': 'Aiao-Desktop.dmg', 'windows-x86_64': 'Aiao-Desktop.exe' };
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const json = body => Buffer.from(`${JSON.stringify(body)}\n`);
const pin = ({ latest, installers }) => sha256(`${sha256(latest)}\n${sha256(installers)}\n`);

function publication() {
  const files = new Map();
  const requests = [];
  const latest = { version: '0.2.0', platforms: {} };
  const installers = {
    version: latest.version,
    source: base,
    endpoints: { latest: latestUrl, installers: installersUrl },
    platforms: {}
  };
  for (const [platform, filename] of Object.entries(platforms)) {
    const url = `${base}/${latest.version}/${filename}`;
    const body = Buffer.from(`${platform} fixture`);
    latest.platforms[platform] = { url, signature: `signed-${platform}` };
    installers.platforms[platform] = { url, bytes: body.length, sha256: sha256(body) };
    files.set(url, body);
  }
  files.set(latestUrl, json(latest));
  files.set(installersUrl, json(installers));
  const input = {
    latestUrl,
    installersUrl,
    latest: json(latest),
    installers: json(installers),
    fetchImpl: async (url, options) => {
      requests.push([url, options]);
      assert.ok(files.has(url), `Unexpected request: ${url}`);
      const body = files.get(url);
      return body instanceof Response ? body : new Response(body);
    }
  };
  input.expectedManifestPairSha256 = pin(input);
  return { input, files, requests, latest, installers };
}

test('对账两份线上清单和所有安装包，只读下载并锁定摘要与字节数', async () => {
  const { input, requests, installers } = publication();
  const receipt = await verifyLiveRelease(input);
  assert.equal(receipt.version, '0.2.0');
  assert.equal(receipt.manifestPairSha256, input.expectedManifestPairSha256);
  assert.deepEqual(receipt.manifests, {
    latest: { url: latestUrl, bytes: input.latest.length, sha256: sha256(input.latest) },
    installers: { url: installersUrl, bytes: input.installers.length, sha256: sha256(input.installers) }
  });
  assert.deepEqual(
    receipt.installers,
    Object.fromEntries(Object.entries(installers.platforms).map(([key, { bytes, sha256 }]) => [key, { bytes, sha256 }]))
  );
  assert.deepEqual(
    requests.map(([url]) => url),
    [latestUrl, installersUrl, ...Object.values(installers.platforms).map(i => i.url)]
  );
  assert.ok(
    requests.every(
      ([, options]) => options.method === 'GET' && options.redirect === 'manual' && options.cache === 'no-store'
    )
  );
});

test('任一清单是否被 CDN 改写，即使仍是等价 JSON，也必须在下载安装包前报错', async () => {
  for (const url of [latestUrl, installersUrl]) {
    const { input, files, requests } = publication();
    files.set(url, Buffer.concat([files.get(url), Buffer.from(' ')]));
    await assert.rejects(verifyLiveRelease(input), /manifest.*(exceeds|differs)/iu);
    assert.ok(requests.every(([url]) => [latestUrl, installersUrl].includes(url)));
  }
});

test('拒绝相同长度但内容变更、截断包、超长包及重定向，不跟随 Location', async () => {
  for (const change of [
    body => Buffer.alloc(body.length, 37),
    body => body.subarray(1),
    body => Buffer.concat([body, body]),
    () => new Response(null, { status: 302, headers: { location: 'https://other.example.test/installer.exe' } })
  ]) {
    const { input, files, installers } = publication();
    const url = installers.platforms['windows-x86_64'].url;
    files.set(url, change(files.get(url)));
    await assert.rejects(verifyLiveRelease(input), /windows-x86_64.*(exceeds|differs|302)/iu);
  }
});

test('拒绝本地两份清单版本、平台或地址不一致及不安全的请求参数，不尝试联网', async () => {
  for (const alter of [
    ({ input, latest }) => (input.latest = json({ ...latest, version: '0.2.1' })),
    ({ input, latest }) => (input.latest = json({ ...latest, platforms: {} })),
    ({ input, latest }) => {
      latest.platforms['darwin-aarch64'].url = `${base}/different.dmg`;
      input.latest = json(latest);
    },
    ({ input, installers }) => {
      installers.platforms['darwin-aarch64'].bytes = Number.MAX_SAFE_INTEGER + 1;
      input.installers = json(installers);
    },
    ({ input }) => (input.latestUrl = `${latestUrl}#stale`),
    ({ input }) => (input.installersUrl = installersUrl.replace('https:', 'http:'))
  ]) {
    const fixture = publication();
    alter(fixture);
    fixture.input.expectedManifestPairSha256 = pin(fixture.input);
    await assert.rejects(verifyLiveRelease(fixture.input), /local|HTTPS/iu);
    assert.deepEqual(fixture.requests, []);
  }
});

test('即使本地替代清单和线上完全相同，也不能使用与生成时不同的基准', async () => {
  for (const label of ['latest', 'installers']) {
    const { input, files, requests } = publication();
    const url = input[`${label}Url`];
    const replacement = Buffer.concat([input[label], Buffer.from(' ')]);
    input[label] = replacement;
    files.set(url, replacement);
    await assert.rejects(verifyLiveRelease(input), /manifest pair SHA-256.*(does not match|invalid)/iu);
    assert.deepEqual(requests, []);
  }
});

test('未提供准确的生成阶段摘要时，在任何网络请求前失败', async () => {
  for (const value of [undefined, '', '0'.repeat(64), 'F'.repeat(64)]) {
    const { input, requests } = publication();
    input.expectedManifestPairSha256 = value;
    await assert.rejects(verifyLiveRelease(input), /manifest pair SHA-256.*(does not match|invalid)/iu);
    assert.deepEqual(requests, []);
  }
});

test('即使替代地址提供完全相同的文件，也不发请求：更新地址及公开清单地址都必须等于批准值', async () => {
  for (const [field, replacement] of [
    ['latestUrl', 'https://mirror.example.test/desktop/latest.json'],
    ['installersUrl', `${base}/archive/installers.json`],
    ['latestUrl', `${latestUrl}?channel=rehearsal`]
  ]) {
    const { input, files, requests } = publication();
    files.set(replacement, files.get(input[field]));
    input[field] = replacement;
    await assert.rejects(verifyLiveRelease(input), /does not match the approved publication endpoint/iu);
    assert.deepEqual(requests, []);
  }
});

test('没有绑定地址的历史清单或配置同一地址的清单，不能用于正式更新源验收', async () => {
  for (const endpoints of [undefined, { latest: latestUrl }, { latest: latestUrl, installers: latestUrl }]) {
    const { input, installers, requests } = publication();
    input.installers = json({ ...installers, endpoints });
    input.expectedManifestPairSha256 = pin(input);
    await assert.rejects(verifyLiveRelease(input), /endpoint/iu);
    assert.deepEqual(requests, []);
  }
});
