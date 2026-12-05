const models = [
  { label: 'SmolLM2 135M', id: 'SmolLM2-135M-Instruct-q0f16-MLC' },
  { label: 'SmolLM2 360M', id: 'SmolLM2-360M-Instruct-q4f16_1-MLC' },
  { label: 'LFM2.5 350M', id: 'LFM2.5-350M-q4f16_1-MLC' },
  { label: 'Qwen3 0.6B', id: 'Qwen3-0.6B-q4f16_1-MLC' }
];
const modelHosts = new Set(['huggingface.co', 'us.aws.cdn.hf.co', 'raw.githubusercontent.com']);

export function permittedModelRequest(url, method, online) {
  return (
    online &&
    url.protocol === 'https:' &&
    !url.port &&
    !url.username &&
    !url.password &&
    modelHosts.has(url.hostname) &&
    (method === 'GET' || method === 'HEAD')
  );
}

export function realModelStages(controlOnly = false) {
  const [starter, , , qwen] = models;
  const controls = [
    { kind: 'idle', name: 'open-local-chat', model: starter },
    { kind: 'cache-miss', name: 'cache-miss-control', model: starter }
  ];
  const download = model => `download: ${model.label}`;
  return controlOnly ? controls : (
      [
        ...controls,
        ...models.map(model => ({ kind: 'download', name: download(model), model })),
        { kind: 'thinking', name: `thinking: ${qwen.label}`, model: qwen, requires: download(qwen) },
        { kind: 'cache', name: `cache-reload: ${starter.label}`, model: starter, requires: download(starter) }
      ]
    );
}

export function failureKind(error) {
  if (error?.name === 'TimeoutError') return 'timeout';
  return error?.name === 'AssertionError' ? 'assertion' : 'runtime';
}

export async function recordModelStages(stages, reports, execute, checkpoint = () => undefined) {
  const passed = new Set();
  for (const stage of stages) {
    const receipt = { name: stage.name, outcome: 'running' };
    reports.push(receipt);
    if (stage.requires && !passed.has(stage.requires)) {
      Object.assign(receipt, { outcome: 'not-run', reason: 'prerequisite' });
    } else {
      try {
        await execute(stage, receipt);
        receipt.outcome = 'passed';
        passed.add(stage.name);
      } catch (error) {
        Object.assign(receipt, { outcome: 'failed', reason: failureKind(error) });
      }
    }
    await checkpoint(receipt);
  }
  return passed.size === stages.length;
}
