import { Editor, Extension, Mark, mergeAttributes } from '@tiptap/core';
import { Image } from '@tiptap/extension-image';
import { TaskItem, TaskList } from '@tiptap/extension-list';
import { TableKit } from '@tiptap/extension-table';
import { TextStyle } from '@tiptap/extension-text-style';
import { StarterKit } from '@tiptap/starter-kit';

import { isNoteImage, noteEditorHtml, sanitizeNoteBody } from './note-body';
import type { NoteSnapshot } from './note-document';

const NotePresentation = Extension.create({
  name: 'notePresentation',
  addGlobalAttributes() {
    return [
      {
        types: ['paragraph'],
        attributes: {
          noteDate: {
            default: false,
            keepOnSplit: false,
            parseHTML: element => element.classList.contains('date'),
            renderHTML: attributes => (attributes['noteDate'] ? { class: 'date' } : {})
          }
        }
      },
      {
        types: [
          'textStyle',
          'paragraph',
          'heading',
          'blockquote',
          'orderedList',
          'bulletList',
          'table',
          'tableCell',
          'tableHeader',
          'image'
        ],
        attributes: {
          style: { default: null, parseHTML: element => element.getAttribute('style') }
        }
      }
    ];
  }
});

const NoteTask = TaskItem.extend({
  renderHTML({ HTMLAttributes }) {
    return ['li', mergeAttributes(HTMLAttributes, { 'data-type': this.name }), 0];
  }
});

const inlineTag = (tag: string) =>
  Mark.create({ name: tag, parseHTML: () => [{ tag }], renderHTML: () => [tag, 0] });

interface NoteEditorOptions {
  readonly element: HTMLElement;
  readonly body: string;
  readonly label: string;
  readonly editable?: boolean;
  readonly onUpdate: (editor: Editor) => void;
  readonly onTransaction?: (editor: Editor) => void;
  readonly onSave?: () => void;
}

const editorAttributes = (label: string, editable: boolean): Record<string, string> => ({
  class: 'nt-prose selectable',
  'aria-label': label,
  'aria-multiline': 'true',
  'aria-readonly': String(!editable),
  'data-doc': '',
  spellcheck: 'false',
  tabindex: '0'
});

function pasteImage(event: ClipboardEvent, editor: Editor): boolean {
  const clipboard = event.clipboardData;
  if (!clipboard || clipboard.getData('text/html') || clipboard.getData('text/plain')) return false;
  const image = Array.from(clipboard.files).find(file => isNoteImage(file.type));
  if (!image) return false;

  const reader = new FileReader();
  reader.addEventListener('load', () => {
    if (editor.isDestroyed || !editor.isEditable || typeof reader.result !== 'string') return;
    editor.commands.setImage({ src: reader.result });
  });
  reader.readAsDataURL(image);
  return true;
}

export function createNoteEditor({
  element,
  body,
  label,
  editable = true,
  onUpdate,
  onTransaction,
  onSave
}: NoteEditorOptions): Editor {
  const editor: Editor = new Editor({
    element,
    content: noteEditorHtml(body),
    editable,
    injectCSS: false,
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      NotePresentation,
      TextStyle,
      TaskList,
      NoteTask.configure({ nested: true, HTMLAttributes: { 'data-type': 'taskItem' } }),
      TableKit,
      Image.configure({ inline: true, allowBase64: true }),
      ...['sub', 'sup', 'small', 'mark'].map(inlineTag),
      Extension.create({
        name: 'noteSaveShortcut',
        addKeyboardShortcuts() {
          return {
            'Mod-s': () => {
              onSave?.();
              return true;
            }
          };
        }
      })
    ],
    editorProps: {
      attributes: editorAttributes(label, editable),
      transformPastedHTML: noteEditorHtml,
      handlePaste: (_view, event) => pasteImage(event, editor)
    },
    onUpdate: ({ editor }) => onUpdate(editor),
    onTransaction: ({ editor }) => onTransaction?.(editor)
  });
  return editor;
}

export function updateNoteEditor(editor: Editor, label: string, editable: boolean): void {
  if (editor.isEditable === editable && editor.view.dom.getAttribute('aria-label') === label) return;
  editor.setOptions({
    editable,
    editorProps: { ...editor.options.editorProps, attributes: editorAttributes(label, editable) }
  });
}

export function readNoteEditor(editor: Editor): Pick<NoteSnapshot, 'body' | 'title'> {
  const { doc } = editor.state;
  let heading: string | undefined;
  doc.descendants(node => {
    if (heading !== undefined) return false;
    if (node.type.name !== 'heading' || node.attrs['level'] !== 1) return true;
    heading = node.textContent;
    return false;
  });
  const [firstLine = ''] = editor.getText({ blockSeparator: '\n' }).trimStart().split('\n', 1);
  const text = heading ?? firstLine;
  return { title: text.trim().slice(0, 60), body: sanitizeNoteBody(editor.getHTML()) };
}
