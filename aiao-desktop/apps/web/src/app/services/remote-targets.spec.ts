import { describe, expect, it } from 'vitest';
import { registerTarget } from './remote-targets';

const submission = {
  name: 'Build Mac',
  system: 'macOS',
  address: 'https://build.lan:8443',
  capabilities: ['coding'],
  authorized: true
};

describe('远程目标登记', () => {
  it('由本机生成身份，只保存用户确认的登记字段', () => {
    const rows = registerTarget([], { ...submission, name: ' Build Mac ', token: 'discard' });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toEqual({
      id: expect.any(String),
      name: 'Build Mac',
      system: 'macOS',
      address: submission.address,
      capabilities: ['coding']
    });
    expect(() => registerTarget(rows, { ...submission, address: 'https://BUILD.lan:8443/' })).toThrow('duplicate');
  });
  it('登记要求明确授权和能力，地址不能带凭据、路径或查询', () => {
    for (const patch of [
      { authorized: false },
      { capabilities: [] },
      { capabilities: ['unknown'] },
      { name: '' },
      { system: '' },
      { address: 'https://user:secret@build.lan' },
      { address: 'https://build.lan/private' },
      { address: 'https://build.lan/?key=test' },
      { address: 'http://build.lan' }
    ]) {
      expect(() => registerTarget([], { ...submission, ...patch })).toThrow();
    }
    expect(registerTarget([], { ...submission, address: 'http://127.0.0.1:4411' })[0]?.address).toBe(
      'http://127.0.0.1:4411'
    );
  });
  it('同名机器可以区分，已损坏的数据不被新登记覆盖', () => {
    const first = registerTarget([], submission);
    const rows = registerTarget(first, { ...submission, address: 'https://second.lan' });
    expect(rows[0]?.id).not.toEqual(rows[1]?.id);
    expect(() => registerTarget([{}], submission)).toThrow('corrupt');
  });
});
