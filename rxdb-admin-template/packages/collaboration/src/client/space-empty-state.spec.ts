import { describe, expect, it } from 'vitest';
import type { ShellLocation } from './shell-location.js';
import { spaceEmptyState } from './space-empty-state.js';

const space = (permissions: readonly string[], role: 'editor' | 'viewer' | null = 'editor'): ShellLocation => ({
  kind: 'space',
  teamId: 't',
  appId: 'a',
  name: '工作台',
  role,
  permissions,
  loading: false
});

describe('工作台实体页的空态（ADMIN-US-240 AC#2）', () => {
  it('该实体一条记录都没有时出现；还没数完、有记录或不在工作台里时不出现', () => {
    expect(spaceEmptyState(space(['read', 'edit']), 0, null)).toEqual({ canAdd: true, canImport: false });
    expect(spaceEmptyState(space(['read', 'edit']), null, null)).toBeNull();
    expect(spaceEmptyState(space(['read', 'edit']), 3, null)).toBeNull();
    expect(spaceEmptyState({ kind: 'local' }, 0, null)).toBeNull();
  });

  it('有编辑权时可以新增，上下文区给出了导入入口时一并给出；只读成员与授权未知时按没有编辑权、没有动作', () => {
    const open = () => undefined;
    expect(spaceEmptyState(space(['read', 'edit']), 0, open)).toEqual({ canAdd: true, canImport: true });
    expect(spaceEmptyState(space(['read'], 'viewer'), 0, open)).toEqual({ canAdd: false, canImport: false });
    expect(spaceEmptyState(space([], null), 0, open)).toEqual({ canAdd: false, canImport: false });
  });
});
