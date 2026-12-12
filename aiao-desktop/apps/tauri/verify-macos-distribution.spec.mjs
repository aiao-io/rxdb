import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { verifyMacDistribution } from './verify-macos-distribution.mjs';

const original = Buffer.from('final installer bytes');
const sha256 = createHash('sha256').update(original).digest('hex');

async function fixture(t) {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'aiao-distribution-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const image = path.join(directory, 'Aiao Desktop.dmg');
  await writeFile(image, original);
  const input = { image, sha256, teamId: 'TESTTEAM12', version: '0.2.0', architecture: 'arm64' };
  const calls = [];
  const run = async (program, args) => {
    calls.push([program, args]);
    if (args[0] === 'attach') {
      const mount = args[args.indexOf('-mountpoint') + 1];
      await mkdir(path.join(mount, 'Aiao Desktop.app', 'Contents'), { recursive: true });
    }
    if (args[0] === 'detach') {
      await rm(path.join(args[1], 'Aiao Desktop.app'), { recursive: true });
    }
    if (args[1] === 'Print :CFBundleIdentifier') return 'io.aiao.desktop';
    if (args[1] === 'Print :CFBundleShortVersionString') return '0.2.0';
    if (args[1] === 'Print :CFBundleExecutable') return 'aiao-desktop';
    if (program === '/usr/bin/stat') {
      const name = path.basename(args.at(-1));
      if (name === 'Info.plist') return '100644';
      return name === 'aiao-desktop' ? '100755' : '40755';
    }
    if (args[0] === '-archs') return 'arm64';
    return '';
  };
  return { input, run, calls };
}

const call = (calls, verb) => calls.find(([, args]) => args[0] === verb)?.[1];

for (const check of ['sha256', 'teamId', 'version', 'architecture']) {
  test(`拒绝无效或不匹配的 ${check}，不调用系统工具`, async t => {
    const { input, run, calls } = await fixture(t);
    const bad = check === 'sha256' ? '0'.repeat(64) : 'invalid';
    await assert.rejects(verifyMacDistribution({ ...input, [check]: bad }, run), /digest|team|version|architecture/iu);
    assert.deepEqual(calls, []);
  });
}

test('对最终 DMG 验签和公证、只读装载、核对其中应用并清理挂载', async t => {
  const { input, run, calls } = await fixture(t);
  const receipt = await verifyMacDistribution(input, run);
  assert.deepEqual(receipt, {
    sha256: input.sha256,
    bytes: original.length,
    teamId: input.teamId,
    version: input.version,
    architecture: ['arm64'],
    applicationIdentifier: 'io.aiao.desktop'
  });
  const attach = call(calls, 'attach');
  assert.ok(attach.includes('-readonly'));
  assert.ok(attach.includes('-nobrowse'));
  assert.ok(attach.includes('-noautoopen'));
  const snapshot = attach.at(-1);
  assert.notEqual(snapshot, input.image);
  assert.equal(path.basename(snapshot), path.basename(input.image));
  await assert.rejects(stat(snapshot), { code: 'ENOENT' });
  const mount = attach[attach.indexOf('-mountpoint') + 1];
  await assert.rejects(stat(mount), { code: 'ENOENT' });
  assert.deepEqual(call(calls, 'detach'), ['detach', mount]);
  assert.deepEqual(call(calls, 'stapler'), ['stapler', 'validate', snapshot]);
  assert.deepEqual(call(calls, '--assess'), [
    '--assess',
    '--type',
    'open',
    '--context',
    'context:primary-signature',
    snapshot
  ]);
  const app = path.join(mount, 'Aiao Desktop.app');
  assert.deepEqual(
    calls.filter(([program]) => program === '/usr/bin/stat').map(([, args]) => args),
    ['', 'Contents', 'Contents/MacOS', 'Contents/Info.plist', 'Contents/MacOS/aiao-desktop'].map(part => [
      '-f',
      '%p',
      path.join(app, part)
    ])
  );
  assert.ok(call(calls, 'notary-submission')?.at(-1).endsWith('/Aiao Desktop.app'));
  assert.equal(call(calls, 'distribution'), undefined, 'Apple 要求公证票据附在外层 DMG，不要求包内 app 单独 stapling');
  const checks = calls.filter(([program, args]) => program.endsWith('/codesign') && args.includes('-R'));
  assert.equal(checks.length, 2);
  assert.ok(checks.every(([, args]) => args.join(' ').includes('TESTTEAM12')));
  assert.equal(checks[0][1].at(-1), snapshot);
  assert.match(checks[1][1].join(' '), /identifier "io\.aiao\.desktop"/u);
});

test('包内主程序缺少组或其他用户执行位时拒绝并卸载', async t => {
  const { input, run, calls } = await fixture(t);
  for (const mode of ['100700', '100644', '100744', '100754']) {
    calls.length = 0;
    await assert.rejects(
      verifyMacDistribution(input, (program, args) =>
        program === '/usr/bin/stat' && path.basename(args.at(-1)) === 'aiao-desktop' ? mode : run(program, args)
      ),
      /main executable.*(?:execute|read) permission/iu
    );
    assert.ok(call(calls, 'detach'));
    assert.equal(call(calls, '-archs'), undefined);
  }
});

test('不把符号链接或目录算作包内主程序', async t => {
  const { input, run, calls } = await fixture(t);
  for (const mode of ['120755', '40755', '']) {
    calls.length = 0;
    await assert.rejects(
      verifyMacDistribution(input, (program, args) =>
        program === '/usr/bin/stat' && path.basename(args.at(-1)) === 'aiao-desktop' ? mode : run(program, args)
      ),
      /main executable.*regular file/iu
    );
    assert.ok(call(calls, 'detach'));
    assert.equal(call(calls, '-archs'), undefined);
  }
});

test('拒绝普通用户无法读取或遍历的安装包启动路径', async t => {
  const { input, run, calls } = await fixture(t);
  for (const [suffix, mode] of [
    ['Aiao Desktop.app', '40700'],
    ['Contents', '40750'],
    ['MacOS', '40711'],
    ['Info.plist', '100600'],
    ['aiao-desktop', '100711']
  ]) {
    calls.length = 0;
    await assert.rejects(
      verifyMacDistribution(input, (program, args) => {
        if (program === '/usr/bin/stat' && path.basename(args.at(-1)) === suffix) return mode;
        return run(program, args);
      }),
      /must grant (?:read and search|read) permission to all users/u
    );
    assert.ok(call(calls, 'detach'));
    assert.equal(call(calls, 'notary-submission'), undefined);
    assert.equal(call(calls, '-archs'), undefined);
  }
});

test('拒绝通过符号链接间接读取包内启动目录或 Info.plist', async t => {
  const { input, run, calls } = await fixture(t);
  for (const part of ['Aiao Desktop.app', 'Contents', 'MacOS', 'Info.plist']) {
    calls.length = 0;
    await assert.rejects(
      verifyMacDistribution(input, (program, args) =>
        program === '/usr/bin/stat' && path.basename(args.at(-1)) === part ? '120755' : run(program, args)
      ),
      /must be a (?:real directory|regular file)/u
    );
    assert.ok(call(calls, 'detach'));
    assert.equal(call(calls, 'notary-submission'), undefined);
  }
});

test('DMG 公证或分发签名不合格时不挂载', async t => {
  const { input, run, calls } = await fixture(t);
  for (const verb of ['--verify', 'stapler', '--assess']) {
    calls.length = 0;
    await assert.rejects(
      verifyMacDistribution(input, (program, args) => {
        if (args[0] === verb) throw new Error('policy failure');
        return run(program, args);
      }),
      /policy failure/u
    );
    assert.equal(call(calls, 'attach'), undefined);
  }
});

test('包内应用签名、标识、版本或架构发生偏差仍会卸载，不给通过回执', async t => {
  const { input, run, calls } = await fixture(t);
  for (const scenario of ['signer', 'identifier', 'version', 'architecture']) {
    calls.length = 0;
    await assert.rejects(
      verifyMacDistribution(input, (program, args) => {
        if (scenario === 'signer' && args.includes('-R') && args.at(-1).endsWith('.app')) {
          throw new Error('application signer differs');
        }
        if (scenario === 'identifier' && args[1] === 'Print :CFBundleIdentifier')
          return 'io.aiao.desktop.workspace-test';
        if (scenario === 'version' && args[1] === 'Print :CFBundleShortVersionString') return '0.1.9';
        if (scenario === 'architecture' && args[0] === '-archs') return 'x86_64';
        return run(program, args);
      }),
      /signer|identifier|version|architecture/iu
    );
    assert.ok(call(calls, 'detach'));
  }
});

test('验收期间安装器字节变化，不给通过回执', async t => {
  const { input, run } = await fixture(t);
  await assert.rejects(
    verifyMacDistribution(input, async (program, args) => {
      if (args[0] === 'attach') {
        await writeFile(input.image, Buffer.alloc(original.length, 32));
        assert.deepEqual(await readFile(args.at(-1)), original);
      }
      return run(program, args);
    }),
    /digest/iu
  );
});
