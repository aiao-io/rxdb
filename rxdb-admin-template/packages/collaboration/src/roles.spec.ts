import { describe, expect, it } from 'vitest';
import { permissions, type Permission } from './model.js';
import { roleIds, roleLabel, roleOf, rolePresets } from './roles.js';

describe('角色常量（ADMIN-US-227、契约 C08）', () => {
  it('五个预设对应六项权限的固定组合', () => {
    expect(rolePresets).toEqual({
      admin: [...permissions],
      merger: ['read', 'edit', 'comment', 'review', 'merge'],
      editor: ['read', 'edit', 'comment'],
      reviewer: ['read', 'comment', 'review'],
      viewer: ['read']
    });
    expect(roleIds).toEqual(['admin', 'merger', 'editor', 'reviewer', 'viewer']);
  });

  it('roleOf 精确匹配预设，顺序与重复不影响结果', () => {
    expect(roleOf(['manage', 'merge', 'review', 'comment', 'edit', 'read'])).toBe('admin');
    expect(roleOf(['edit', 'read', 'comment', 'read'])).toBe('editor');
    expect(roleOf(['review', 'read', 'comment'])).toBe('reviewer');
    expect(roleOf(['read'])).toBe('viewer');
    expect(roleOf(['read', 'edit', 'comment', 'review', 'merge'])).toBe('merger');
  });

  it('不等于任何预设时是「自定义」，空集合也是', () => {
    const custom: Permission[][] = [[], ['read', 'edit'], ['read', 'comment'], ['read', 'review'], ['edit']];
    for (const set of custom) expect(roleOf(set), JSON.stringify(set)).toBe('custom');
  });

  it('显示名是中文原文，未知时不臆造', () => {
    expect(roleIds.map(roleLabel)).toEqual(['管理员', '合并者', '编辑者', '审核者', '只读成员']);
    expect(roleLabel('custom')).toBe('自定义');
  });
});
