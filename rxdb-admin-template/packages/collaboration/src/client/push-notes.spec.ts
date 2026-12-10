import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { collaborationEnglish } from '../messages.js';
import { pushNotes } from './push-notes.js';
import { useTranslation } from './translate.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  for (const name of ['document', 'HTMLElement', 'Node'] as const) vi.stubGlobal(name, window[name]);
  vi.stubGlobal('window', window);
});
afterEach(() => {
  useTranslation(undefined);
  vi.unstubAllGlobals();
});

const none = { batches: undefined, reviewing: false, quota: [] } as const;
const brief = (notes: HTMLElement[]) => notes.map(note => [note.dataset['testid'], note.textContent]);

describe('「我的修改」页推送框上的提示（原推送确认条里的几句，2026-12-10）', () => {
  it('都不适用时一句也不写', () => {
    expect(pushNotes(none)).toEqual([]);
    expect(pushNotes({ ...none, batches: 1 })).toEqual([]);
  });

  it('修改超过单个版本的上限：写明将分几批推送、先在此设备上拆成几个版本（ADMIN-US-229 AC#7）', () => {
    const [split] = pushNotes({ ...none, batches: 3 });
    expect(split.dataset['testid']).toBe('my-changes-batches');
    expect(split.dataset['batches']).toBe('3');
    expect(split.textContent).toBe('修改超过单个版本的上限，将分 3 批推送：先在此设备上拆成 3 个版本，再逐批上传');
  });

  it('分支有审核中的变更请求：写明推送会更新它，合并预览随之重新生成，已有的批准要重新给出（ADMIN-US-262 AC#5）', () => {
    expect(brief(pushNotes({ ...none, reviewing: true }))).toEqual([
      ['my-changes-review', '推送会更新审核中的变更请求：合并预览随之重新生成，已有的批准要重新给出']
    ]);
  });

  it('工作台已达配额 80% 的项：每项一句写明已用到配额的多少、超过后推送会被拒，带 data-item（ADMIN-US-248 AC#4）', () => {
    const notes = pushNotes({
      ...none,
      quota: [
        { item: 'versions', used: 8, quota: 10, percent: 80, nearLimit: true },
        { item: 'storage', used: 95, quota: 100, percent: 95, nearLimit: true }
      ]
    });
    expect(notes.map(note => [note.dataset['testid'], note.dataset['item'], note.textContent])).toEqual([
      ['my-changes-quota-hint', 'versions', '工作台的主干版本数已用到配额的 80%，超过配额后推送会被拒绝'],
      ['my-changes-quota-hint', 'storage', '工作台的存储已用到配额的 95%，超过配额后推送会被拒绝']
    ]);
  });

  it('同时适用时按分批、审核中、配额的顺序排列', () => {
    const notes = pushNotes({
      batches: 2,
      reviewing: true,
      quota: [{ item: 'versions', used: 8, quota: 10, percent: 80, nearLimit: true }]
    });
    expect(notes.map(note => note.dataset['testid'])).toEqual([
      'my-changes-batches',
      'my-changes-review',
      'my-changes-quota-hint'
    ]);
  });

  it('英文界面：每句都经词条表翻译，没有未翻译的文字（含配额项名）', () => {
    useTranslation((key, values) =>
      (collaborationEnglish[key.replace('collaboration.', '')] ?? key).replace(
        /\{(v\d+)\}/g,
        (_match, name: string) => values[name] ?? ''
      )
    );
    const notes = pushNotes({
      batches: 3,
      reviewing: true,
      quota: [{ item: 'storage', used: 90, quota: 100, percent: 90, nearLimit: true }]
    });
    for (const note of notes) expect(note.textContent).not.toMatch(/[一-鿿]/);
  });
});
