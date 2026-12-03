import { computeMinimalDocumentChange } from '@aiao/code-editor';
import { CodeEditor } from '@aiao/code-editor-angular';
import type { DesktopOverlayBinding } from '@aiao/orbit/desktop';
import { DESKTOP_WORKSPACE_PROJECT_ID_PROP, getDesktop } from '@aiao/orbit/desktop';
import { getCurrentWindow } from '@aiao/orbit/window';
import { RxDB } from '@aiao/rxdb';
import { isPlatformBrowser } from '@angular/common';
import {
  ApplicationRef,
  Component,
  ElementRef,
  EnvironmentInjector,
  PLATFORM_ID,
  createComponent,
  inject,
  signal,
  type AfterViewInit,
  type OnDestroy
} from '@angular/core';
import { selectLine } from '@codemirror/commands';
import { setDiagnostics } from '@codemirror/lint';
import { gotoLine, openSearchPanel, search } from '@codemirror/search';
import { EditorSelection, Transaction } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { filter, firstValueFrom, of, take, timeout } from 'rxjs';
import { RUNTIME_HOSTS, runtimeHostsFor } from '../runtime-hosts/hosts.js';
import { createDesktopFiles } from '../workbench/desktop-files.js';
import { desktopWorkspaceBackend } from '../workbench/desktop-workspace.js';
import { mountSwitchableEditor } from '../workbench/editor-switcher.js';
import type { WorkbenchEditorMount } from '../workbench/editor.js';
import { openGatewayOverlaySource } from '../workbench/gateway-overlay-source.js';
import { createGitBackend } from '../workbench/git-backend.js';
import { createRouterBackend } from '../workbench/git/git-router-backend.js';
import { desktopGitHubOAuth } from '../workbench/git/github/github-desktop-oauth.js';
import { settleOAuthCallback } from '../workbench/git/github/github-oauth-bridge.js';
import type { GitHubService } from '../workbench/git/github/github-service.js';
import { createGitHubService } from '../workbench/git/github/github-service.js';
import { loadMonacoEditor } from '../workbench/monaco-loader.js';
import { mountWorkbench, type WorkbenchHandle } from '../workbench/mount.js';
import { createRxDBWorkbenchCatalog } from '../workbench/rxdb-catalog.js';
import { ORBIT_CLIENT } from './orbit-embedding';

const CATALOG_TIMEOUT_MS = 10000;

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

/** 应用根组件：把浏览器开发工作台挂到整页，并用 RxDB 保存项目目录元数据。 */
@Component({
  selector: 'app-root',
  template: `
    @if (error()) {
      <div class="app-notice app-error">{{ error() }}</div>
    } @else if (!ready()) {
      <div class="app-notice">正在连接本地数据库…</div>
    }
  `,
  styles: `
    .app-notice {
      display: grid;
      place-items: center;
      height: 100%;
      color: #cccccc;
      font-family: system-ui, sans-serif;
    }
    .app-error {
      color: #f48771;
      padding: 0 2rem;
      text-align: center;
    }
  `,
  host: { style: 'display:block;height:100%;min-height:0' }
})
export class AppComponent implements AfterViewInit, OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly environment = inject(EnvironmentInjector);
  private readonly application = inject(ApplicationRef);
  private readonly platform = inject(PLATFORM_ID);
  private readonly rxdb = inject(RxDB);
  /** 被 Aiao Desktop 嵌入时与桌面的连接（US-410），直接访问时为空。 */
  private readonly orbit = inject(ORBIT_CLIENT);
  private workbench?: WorkbenchHandle;
  /** 透明窗口下停止上报拖动区（US-411）。 */
  private stopDragRegions?: () => void;
  private stopOverlayBindings?: () => void;
  private overlaySource?: { dispose(): void };
  private pendingBinding?: DesktopOverlayBinding;
  private appliedBinding?: DesktopOverlayBinding;
  private applyingBinding = false;
  private destroyed = false;
  readonly ready = signal(false);
  readonly error = signal<string | null>(null);

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platform)) return;
    this.mountWhenReady().catch((error: unknown) => this.reportStartupFailure(error));
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.stopDragRegions?.();
    this.stopOverlayBindings?.();
    this.overlaySource?.dispose();
    this.workbench?.dispose();
  }

  /** 桌面推送（或更新）overlay 绑定：替换回显源，等待期间的迟到结果一律丢弃。 */
  private applyOverlayBinding(binding: DesktopOverlayBinding): void {
    this.pendingBinding = binding;
    void this.mountOverlaySource();
  }

  private async mountOverlaySource(): Promise<void> {
    if (this.applyingBinding || this.destroyed || !this.workbench) return;
    const binding = this.pendingBinding;
    if (binding === this.appliedBinding) return;
    this.applyingBinding = true;
    try {
      this.appliedBinding = undefined;
      this.overlaySource?.dispose();
      this.overlaySource = undefined;
      this.workbench.setRemoteWorktree(undefined);
      if (!binding) return;
      const source = await openGatewayOverlaySource(document, {
        hostPageUrl: binding.hostPageUrl,
        ticket: binding.ticket,
        ticketOrigin: binding.ticketOrigin,
        projectId: binding.projectId
      });
      if (this.pendingBinding !== binding || this.destroyed) {
        source.dispose();
        return;
      }
      this.appliedBinding = binding;
      this.overlaySource = source;
      this.workbench.setRemoteWorktree(source);
    } catch {
      /* 宿主未响应或票据被拒：这张绑定作废，保持无源状态，等桌面推下一张绑定（新票据）。 */
      this.appliedBinding = binding;
    } finally {
      this.applyingBinding = false;
      if (!this.destroyed && this.pendingBinding !== this.appliedBinding) void this.mountOverlaySource();
    }
  }

  private readonly mountCodeMirror: WorkbenchEditorMount = (element, initial) => {
    const editor = createComponent(CodeEditor, { hostElement: element, environmentInjector: this.environment });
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
    this.application.attachView(editor.hostView);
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
        this.application.detachView(editor.hostView);
        editor.destroy();
      }
    };
  };

  /** 数据库连不上时退回内存目录：项目仍可编辑 / 预览 / 导出，只是重开不恢复目录列表。 */
  /** 工作台没能挂载：页面显示原因；被桌面嵌入时同一句话报告给桌面，不必等桌面超时。 */
  private reportStartupFailure(error: unknown): void {
    const message = error instanceof Error ? error.message : String(error);
    this.error.set(message);
    this.orbit?.fail(message);
  }

  private async mountWhenReady(): Promise<void> {
    let connected = false;
    try {
      connected = await firstValueFrom(
        this.rxdb
          .adapterConnected$('sqlite-wasm')
          .pipe(filter(Boolean), take(1), timeout({ first: CATALOG_TIMEOUT_MS, with: () => of(false) }))
      );
      if (!connected) console.warn('RxDB adapter did not connect; project catalog will not persist');
    } catch (error) {
      console.warn('RxDB adapter failed to connect; project catalog will not persist', error);
    }
    if (this.destroyed) return;
    const github = createGitHubService();
    if (location.pathname === '/github-callback') {
      const params = new URLSearchParams(location.search);
      void (async () => {
        try {
          await settleOAuthCallback(github.auth, params);
          history.replaceState({}, '', '/');
          window.close();
        } catch (error) {
          this.error.set(error instanceof Error ? error.message : String(error));
          history.replaceState({}, '', '/');
        }
      })();
    }
    if (this.destroyed) return;
    /* Aiao Desktop 批准了透明窗口（US-411）：标题栏自绘红黄绿按钮，桌面不再画自己的标题栏。 */
    const appWindow = this.orbit && getCurrentWindow(this.orbit);
    const desktop = this.orbit && getDesktop(this.orbit);
    const projectId = this.orbit?.context.props[DESKTOP_WORKSPACE_PROJECT_ID_PROP];
    const shared =
      typeof projectId === 'string' && desktop?.capabilities.includes('workspace') ?
        { id: projectId, backend: desktopWorkspaceBackend(desktop.workspace) }
      : undefined;
    const hostWindow = appWindow?.state.frame === 'transparent' ? appWindow : undefined;
    const stopOverlayBindings = desktop?.onOverlayBinding(binding => this.applyOverlayBinding(binding));
    this.stopOverlayBindings = stopOverlayBindings;
    this.workbench = mountWorkbench(
      this.host.nativeElement,
      {
        ...(connected ? { catalog: createRxDBWorkbenchCatalog(this.rxdb) } : {}),
        ...(hostWindow ? { hostWindow } : {}),
        ...(desktop ? { desktopFiles: createDesktopFiles(desktop) } : {}),
        ...(shared ?
          {
            initialProjectId: shared.id,
            desktopFolder: this.orbit?.context.props['workspaceKind'] === 'folder',
            desktopProject: {
              id: shared.id,
              name:
                typeof this.orbit?.context.props['workspaceName'] === 'string' ?
                  this.orbit.context.props['workspaceName']
                : shared.id,
              template: 'vanilla',
              entry: '',
              updatedAt: Date.now()
            }
          }
        : {}),
        embedded: !!this.orbit,
        runtimeHosts: runtimeHostsFor(RUNTIME_HOSTS, location.origin),
        backend: createRouterBackend({
          desktop: shared,
          local: createGitBackend('/browser-workbench-assets/'),
          github: github.createBackend()
        }),
        githubApi: github.api,
        githubAuth: github.auth,
        githubDesktopOAuth: this.orbit && desktopGitHubOAuth(this.orbit)
      },
      (element, initial) =>
        mountSwitchableEditor(element, initial, async engine => {
          if (engine === 'codemirror') return this.mountCodeMirror;
          return loadMonacoEditor();
        })
    );
    if (shared) {
      await this.workbench.ready;
      if (this.destroyed) return;
      const state = this.workbench.session.state;
      if (state.projectId !== shared.id || state.error) throw new Error(state.error ?? '无法打开桌面指定的工作区');
    }
    if (hostWindow) {
      this.stopDragRegions = hostWindow.trackDragRegions(this.host.nativeElement);
      await hostWindow.setDecorations(false);
      if (this.destroyed) return;
    }
    this.ready.set(true);
    this.orbit?.ready();
    if (new URLSearchParams(location.search).has('workbench-verify')) {
      const target = window as unknown as { workbench?: WorkbenchHandle; ready?: boolean; github?: GitHubService };
      target.workbench = this.workbench;
      target.ready = true;
      target.github = github;
    }
  }
}
