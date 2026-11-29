import assert from 'node:assert/strict';
import { describe, it, mock } from 'node:test';
import { publishedPorts } from './lib/docker.mjs';
import { composeProject } from './lib/paths.mjs';

describe('查询本地预演栈已发布的端口', () => {
  it('没有本栈容器时返回空集合', async () => {
    const query = mock.fn(async () => '');

    assert.deepEqual(await publishedPorts(query), new Set());
    assert.deepEqual(
      query.mock.calls.map(call => call.arguments[0]),
      [['container', 'ls', '--quiet', '--filter', `label=com.docker.compose.project=${composeProject}`]]
    );
  });

  it('汇总所有本栈容器的宿主机端口，跳过未发布的端口', async () => {
    const query = mock.fn(async args =>
      args[1] === 'ls' ?
        'db\nmail\nrest\n'
      : [
          JSON.stringify({ '5432/tcp': [{ HostPort: '4501' }], '5433/tcp': null }),
          JSON.stringify({ '9000/tcp': [{ HostPort: '4502' }, { HostPort: '4502' }] }),
          '{}'
        ].join('\n')
    );

    assert.deepEqual(await publishedPorts(query), new Set([4501, 4502]));
    assert.deepEqual(query.mock.calls[1].arguments[0], [
      'container',
      'inspect',
      '--format',
      '{{json .NetworkSettings.Ports}}',
      'db',
      'mail',
      'rest'
    ]);
  });
});
