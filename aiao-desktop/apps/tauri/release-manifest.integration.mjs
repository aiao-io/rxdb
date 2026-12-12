import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { access, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const script = fileURLToPath(new URL('./release-manifest.mjs', import.meta.url));
const updaterFixtures = new URL('./src-tauri/src/updater/fixtures/', import.meta.url);
const signature = (await readFile(new URL('fixture.sig', updaterFixtures), 'utf8')).trim();
const publicKey = (await readFile(new URL('updater.pub', updaterFixtures), 'utf8')).trim();
const installer = 'ADESK manual update signature fixture\n';
const approvedSha256 = '8f656532054be444809b855027a4c0bd6f58df5e07ec0877d9796ff41cf96018';

async function fixture(t, env = {}) {
  const root = await mkdtemp(join(tmpdir(), 'adesk-release-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const file = join(root, 'Aiao-Desktop_0.2.0_arm64.dmg');
  const source = 'https://download.example.test/desktop';
  const url = `${source}/${basename(file)}`;
  const latestUrl = `${source}/latest.json`;
  await writeFile(file, installer);
  await writeFile(`${file}.sig`, ` ${signature}\n`);
  const input = {
    version: '0.2.0',
    source,
    installersUrl: `${source}/installers.json`,
    platforms: { 'darwin-aarch64': { file: basename(file), url, approvedSha256 } }
  };
  const inputPath = join(root, 'release-input.json');
  const output = join(root, 'release', 'out');
  return {
    input,
    file,
    output,
    latestUrl,
    async generate(key = publicKey, destination = output, endpoint = latestUrl) {
      await writeFile(inputPath, JSON.stringify(input));
      return exec(process.execPath, [script, inputPath, destination], {
        env: { ...process.env, ...env, AIAO_DESKTOP_UPDATE_PUBLIC_KEY: key, AIAO_DESKTOP_UPDATE_ENDPOINT: endpoint }
      });
    }
  };
}

async function rejectRelease(release, expected, key) {
  await assert.rejects(release.generate(key), expected);
  await assert.rejects(access(release.output), { code: 'ENOENT' });
}

function differentPublicKey() {
  const [comment, encoded] = Buffer.from(publicKey, 'base64').toString('utf8').split('\n');
  const record = Buffer.from(encoded, 'base64');
  record[record.length - 1] ^= 1;
  return Buffer.from(`${comment}\n${record.toString('base64')}\n`).toString('base64');
}

test('验签成功后为同一安装器生成更新清单和公开完整性信息，不泄露本地路径', async t => {
  const release = await fixture(t);
  await release.generate();
  const { url } = release.input.platforms['darwin-aarch64'];
  const update = JSON.parse(await readFile(join(release.output, 'latest.json'), 'utf8'));
  const installers = JSON.parse(await readFile(join(release.output, 'installers.json'), 'utf8'));
  assert.deepEqual(update, { version: '0.2.0', platforms: { 'darwin-aarch64': { url, signature } } });
  assert.deepEqual(installers, {
    version: '0.2.0',
    source: release.input.source,
    endpoints: { latest: release.latestUrl, installers: release.input.installersUrl },
    platforms: {
      'darwin-aarch64': { url, sha256: '8f656532054be444809b855027a4c0bd6f58df5e07ec0877d9796ff41cf96018', bytes: 38 }
    }
  });
});

test('生成任务输出唯一可独立复算的清单组摘要，供日后校验两份已批准的原始字节', async t => {
  const release = await fixture(t);
  const { stdout } = await release.generate();
  const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
  const hashes = await Promise.all(
    ['latest.json', 'installers.json'].map(name => readFile(join(release.output, name)).then(sha256))
  );
  assert.deepEqual(JSON.parse(stdout), { manifestPairSha256: sha256(`${hashes.join('\n')}\n`) });
});

test('同一输出路径不可重复生成清单，保留上次已验证的两个文件', async t => {
  const release = await fixture(t);
  await release.generate();
  const latest = join(release.output, 'latest.json');
  const installers = join(release.output, 'installers.json');
  const before = [await readFile(latest), await readFile(installers)];
  const entry = release.input.platforms['darwin-aarch64'];
  entry.url = entry.url.replace(basename(release.file), 'replacement.dmg');
  await assert.rejects(release.generate(), /already exists/u);
  assert.deepEqual([await readFile(latest), await readFile(installers)], before);
});

test('拒绝现存输出目录，不补写残缺清单，也不接管空目录', async t => {
  const release = await fixture(t);
  await mkdir(join(release.output, 'installers.json'), { recursive: true });
  await assert.rejects(release.generate(), /already exists/u);
  assert.deepEqual(await readdir(release.output), ['installers.json']);
  await rm(join(release.output, 'installers.json'), { recursive: true });
  await assert.rejects(release.generate(), /already exists/u);
  assert.deepEqual(await readdir(release.output), []);
});

test('并发生成同一输出只有一个成功，不能留下来自两次输入的清单', async t => {
  const scratch = await mkdtemp(join(tmpdir(), 'adesk-release-isolation-test-'));
  t.after(() => rm(scratch, { recursive: true, force: true }));
  const temp = join(scratch, 'process-temp');
  await mkdir(temp);
  const env = {
    TMPDIR: temp,
    TMP: temp,
    TEMP: temp,
    CARGO_TARGET_DIR: join(scratch, 'shared-target'),
    CARGO_BUILD_TARGET_DIR: join(scratch, 'configured-target'),
    CARGO_BUILD_BUILD_DIR: join(scratch, 'shared-build')
  };
  const release = await fixture(t, env);
  const other = await fixture(t, env);
  const url = `${other.input.source}/alternative.dmg`;
  other.input.platforms['darwin-aarch64'].url = url;
  const results = await Promise.allSettled([release.generate(), other.generate(publicKey, release.output)]);
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 1);
  assert.match(results.find(result => result.status === 'rejected').reason.message, /already exists/u);
  const [latest, installers] = await Promise.all(
    ['latest.json', 'installers.json'].map(name => readFile(join(release.output, name), 'utf8').then(JSON.parse))
  );
  const winner = results[0].status === 'fulfilled' ? release.input.platforms['darwin-aarch64'].url : url;
  assert.equal(latest.platforms['darwin-aarch64'].url, winner);
  assert.equal(installers.platforms['darwin-aarch64'].url, winner);
  assert.deepEqual(await readdir(dirname(release.output)), [basename(release.output)]);
  assert.deepEqual(await readdir(scratch), ['process-temp']);
  assert.deepEqual(await readdir(temp), []);

  await writeFile(release.file, 'An installer that no longer matches the signature');
  const rejected = join(scratch, 'rejected');
  await assert.rejects(release.generate(publicKey, rejected), /signature check failed/u);
  assert.deepEqual(await readdir(scratch), ['process-temp']);
  assert.deepEqual(await readdir(temp), []);
});

test('有效的 Tauri 更新签名不能替代系统分发检查锁定的摘要', async t => {
  const release = await fixture(t);
  release.input.platforms['darwin-aarch64'].approvedSha256 = '0'.repeat(64);
  await rejectRelease(release, /darwin-aarch64.*approved SHA-256/u);
});

test('未记录有效的批准摘要时不生成清单', async t => {
  const release = await fixture(t);
  const entry = release.input.platforms['darwin-aarch64'];
  for (const invalid of [undefined, null, approvedSha256.toUpperCase(), 'not-a-digest']) {
    entry.approvedSha256 = invalid;
    await rejectRelease(release, /darwin-aarch64.*approved SHA-256/u);
  }
});

test('第二个平台有有效更新签名、但与批准摘要不符，不留下部分清单', async t => {
  const release = await fixture(t);
  const windows = 'Aiao-Desktop_0.2.0_x64.exe';
  const file = join(dirname(release.file), windows);
  release.input.platforms['windows-x86_64'] = {
    file: windows,
    url: `${release.input.source}/${windows}`,
    approvedSha256: '0'.repeat(64)
  };
  await writeFile(file, installer);
  await writeFile(`${file}.sig`, signature);
  await rejectRelease(release, /windows-x86_64.*approved SHA-256/u);
});

test('任一平台安装包被改动时不写出任何清单', async t => {
  const release = await fixture(t);
  const windows = 'Aiao-Desktop_0.2.0_x64.exe';
  const file = join(dirname(release.file), windows);
  release.input.platforms['windows-x86_64'] = {
    file: windows,
    url: `${release.input.source}/${windows}`,
    approvedSha256
  };
  await writeFile(file, installer.replace('ADESK', 'aDESK'));
  await writeFile(`${file}.sig`, signature);
  await rejectRelease(release, /windows-x86_64.*signature/iu);
});

test('受签名保护的注释被改动时拒绝生成清单，即使版本字段未变', async t => {
  const release = await fixture(t);
  const altered = Buffer.from(signature, 'base64').toString('utf8').replace('file:fixture.dmg', 'file:tampered.dmg');
  await writeFile(`${release.file}.sig`, Buffer.from(altered).toString('base64'));
  await rejectRelease(release, /darwin-aarch64.*signature/iu);
});

test('拒绝安装包签名绑定的版本与发布版本不同', async t => {
  const release = await fixture(t);
  release.input.version = '0.3.0';
  await rejectRelease(release, /signature.*0\.3\.0/iu);
});

test('未配置更新公钥时拒绝生成清单', async t => {
  await rejectRelease(await fixture(t), /AIAO_DESKTOP_UPDATE_PUBLIC_KEY/u, '');
});

test('公钥编号相同但公钥字节不匹配时拒绝生成清单', async t => {
  await rejectRelease(await fixture(t), /darwin-aarch64.*signature/iu, differentPublicKey());
});

test('拒绝缺签名、平台格式不匹配和非 HTTPS 安装器', async t => {
  const release = await fixture(t);
  const asset = release.input.platforms['darwin-aarch64'];
  release.input.platforms = { 'windows-x86_64': asset };
  await rejectRelease(release, /\.exe/u);
  release.input.platforms = { 'darwin-aarch64': { ...asset, url: asset.url.replace('https:', 'http:') } };
  await rejectRelease(release, /HTTPS/u);
  release.input.platforms = { 'darwin-aarch64': asset };
  await rm(`${release.file}.sig`);
  await rejectRelease(release, /\.sig/u);
});

test('拒绝带空片段的发布页与安装器 URL，不写出清单', async t => {
  const release = await fixture(t);
  const { source } = release.input;
  const asset = release.input.platforms['darwin-aarch64'];
  await t.test('发布页', async () => {
    release.input.source = `${source}#`;
    await rejectRelease(release, /fragment/u);
  });
  release.input.source = source;
  await t.test('安装器', async () => {
    asset.url += '#';
    await rejectRelease(release, /fragment/u);
  });
});

test('官方清单地址缺失、不安全或指向同一资源时，在验签产物之前失败', async t => {
  const release = await fixture(t);
  const installersUrl = release.input.installersUrl;
  await rm(`${release.file}.sig`);
  for (const endpoint of ['', 'http://download.example.test/latest.json', `${release.latestUrl}#`]) {
    await assert.rejects(release.generate(publicKey, release.output, endpoint), /update endpoint|HTTPS/iu);
    await assert.rejects(access(release.output), { code: 'ENOENT' });
  }
  for (const url of [undefined, installersUrl.replace('https:', 'http:'), `${installersUrl}#`, release.latestUrl]) {
    release.input.installersUrl = url;
    await rejectRelease(release, /installers.*(URL|required|endpoint)|HTTPS|distinct/iu);
  }
});
