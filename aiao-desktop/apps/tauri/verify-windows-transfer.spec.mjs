import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { verifyWindowsTransfer } from './verify-windows-transfer.mjs';

const rootName = 'windows-test-kit';
const oldInstaller = 'Aiao Desktop Workspace Test_0.1.1_x64-setup.exe';
const artifacts = {
  [`cross-schema/${oldInstaller}`]: 'schema1',
  [`same-schema/${oldInstaller}`]: 'schema2',
  'current/Aiao Desktop Workspace Test_0.1.2_x64-setup.exe': 'current',
  'SHA256SUMS.txt': 'notes',
  'docs/trusted.json': 'bundled copy'
};
const fingerprint = bytes => ({
  bytes: Buffer.byteLength(bytes),
  sha256: createHash('sha256').update(bytes).digest('hex')
});

function fixture(t) {
  const temporary = mkdtempSync(join(tmpdir(), 'adesk-win-transfer-'));
  t.after(() => rmSync(temporary, { recursive: true, force: true }));
  const extracted = join(temporary, rootName);
  const zip = join(temporary, 'kit.zip');
  const pin = join(temporary, 'outside-pin.json');
  const archive = { ...fingerprint('locked archive'), root: rootName };
  const members = Object.entries(artifacts).map(([path, text]) => ({ path, ...fingerprint(text) }));
  const writePin = (changes = {}) => writeFileSync(pin, JSON.stringify({ archive, members, ...changes }));
  mkdirSync(extracted);
  for (const name of ['docs', 'same-schema', 'cross-schema', 'current']) mkdirSync(join(extracted, name));
  for (const [name, text] of Object.entries(artifacts)) writeFileSync(join(extracted, name), text);
  writeFileSync(zip, 'locked archive');
  writePin();
  return { temporary, extracted, zip, pin, archive, members, writePin };
}

test('用外部锁定值核对压缩包和解压目录，不运行安装程序或宣称 Windows 已验收', async t => {
  const { zip, pin, extracted, archive, members } = fixture(t);
  const report = await verifyWindowsTransfer({ zip, pin, extracted });
  assert.deepEqual(report.archive, { bytes: archive.bytes, sha256: archive.sha256, root: rootName });
  assert.equal(report.membersChecked, members.length);
  assert.equal(report.windowsRuntime, 'not-verified');
  assert.equal(report.officialDistribution, 'not-verified');
  assert.equal((await verifyWindowsTransfer({ pin, zip })).membersChecked, null);
});

test('拒绝已修改或截断的 ZIP，也拒绝用解压后的包内文件作独立依据', async t => {
  const { pin, zip, extracted } = fixture(t);
  writeFileSync(zip, 'LOCKED archive');
  await assert.rejects(verifyWindowsTransfer({ pin, zip, extracted }), /ZIP SHA-256/u);
  writeFileSync(zip, 'short');
  await assert.rejects(verifyWindowsTransfer({ pin, zip }), /ZIP byte count/u);
  writeFileSync(zip, 'locked archive');
  const internal = join(extracted, 'docs', 'trusted.json');
  writeFileSync(internal, '{"archive":{},"members":[]}');
  await assert.rejects(verifyWindowsTransfer({ pin: internal, zip, extracted }), /outside the extracted kit/u);
});

test('交换同版本旧包、少一个文件或多一个文件都失败', async t => {
  const { extracted, pin, zip } = fixture(t);
  const verify = () => verifyWindowsTransfer({ pin, zip, extracted });
  const same = join(extracted, 'same-schema', oldInstaller);
  writeFileSync(same, artifacts[`cross-schema/${oldInstaller}`]);
  await assert.rejects(verify(), /same-schema.*SHA-256/u);
  rmSync(same);
  await assert.rejects(verify(), /Missing.*same-schema/u);
  writeFileSync(same, artifacts[`same-schema/${oldInstaller}`]);
  writeFileSync(join(extracted, 'unexpected.exe'), 'extra');
  await assert.rejects(verify(), /Unexpected.*unexpected\.exe/u);
});

test('不接受错误根目录、额外目录或链接目录', async t => {
  const { temporary, extracted, pin, zip } = fixture(t);
  const other = join(temporary, 'wrong-root');
  renameSync(extracted, other);
  await assert.rejects(verifyWindowsTransfer({ pin, zip, extracted: other }), /root name/u);
  renameSync(other, extracted);
  const extra = join(extracted, 'extra');
  mkdirSync(extra);
  const verify = () => verifyWindowsTransfer({ pin, zip, extracted });
  await assert.rejects(verify(), /Unexpected.*extra/u);
  rmSync(extra, { recursive: true });
  const docs = join(extracted, 'docs');
  renameSync(docs, other);
  symlinkSync(other, docs, 'junction');
  await assert.rejects(verify(), /regular directory.*docs/u);
});

test('拒绝无效的独立清单、跨目录路径和大小写折叠重复项', async t => {
  const { pin, zip, archive, members, writePin } = fixture(t);
  const verify = () => verifyWindowsTransfer({ pin, zip });
  writePin({ archive: { ...archive, root: '..' } });
  await assert.rejects(verify(), /Invalid.*archive/u);
  writePin({ members: [] });
  await assert.rejects(verify(), /Invalid.*members/u);
  writePin({ members: [...members, { ...members[0], path: '../foreign.exe' }] });
  await assert.rejects(verify(), /Invalid.*member/u);
  writePin({ members: [...members, { ...members[0], path: members[0].path.toUpperCase() }] });
  await assert.rejects(verify(), /Duplicate.*member/u);
});
