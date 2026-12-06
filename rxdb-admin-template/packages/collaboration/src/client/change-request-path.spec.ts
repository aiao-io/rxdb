import { describe, expect, it } from 'vitest';
import { changeRequestGroupOf, changeRequestsPath } from './change-request-path.js';

describe('变更请求页的分组地址（ADMIN-US-247 AC#3：概览的待我审核进入「待我审核」分组）', () => {
  it('「全部」不带查询参数，其余分组带 `group=<分组>`', () => {
    expect(changeRequestsPath('all')).toBe('/changes');
    expect(changeRequestsPath('review')).toBe('/changes?group=review');
    expect(changeRequestsPath('mine')).toBe('/changes?group=mine');
  });

  it('从查询串读分组：只认三组之一，没有或不认识时为 null', () => {
    expect(changeRequestGroupOf('?group=review')).toBe('review');
    expect(changeRequestGroupOf('group=mine')).toBe('mine');
    expect(changeRequestGroupOf('?group=all')).toBe('all');
    expect(changeRequestGroupOf('')).toBeNull();
    expect(changeRequestGroupOf('?group=other')).toBeNull();
  });
});
