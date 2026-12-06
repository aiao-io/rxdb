import { computeMinimalDocumentChange } from '@aiao/code-editor';
import { CodeEditor } from '@aiao/code-editor-angular';
import { createComponent, type ApplicationRef, type EnvironmentInjector } from '@angular/core';
import { selectLine } from '@codemirror/commands';
import { setDiagnostics } from '@codemirror/lint';
import { gotoLine, openSearchPanel, search } from '@codemirror/search';
import { EditorSelection, Transaction } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import type { WorkbenchEditorMount } from '../workbench/editor.js';

/** 在当前行上方插入空行并把光标移入新行，对齐 VS Code 的 Ctrl+Shift+Enter。 */
function insertBlankLineAbove(view: EditorView): boolean {
  const { state, dispatch } = view;
  const position = state.doc.lineAt(state.selection.main.from).from;
  dispatch(
    state.update({
      changes: { from: position, insert: state.lineBreak },
      selection: EditorSelection.cursor(position),
      scrollIntoView: true,
      userEvent: 'input'
    })
  );
  return true;
}

/** 创建与当前 Angular 应用共享注入环境的 CodeMirror 挂载函数。 */
export function createCodeMirrorMount(
  environment: EnvironmentInjector,
  application: ApplicationRef
): WorkbenchEditorMount {
  return (element, initial) => {
    const editor = createComponent(CodeEditor, { hostElement: element, environmentInjector: environment });
    editor.setInput('value', initial.value);
    editor.setInput('language', initial.language);
    editor.setInput('label', '项目源码');
    editor.setInput('theme', 'dark');
    editor.setInput('indentWithTab', true);
    editor.setInput('indentUnit', initial.indentUnit ?? '  ');
    const change = editor.instance.aoChange.subscribe(initial.onChange);
    const cursor = () => {
      const view = editor.instance.view!;
      const position = view.state.selection.main.head;
      const line = view.state.doc.lineAt(position);
      initial.onCursor(line.number, position - line.from + 1);
    };
    for (const event of ['keyup', 'mouseup', 'input']) element.addEventListener(event, cursor);
    const visibleLines = (view: EditorView) => {
      const rectangle = view.scrollDOM.getBoundingClientRect();
      const first = view.lineBlockAtHeight(Math.max(0, rectangle.top - view.documentTop));
      const last = view.lineBlockAtHeight(Math.max(0, rectangle.bottom - view.documentTop));
      return { firstLine: view.state.doc.lineAt(first.from).number, lastLine: view.state.doc.lineAt(last.to).number };
    };
    const viewport = () => {
      const view = editor.instance.view;
      if (view?.scrollDOM.clientHeight)
        view.requestMeasure({ key: viewport, read: visibleLines, write: value => initial.onViewport?.(value) });
    };
    element.addEventListener('scroll', viewport, true);
    application.attachView(editor.hostView);
    editor.changeDetectorRef.detectChanges();
    // basicSetup 只带 searchKeymap，面板靠按 Mod+F 时自装且默认停在底部；这里显式预装并把查找组件对齐到编辑器顶部。
    editor.instance.setExtensions([
      search({ top: true }),
      EditorView.updateListener.of(update => {
        if (update.viewportChanged || update.geometryChanged) viewport();
      })
    ]);
    return {
      update: (value, language) => {
        editor.setInput('value', value);
        editor.setInput('language', language);
        editor.changeDetectorRef.detectChanges();
      },
      replace: value => {
        const view = editor.instance.view;
        if (!view) return;
        const change = computeMinimalDocumentChange(view.state.doc.toString(), value);
        // 空 userEvent 会被 history 并入上一次输入组，一次撤销连格式化前的编辑一起回退；独立标签保证单步撤销。
        if (change) view.dispatch({ changes: change, annotations: Transaction.userEvent.of('format') });
      },
      layout: () => editor.instance.view?.requestMeasure(),
      focus: () => editor.instance.focus(),
      setIndentUnit: unit => {
        editor.setInput('indentUnit', unit);
        editor.changeDetectorRef.detectChanges();
      },
      setDiagnostics: diagnostics => {
        const view = editor.instance.view;
        if (!view) return;
        view.dispatch(
          setDiagnostics(
            view.state,
            diagnostics.map(diagnostic => {
              const line = view.state.doc.line(Math.min(Math.max(1, diagnostic.line), view.state.doc.lines));
              const from = Math.min(line.to, line.from + Math.max(0, (diagnostic.column ?? 1) - 1));
              return {
                from,
                to: from === line.to ? from : Math.min(line.to, from + 1),
                severity: 'error',
                message: diagnostic.message
              } satisfies Parameters<typeof setDiagnostics>[1][number];
            })
          )
        );
      },
      runCommand: (command, argument) => {
        const view = editor.instance.view;
        if (!view) return false;
        if (command === 'gotoLine') return gotoLine(view);
        if (command === 'gotoLineAt') {
          const line = view.state.doc.line(Math.min(Math.max(1, argument ?? 1), view.state.doc.lines));
          view.dispatch({ selection: EditorSelection.cursor(line.from), scrollIntoView: true });
          view.focus();
          return true;
        }
        if (command === 'selectLine') return selectLine(view);
        if (command === 'find') return openSearchPanel(view);
        return insertBlankLineAbove(view);
      },
      getViewport: () => {
        const view = editor.instance.view;
        return view?.scrollDOM.clientHeight ? visibleLines(view) : undefined;
      },
      scrollToLine: line => {
        const view = editor.instance.view;
        if (view)
          view.dispatch({
            effects: EditorView.scrollIntoView(
              view.state.doc.line(Math.max(1, Math.min(line, view.state.doc.lines))).from,
              { y: 'start', yMargin: 0 }
            )
          });
      },
      getViewState: () => {
        const view = editor.instance.view!;
        return {
          anchor: view.state.selection.main.anchor,
          head: view.state.selection.main.head,
          scrollTop: view.scrollDOM.scrollTop,
          scrollLeft: view.scrollDOM.scrollLeft
        };
      },
      restoreViewState: state => {
        const view = editor.instance.view!;
        const clamp = (offset: number) => Math.min(Math.max(0, offset), view.state.doc.length);
        view.dispatch({ selection: EditorSelection.single(clamp(state.anchor), clamp(state.head)) });
        view.scrollDOM.scrollTop = state.scrollTop;
        view.scrollDOM.scrollLeft = state.scrollLeft;
      },
      dispose: () => {
        element.removeEventListener('scroll', viewport, true);
        for (const event of ['keyup', 'mouseup', 'input']) element.removeEventListener(event, cursor);
        change.unsubscribe();
        application.detachView(editor.hostView);
        editor.destroy();
      }
    };
  };
}
