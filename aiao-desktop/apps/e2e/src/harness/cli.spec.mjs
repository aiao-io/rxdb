import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { parseArguments, selectGroups } from './cli.mjs';

const groups = [{ name: 'shell' }, { name: 'game' }, { name: 'fixtures', default: false }];

test('默认参数：全部默认检查组、chromium、并行 3、重试 2', () => {
  const options = parseArguments([]);
  assert.deepEqual(options, {
    list: false,
    help: false,
    groups: null,
    engine: 'chromium',
    channel: undefined,
    parallel: 3,
    retries: 2,
    dist: undefined,
    virtualAudioOutput: false,
    headed: false,
    report: undefined
  });
  assert.deepEqual(
    selectGroups(groups, options.groups).map(group => group.name),
    ['shell', 'game']
  );
});

test('--group 可以逗号分隔也可以重复给出，并能选中默认不跑的夹具自检', () => {
  assert.deepEqual(parseArguments(['--group=shell,game', '--group=fixtures']).groups, ['shell', 'game', 'fixtures']);
  assert.deepEqual(
    selectGroups(groups, ['fixtures']).map(group => group.name),
    ['fixtures']
  );
});

test('未知的检查组、引擎和非法的并行数、重试数直接报错', () => {
  assert.throws(() => selectGroups(groups, ['nope']), /未知的检查组：nope/);
  assert.throws(() => parseArguments(['--engine=ie']), /未知的浏览器引擎/);
  assert.throws(() => parseArguments(['--parallel=0']), /--parallel/);
  assert.throws(() => parseArguments(['--parallel=x']), /--parallel/);
  assert.throws(() => parseArguments(['--retries=-1']), /--retries/);
  assert.throws(() => parseArguments(['--retries=9']), /--retries/);
  assert.throws(() => parseArguments(['--retries=x']), /--retries/);
  assert.throws(() => parseArguments(['--mystery']));
});

test('--retries=0 关闭整组重试', () => {
  assert.equal(parseArguments(['--retries=0']).retries, 0);
  assert.equal(parseArguments([]).retries, 2);
});

test('引擎、并行数与产物目录', () => {
  const options = parseArguments(['--engine=webkit', '--parallel=3', '--dist=/tmp/web', '--headed']);
  assert.equal(options.engine, 'webkit');
  assert.equal(options.parallel, 3);
  assert.equal(options.dist, '/tmp/web');
  assert.equal(options.headed, true);
});

test('--report 指定完整运行证据的输出路径', () => {
  assert.equal(parseArguments(['--report=/tmp/smoke-report.json']).report, '/tmp/smoke-report.json');
});

test('按引擎筛选专用检查组；显式选择不支持的组时说明原因', () => {
  const scoped = [...groups, { name: 'pwa', engines: ['chromium'] }];
  assert.deepEqual(
    selectGroups(scoped, null, 'chromium').map(group => group.name),
    ['shell', 'game', 'pwa']
  );
  for (const engine of ['firefox', 'webkit']) {
    assert.deepEqual(
      selectGroups(scoped, null, engine).map(group => group.name),
      ['shell', 'game']
    );
    assert.throws(() => selectGroups(scoped, ['pwa'], engine), /不支持.*pwa/);
  }
});

test('可明确选择本机 Chrome 复验，不能给其他浏览器套同一通道', () => {
  assert.equal(parseArguments(['--engine=chromium', '--channel=chrome']).channel, 'chrome');
  assert.throws(() => parseArguments(['--engine=webkit', '--channel=chrome']), /--channel.*chromium/);
  assert.throws(() => parseArguments(['--channel=msedge']), /--channel.*chrome/);
});

test('可明确选择 Playwright 自带的完整 Chromium，无通道仍保持默认行为', () => {
  assert.equal(parseArguments(['--channel=chromium']).channel, 'chromium');
  assert.equal(parseArguments(['--channel=chromium', '--headed']).headed, true);
  assert.equal(parseArguments([]).channel, undefined);
  for (const engine of ['webkit', 'firefox']) {
    assert.throws(() => parseArguments([`--engine=${engine}`, '--channel=chromium']), /--channel.*chromium/);
  }
});

test('只允许无头 Chromium 冒烟显式使用虚拟音频输出', () => {
  assert.equal(parseArguments(['--virtual-audio-output']).virtualAudioOutput, true);
  assert.equal(parseArguments(['--virtual-audio-output', '--channel=chromium']).virtualAudioOutput, true);
  assert.throws(() => parseArguments(['--virtual-audio-output', '--headed']), /仅支持无头 Chromium/);
  assert.throws(() => parseArguments(['--virtual-audio-output', '--engine=webkit']), /仅支持无头 Chromium/);
});

const { targets } = JSON.parse(readFileSync(new URL('../../project.json', import.meta.url), 'utf8'));

function parseSmokeCommand(command, extraArgs = []) {
  const [bin, script, ...args] = command.split(' ');
  assert.deepEqual([bin, script], ['node', 'src/smoke.mjs']);
  return parseArguments([...args, ...extraArgs]);
}

test('聚合门禁串行跑全部默认组，使用完整无头 Chromium 与虚拟音频输出', () => {
  const { engine, channel, headed, groups, parallel, virtualAudioOutput, retries } = parseSmokeCommand(
    targets.e2e.options.command
  );
  assert.deepEqual(
    { engine, channel, headed, groups, parallel, virtualAudioOutput, retries },
    {
      engine: 'chromium',
      channel: 'chromium',
      headed: false,
      groups: null,
      parallel: 1,
      virtualAudioOutput: true,
      retries: 2
    }
  );
});

test('设备诊断配置保留默认通道和实际音频，可打开浏览器窗口或选择本机 Chrome', () => {
  const { command } = targets.e2e.configurations?.diagnostic ?? {};
  assert.ok(command);
  const { channel, virtualAudioOutput, headed, parallel } = parseSmokeCommand(command);
  assert.deepEqual(
    { channel, virtualAudioOutput, headed, parallel },
    { channel: undefined, virtualAudioOutput: false, headed: false, parallel: 1 }
  );
  const visible = parseSmokeCommand(command, ['--headed', '--channel=chrome']);
  assert.equal(visible.headed, true);
  assert.equal(visible.channel, 'chrome');
  assert.equal(visible.virtualAudioOutput, false);
});
