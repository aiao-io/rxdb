import { describe, expect, it } from 'vitest';
import type { PullRequest } from '../model.js';
import { assetEntities } from './team-entities.testing.js';
import {
  entityPagePath,
  pendingReviewCount,
  visibleWorkbenchEntities,
  type WorkbenchEntityVisibility
} from './workbench-overview.js';

const known = (...permissions: string[]) => ({ status: 'known' as const, permissions });
const everything: WorkbenchEntityVisibility = { namespaces: ['assets'], access: {} };

describe('工作台概览、搜索与命令面板里的实体（ADMIN-US-247）：与侧栏同一口径', () => {
  it('只列侧栏里出现的命名空间，按命名空间与名称排序；带上实体类、显示名与实体页的地址', () => {
    const entries = visibleWorkbenchEntities(assetEntities, everything, known('read'));
    expect(entries.map(entry => `${entry.namespace}/${entry.name}`)).toEqual([
      'assets/Asset',
      'assets/AssetCategory',
      'assets/AssetEvent'
    ]);
    expect(entries.every(entry => assetEntities.includes(entry.type as never))).toBe(true);
    expect(visibleWorkbenchEntities(assetEntities, { namespaces: ['planning'], access: {} }, known('read'))).toEqual(
      []
    );
    expect(entityPagePath(entries[0])).toBe('/entities/assets/Asset');
  });

  it('AC#8 实体菜单声明了当前角色没有的权限：同一实体不出现（界面层过滤，不是数据隔离）；持有该权限时出现', () => {
    const visibility: WorkbenchEntityVisibility = {
      namespaces: ['assets'],
      access: { 'assets/AssetEvent': { requires: ['edit'] } }
    };
    const reader = visibleWorkbenchEntities(assetEntities, visibility, known('read'));
    expect(reader.map(entry => entry.name)).toEqual(['Asset', 'AssetCategory']);
    const editor = visibleWorkbenchEntities(assetEntities, visibility, known('read', 'edit'));
    expect(editor.map(entry => entry.name)).toEqual(['Asset', 'AssetCategory', 'AssetEvent']);
  });
});

describe('待我审核（ADMIN-US-247 AC#3）：变更请求收件箱（ADMIN-US-265）交付之前从已读到的变更请求清单推导', () => {
  const pr = (patch: Partial<PullRequest> & Pick<PullRequest, 'id'>): PullRequest => ({
    taskId: 't',
    authorId: 'other',
    title: patch.id,
    description: '',
    target: 'shared',
    status: 'review',
    revision: 1,
    candidateId: null,
    subscribers: [],
    autoMerge: null,
    ...patch
  });
  const prs = [
    pr({ id: 'a' }),
    pr({ id: 'mine', authorId: 'me' }),
    pr({ id: 'draft', status: 'draft' }),
    pr({ id: 'merged', status: 'merged' }),
    pr({ id: 'b' })
  ];

  it('审核中、作者不是我的变更请求，我持有审核权时计入', () => {
    expect(pendingReviewCount(prs, 'me', true)).toBe(2);
  });

  it('没有审核权时为 0：不能审核任何变更请求', () => {
    expect(pendingReviewCount(prs, 'me', false)).toBe(0);
  });
});
