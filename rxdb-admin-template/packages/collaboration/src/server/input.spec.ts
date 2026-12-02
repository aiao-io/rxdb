import { describe, expect, it } from 'vitest';
import { CollaborationError } from '../model.js';
import { parseCommand } from './input.js';

/** 解析并返回错误码；解析通过时返回 `none`。 */
function codeOf(value: unknown): string {
  try {
    parseCommand(value);
  } catch (error) {
    return error instanceof CollaborationError ? error.code : 'unexpected';
  }
  return 'none';
}

const thread = {
  type: 'thread',
  operationId: 'op',
  id: 'thread',
  prId: 'pr',
  candidateId: null,
  recordId: null,
  field: null,
  body: 'Looks good',
  required: false,
  mentions: []
};
const pr = {
  type: 'pr',
  operationId: 'op',
  id: 'pr',
  taskId: 'task',
  title: 'Title',
  description: '',
  target: 'shared'
};

describe('命令文本字段', () => {
  it('拒绝 U+0000 与孤立代理项：jsonb 存不下它们，收下了要到写库时才以内部错误失败', () => {
    for (const body of ['before\u0000after', 'lone \ud800 high', 'lone \udfff low', '\udc00\ud800'])
      expect(codeOf({ ...thread, body }), JSON.stringify(body)).toBe('invalid');
    for (const [label, command] of [
      ['PR 描述', { ...pr, description: 'x\u0000' }],
      ['变更请求标题', { ...pr, title: 'x\ud800' }],
      [
        '邀请邮箱',
        {
          type: 'invite',
          operationId: 'op',
          id: 'invite',
          email: 'a\u0000@example.test',
          permissions: ['read'],
          tokenHash: 'token',
          expiresAt: 1,
          expectedVersion: 0
        }
      ],
      ['任务名', { type: 'task', operationId: 'op', id: 'task', name: 'x\u0000', expectedHead: 'root' }]
    ] as const)
      expect(codeOf(command), label).toBe('invalid');
  });
  it('成对的代理项（emoji 等）与普通多语言文本照常接受', () => {
    for (const body of ['好 👍', '𝔘𝔫𝔦𝔠𝔬𝔡𝔢', 'line\nbreak\ttab', 'x'.repeat(10000)])
      expect(codeOf({ ...thread, body }), body.slice(0, 20)).toBe('none');
    expect(codeOf({ ...thread, body: 'x'.repeat(10001) })).toBe('invalid');
  });
  it('PR 标题让出合并提交消息的前缀「Merge 」：合并后的提交消息不超过提交消息的 10000 字符上限', () => {
    const limit = 10000 - 'Merge '.length;
    expect(codeOf({ ...pr, title: 'x'.repeat(limit) })).toBe('none');
    expect(codeOf({ ...pr, title: 'x'.repeat(limit + 1) })).toBe('invalid');
    expect(codeOf({ ...pr, title: '   ' })).toBe('invalid');
  });
});

describe('拒绝邀请命令的字段（ADMIN-US-245）', () => {
  const decline = { type: 'decline_invite', operationId: 'op', id: 'invite', tokenHash: 'plain-token' };
  it('只接受邀请标识与令牌，缺字段、多字段与不合规的标识都拒绝', () => {
    expect(codeOf(decline)).toBe('none');
    expect(codeOf({ ...decline, tokenHash: undefined })).toBe('invalid');
    expect(codeOf({ ...decline, tokenHash: '  ' })).toBe('invalid');
    expect(codeOf({ ...decline, id: 'bad id' })).toBe('invalid');
    expect(codeOf({ ...decline, email: 'a@example.test' })).toBe('invalid');
    expect(codeOf({ ...decline, userId: 'someone-else' })).toBe('invalid');
  });
});

describe('冲突选择的取值', () => {
  const candidate = (value: unknown) => ({
    type: 'candidate',
    operationId: 'op',
    prId: 'pr',
    expectedRevision: 1,
    resolutions: [{ key: 'asset/name', choice: 'custom', value }]
  });
  it('字段值与整条记录里的文本同样不能含 U+0000 或孤立代理项，嵌套过深的取值直接拒绝', () => {
    for (const value of [
      'x\u0000',
      'x\ud800',
      { entity: 'Asset', fields: { name: 'x\udfff' } },
      { entity: 'Asset', fields: { ['bad\u0000key']: 'x' } },
      [[[['too deep']]]]
    ])
      expect(codeOf(candidate(value)), JSON.stringify(value)).toBe('invalid');
  });
  it('标量、整条记录与不带取值的选择照常接受', () => {
    for (const value of ['名称 👍', 120, true, null, { entity: 'Asset', fields: { name: 'Laptop', purchasePrice: 1 } }])
      expect(codeOf(candidate(value)), JSON.stringify(value)).toBe('none');
    expect(
      codeOf({
        type: 'candidate',
        operationId: 'op',
        prId: 'pr',
        expectedRevision: 1,
        resolutions: [{ key: 'asset/name', choice: 'source' }]
      })
    ).toBe('none');
  });
});

describe('权限集合按集合处理（ADMIN-US-241）', () => {
  const member = (granted: unknown) => ({
    type: 'member',
    operationId: 'op',
    userId: 'user',
    permissions: granted,
    active: true,
    expectedGeneration: 1
  });
  const invite = (granted: unknown) => ({
    type: 'invite',
    operationId: 'op',
    id: 'invite',
    email: 'a@example.test',
    permissions: granted,
    tokenHash: 'token',
    expiresAt: 1,
    expectedVersion: 0
  });
  it('member 与 invite 都拒绝权限里的重复项：同一项写两遍不是另一个集合', () => {
    for (const granted of [
      ['read', 'read'],
      ['read', 'edit', 'read'],
      ['manage', 'manage', 'manage']
    ])
      for (const [label, command] of [
        ['member', member(granted)],
        ['invite', invite(granted)]
      ] as const)
        expect(codeOf(command), `${label} ${JSON.stringify(granted)}`).toBe('invalid');
  });
  it('互不相同的权限、六项俱全与停用成员的空集合照常接受；不认识的权限与非数组仍拒绝', () => {
    for (const granted of [['read'], ['edit', 'read'], ['read', 'edit', 'comment', 'review', 'merge', 'manage']])
      for (const command of [member(granted), invite(granted)])
        expect(codeOf(command), JSON.stringify(granted)).toBe('none');
    expect(codeOf(member([]))).toBe('none');
    for (const granted of [['read', 'delete'], 'read', null, [['read']]])
      for (const command of [member(granted), invite(granted)])
        expect(codeOf(command), JSON.stringify(granted)).toBe('invalid');
  });
});
