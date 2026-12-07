import { TestBed, type ComponentFixture } from '@angular/core/testing';
import type {
  BranchChangedRecord,
  BranchChangesBrowser,
  BranchCommitChanges,
  CommitSummary
} from '@rxdb-admin-template/collaboration';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BranchChangesPage } from './branch-changes-page';

const commit = (id: string, message: string): CommitSummary => ({
  id,
  message,
  parentIds: [],
  kind: 'normal',
  authorId: 'member',
  createdAt: '2026-12-07T06:10:00.000Z'
});
const latest = commit('c2', '更新设备分类');
const older = commit('c1', '新增设备');

const changes: readonly BranchChangedRecord[] = [
  { id: 'cat', entity: 'AssetCategory', entityLabel: '分类', title: '打印设备', kind: 'update' },
  { id: 'asset', entity: 'Asset', entityLabel: '资产', title: '打印机 A-17', kind: 'insert' }
];

function content(version: string): BranchCommitChanges {
  const records: readonly BranchChangedRecord[] =
    version === latest.id ?
      changes
    : [{ id: 'old', entity: 'Asset', entityLabel: '资产', title: '工作站', kind: 'delete' }];
  return {
    records,
    detail: id => {
      const record = records.find(item => item.id === id);
      if (!record) return undefined;
      return {
        fields: [{ name: 'name', label: '名称', value: record.title, text: record.title }],
        changes: [{ name: 'name', label: '名称', before: '办公设备', after: record.title }]
      };
    }
  };
}

function setup(selected: string | null = null) {
  const loadVersions = vi.fn<BranchChangesBrowser['loadVersions']>(async cursor =>
    cursor ? { commits: [older], nextBefore: null } : { commits: [latest], nextBefore: latest.id }
  );
  const loadDetail = vi.fn<BranchChangesBrowser['loadDetail']>(async version => content(version));
  const fixture = TestBed.createComponent(BranchChangesPage);
  fixture.componentRef.setInput('source', {
    id: 'branch',
    name: '整理设备分类',
    loadVersions,
    loadDetail,
    author: () => 'author@example.test',
    translate: (text: string) => text
  } satisfies BranchChangesBrowser);
  fixture.componentRef.setInput('selection', selected);
  fixture.componentRef.setInput('navigate', (value: string | null) =>
    fixture.componentRef.setInput('selection', value)
  );
  fixture.detectChanges();
  return { fixture, loadVersions, loadDetail };
}

function find<T extends HTMLElement>(fixture: ComponentFixture<BranchChangesPage>, id: string): T {
  const host: HTMLElement = fixture.nativeElement;
  const item = host.querySelector<T>(`[data-testid="${id}"]`);
  if (!item) throw new Error(`缺少 ${id}`);
  return item;
}

async function show(fixture: ComponentFixture<BranchChangesPage>, area: string, text: string) {
  await vi.waitFor(() => {
    fixture.detectChanges();
    expect(find(fixture, area).textContent).toContain(text);
  });
}

describe('三栏分支历史', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('显示所选提交的记录，只读详情随实体筛选和记录选择更新', async () => {
    const { fixture, loadDetail } = setup();
    await show(fixture, 'branch-record-snapshot', '打印设备');
    expect(find(fixture, 'branch-record-diff').textContent).toContain('办公设备');
    expect(find(fixture, 'branch-changes-version').getAttribute('aria-current')).toBe('true');
    const select = find<HTMLSelectElement>(fixture, 'branch-record-filter');
    expect([...select.options].map(option => option.textContent)).toEqual(['全部实体', '分类', '资产']);
    select.value = 'Asset';
    select.dispatchEvent(new Event('change'));
    await show(fixture, 'branch-record-snapshot', '打印机 A-17');
    expect(find(fixture, 'branch-record-list').children).toHaveLength(1);
    select.value = '';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    const list = find(fixture, 'branch-record-list');
    expect(list.children).toHaveLength(2);
    list.querySelector<HTMLButtonElement>('[data-record-id="cat"]')?.click();
    await show(fixture, 'branch-record-snapshot', '打印设备');
    expect(loadDetail.mock.calls).toEqual([[latest.id]]);
  });

  it('翻页只读摘要，换提交时重置实体筛选', async () => {
    const { fixture, loadVersions, loadDetail } = setup();
    await show(fixture, 'branch-record-snapshot', '打印设备');
    const select = find<HTMLSelectElement>(fixture, 'branch-record-filter');
    select.value = 'AssetCategory';
    select.dispatchEvent(new Event('change'));
    find<HTMLButtonElement>(fixture, 'branch-changes-more').click();
    await vi.waitFor(() => expect(loadVersions.mock.calls).toEqual([[null], [latest.id]]));
    fixture.detectChanges();
    expect(loadDetail.mock.calls).toEqual([[latest.id]]);
    find(fixture, 'branch-changes-commits').querySelector<HTMLAnchorElement>('[data-version-id="c1"]')?.click();
    await show(fixture, 'branch-record-snapshot', '工作站');
    expect(select.value).toBe('');
    expect(loadDetail.mock.calls).toEqual([[latest.id], [older.id]]);
  });

  it('直达较早提交只读取对应的数据，查无此提交时不读取其他内容', async () => {
    const { fixture, loadVersions, loadDetail } = setup(older.id);
    await show(fixture, 'branch-record-snapshot', '工作站');
    expect(loadVersions.mock.calls).toEqual([[null], [latest.id]]);
    expect(loadDetail.mock.calls).toEqual([[older.id]]);
    fixture.componentRef.setInput('selection', 'other');
    await show(fixture, 'branch-changes-panel', '版本不存在');
    expect(loadDetail.mock.calls).toEqual([[older.id]]);
  });

  it('详情失败可单独重试，保留已读取的提交列表', async () => {
    const { fixture, loadVersions, loadDetail } = setup();
    loadDetail.mockRejectedValueOnce(new Error('读取失败'));
    await show(fixture, 'branch-changes-panel', '读取失败');
    find(fixture, 'branch-changes-panel').querySelector<HTMLButtonElement>('[role="alert"] button')?.click();
    await show(fixture, 'branch-record-snapshot', '打印设备');
    expect(loadVersions.mock.calls).toEqual([[null]]);
    expect(loadDetail.mock.calls).toEqual([[latest.id], [latest.id]]);
  });
});
