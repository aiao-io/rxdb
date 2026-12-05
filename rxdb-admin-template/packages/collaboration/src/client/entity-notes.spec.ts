import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { entityPageNotes, type EntityNotesController } from './entity-notes.js';
import type { TaskView } from './team-tasks.js';
import { useTranslation } from './translate.js';

beforeEach(() => {
  vi.stubGlobal('document', new Window().document);
});
afterEach(() => {
  useTranslation(undefined);
  vi.unstubAllGlobals();
});

const task = (restoring: boolean) => ({ restoring }) as TaskView;
const notes = (controller: Partial<EntityNotesController>) =>
  entityPageNotes({ task: null, unsavedInput: false, ...controller });

describe('实体页上方只在出现时才有的说明（D-28，ADMIN-US-238）', () => {
  it('没有未保存的输入、也不是历史恢复：没有说明（整块不占位），「主干」位置与命名分支相同', () => {
    expect(notes({})).toEqual([]);
    expect(notes({ task: task(false) })).toEqual([]);
  });
  it('编辑界面里有未保存的输入时另起一行标出（ADMIN-US-205 AC#5）：role="status"、带 data-unsaved-input', () => {
    const [line] = notes({ unsavedInput: true });
    const text = line!.querySelector<HTMLElement>('[data-unsaved-input]')!;
    expect(text.textContent).toBe('有未保存的输入：先在编辑界面里保存或取消，才能推送或切换分支');
    expect(text.getAttribute('role')).toBe('status');
  });
  it('修改来自历史版本的恢复时单独标出（ADMIN-US-258）；与未保存的输入可以同时出现', () => {
    const shown = notes({ task: task(true), unsavedInput: true });
    expect(shown).toHaveLength(2);
    expect(shown[1]!.textContent).toContain('修改来自历史版本的恢复，推送后形成新的版本');
  });
  it('产品文案经词条表翻译', () => {
    useTranslation(text => `<${text}>`);
    const [line] = notes({ unsavedInput: true });
    expect(line!.textContent).toContain('<collaboration.有未保存的输入：先在编辑界面里保存或取消，才能推送或切换分支>');
  });
});
