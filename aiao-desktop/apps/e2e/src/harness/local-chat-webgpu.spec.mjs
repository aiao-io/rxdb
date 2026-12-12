import assert from 'node:assert/strict';
import { test } from 'node:test';
import { permittedModelRequest, realModelStages, recordModelStages } from './local-chat-webgpu.mjs';

test('四个模型分别下载；思考和离线缓存检查只依赖各自的实测生成', () => {
  const stages = realModelStages();
  assert.deepEqual(
    stages.slice(0, 2).map(stage => stage.kind),
    ['idle', 'cache-miss']
  );
  const downloads = stages.filter(stage => stage.kind === 'download');
  assert.equal(downloads.length, 4);
  assert.equal(new Set(downloads.map(stage => stage.model.id)).size, 4);
  const thinking = stages.find(stage => stage.kind === 'thinking');
  const cached = stages.find(stage => stage.kind === 'cache');
  assert.equal(thinking.model.label, 'Qwen3 0.6B');
  assert.equal(thinking.requires, downloads.find(stage => stage.model === thinking.model).name);
  assert.equal(cached.model.label, 'SmolLM2 135M');
  assert.equal(cached.requires, downloads[0].name);
  assert.equal(realModelStages(true).length, 2);
});

test('模型网络只允许公开 HTTPS 源的 GET / HEAD；缓存档不允许任何外部请求', () => {
  const url = new URL('https://us.aws.cdn.hf.co/file');
  assert.equal(permittedModelRequest(url, 'GET', true), true);
  assert.equal(permittedModelRequest(url, 'HEAD', true), true);
  assert.equal(permittedModelRequest(url, 'GET', false), false);
  assert.equal(permittedModelRequest(url, 'POST', true), false);
  for (const address of [
    'https://us.aws.cdn.hf.co.example.test/file',
    'https://us.aws.cdn.hf.co:123/file',
    'https://user@us.aws.cdn.hf.co/file',
    'http://huggingface.co/file'
  ]) {
    assert.equal(permittedModelRequest(new URL(address), 'GET', true), false);
  }
});

test('下载失败不会跳过其他模型或独立缓存场景；报告只保存允许的错误分类', async () => {
  const ran = [];
  const reports = [];
  const stages = realModelStages();
  const failed = stages.find(stage => stage.kind === 'download' && stage.model.label === 'Qwen3 0.6B');
  const result = await recordModelStages(stages, reports, async (stage, receipt) => {
    ran.push(stage.name);
    if (stage === failed) {
      throw Object.assign(new Error('https://example.test/?private=do-not-record'), { name: 'TimeoutError' });
    }
    receipt.observed = true;
  });
  assert.equal(result, false);
  assert.deepEqual(
    ran,
    stages.filter(stage => stage.kind !== 'thinking').map(stage => stage.name)
  );
  assert.deepEqual(reports.slice(-3), [
    { name: failed.name, outcome: 'failed', reason: 'timeout' },
    { name: stages.at(-2).name, outcome: 'not-run', reason: 'prerequisite' },
    { name: stages.at(-1).name, outcome: 'passed', observed: true }
  ]);
});
