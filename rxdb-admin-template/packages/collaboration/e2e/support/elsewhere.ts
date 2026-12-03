import type { Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import type { ChangeSet } from '../../src/model.js';
import type { RoleFixture } from '../fixtures.js';
import { act, exchangeCommit, state } from './api.js';

/**
 * 绕过界面在「另一处」形成云端版本：以某个账号的会话直接登记分支、推送并一键合并（ADMIN-US-229、ADMIN-US-262 的命令），
 * 让主干或分支前进而不经过页面。用来准备「同事已合并」「另一台设备已推送」这类前置条件。
 */

/** 新增一条分类的单元（`id` 缺省时随机）。 */
export const insertCategory = (name: string, id: string = randomUUID()): ChangeSet[] => [
  {
    namespace: 'assets',
    entity: 'AssetCategory',
    entityId: id,
    operation: 'insert',
    patch: { name },
    inversePatch: null
  }
];

/** 把一条分类改名的单元。 */
export const renameCategory = (id: string, from: string, to: string): ChangeSet[] => [
  {
    namespace: 'assets',
    entity: 'AssetCategory',
    entityId: id,
    operation: 'update',
    patch: { name: to },
    inversePatch: { name: from }
  }
];

/**
 * 以 `page` 的会话绕过界面在此刻的主干上登记一条分支并推送一个版本（首次上传即登记，ADMIN-US-229），交回分支标识与版本。
 * @param authorId - 版本的作者（就是会话的账号）
 */
export async function pushedElsewhere(
  page: Page,
  fixture: RoleFixture,
  authorId: string,
  name: string,
  changes: ChangeSet[]
) {
  const space = fixture.workbench;
  const { head } = await state(page, fixture, space);
  const taskId = randomUUID();
  const commit = exchangeCommit(randomUUID(), head, authorId, name, changes);
  await act(page, space, {
    type: 'upload',
    register: { name, base: head },
    taskId,
    expectedHead: head,
    commits: [commit]
  });
  return { taskId, source: commit.commitId };
}

/** 绕过界面一键合并一条刚推送的分支（`merge_branch`），主干前进 1 个版本。 */
export async function mergedElsewhere(
  page: Page,
  fixture: RoleFixture,
  authorId: string,
  name: string,
  changes: ChangeSet[]
) {
  const { taskId, source } = await pushedElsewhere(page, fixture, authorId, name, changes);
  await act(page, fixture.workbench, {
    type: 'merge_branch',
    taskId,
    title: name,
    description: '',
    expectedSource: source
  });
}
