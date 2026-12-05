// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createNoteEditor, readNoteEditor, updateNoteEditor } from './note-editor';
import { SEED_NOTES } from './notes-data';

const editors: ReturnType<typeof createNoteEditor>[] = [];

function open(body: string, onUpdate = vi.fn()) {
  const element = document.createElement('div');
  document.body.append(element);
  const editor = createNoteEditor({ element, body, label: 'Note content', onUpdate });
  editors.push(editor);
  return editor;
}

afterEach(() => {
  editors.splice(0).forEach(editor => editor.destroy());
  document.body.replaceChildren();
});

describe('备忘录 Tiptap 编辑器', () => {
  it('打开旧笔记时保留标题、日期、清单和表格，不触发保存', () => {
    const update = vi.fn();
    const editor = open(SEED_NOTES[0].body, update);
    expect(readNoteEditor(editor).title).toBe('Interface rules');
    expect(editor.view.dom.querySelector('.date')?.textContent).toBe('27 July 2026 at 4:12 PM');
    expect(editor.view.dom.querySelectorAll('li[data-type="taskItem"]')).toHaveLength(4);
    expect(editor.view.dom.querySelectorAll('[data-checked="true"]')).toHaveLength(2);
    expect(editor.getHTML()).toContain('<strong>350ms</strong>');
    expect(update).not.toHaveBeenCalled();

    const table = open(SEED_NOTES[1].body);
    expect(table.view.dom.querySelectorAll('tr')).toHaveLength(5);
    expect(table.view.dom.querySelector('th')?.textContent).toBe('Layer');
  });

  it('清单状态写入正文后能重开，撤销历史从空白开始', () => {
    const update = vi.fn();
    const editor = open('<div class="todo"><i contenteditable="false"></i><span>Do this</span></div>', update);
    const checkbox = editor.view.dom.querySelector<HTMLInputElement>('input[type="checkbox"]');
    checkbox?.click();
    expect(update).toHaveBeenCalledTimes(1);
    const reopened = open(readNoteEditor(editor).body);
    expect(reopened.view.dom.querySelector('input[type="checkbox"]:checked')).not.toBeNull();
    expect(readNoteEditor(reopened).title).toBe('Do this');
    expect(reopened.can().undo()).toBe(false);
  });

  it('切换只读状态、更新无障碍名称时不触发存储', () => {
    const update = vi.fn();
    const editor = open('<h1>My note</h1>', update);
    updateNoteEditor(editor, '备忘录内容', false);
    expect(editor.isEditable).toBe(false);
    expect(editor.view.dom.getAttribute('aria-label')).toBe('备忘录内容');
    expect(editor.view.dom.getAttribute('aria-readonly')).toBe('true');
    updateNoteEditor(editor, '备忘录内容', true);
    expect(editor.isEditable).toBe(true);
    expect(update).not.toHaveBeenCalled();
  });

  it('剪贴板只有截图文件时也能写入正文', async () => {
    const editor = open('<p>Screenshot</p>');
    const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1EAAAAASUVORK5CYII=';
    const bytes = Uint8Array.from(atob(png), char => char.charCodeAt(0));
    const file = new File([bytes], 'screenshot.png', { type: 'image/png' });
    const event = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', { value: { files: [file], getData: () => '' } });
    editor.view.dom.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    await vi.waitFor(() => expect(readNoteEditor(editor).body).toContain(`src="data:image/png;base64,${png}"`));
  });

  it('富文本转换保留格式、图片和表格列宽，过滤不受支持的属性及 URL', () => {
    const editor = open(
      '<p style="text-align: center">Title<br>Next line</p>' +
        '<p><span style="color: red; font-size: 16px">colored</span> <strike>gone</strike> <sub>2</sub>' +
        '<a href="https://example.com">link</a><a href="javascript:alert(1)">text</a>' +
        '<img src="data:image/png;base64,iVBORw0KGgo=" alt="shot" width="120" onerror="alert(1)"></p>' +
        '<table><tr><td colspan="2" colwidth="90,120">cell</td></tr></table>'
    );
    const { body, title } = readNoteEditor(editor);
    expect(title).toBe('Title');
    expect(body).toContain('text-align: center');
    expect(body).toContain('color: red');
    expect(body).toContain('font-size: 16px');
    expect(body).toContain('<s>gone</s>');
    expect(body).toContain('<sub>2</sub>');
    expect(body).toContain('href="https://example.com"');
    expect(body).toContain('width="120"');
    expect(body).toContain('colspan="2"');
    expect(body).toContain('colwidth="90,120"');
    expect(body).not.toMatch(/javascript:|onerror=/);
    expect(readNoteEditor(open(body))).toEqual({ body, title });
  });
});
