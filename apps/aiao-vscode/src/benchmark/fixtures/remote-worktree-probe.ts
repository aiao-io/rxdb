import { EditorState, Transaction } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { createProjectCatalog } from '../../workbench/catalog.js';
import type { WorkbenchEditorMount } from '../../workbench/editor.js';
import { createGitBackend } from '../../workbench/git-backend.js';
import { mountWorkbench } from '../../workbench/mount.js';
import type {
  WorkbenchRemoteBatch,
  WorkbenchRemoteSnapshot,
  WorkbenchRemoteSource
} from '../../workbench/remote-worktree.js';

const projectId = 'remote-probe';
const entry = 'src/main.ts';
const assetBaseURL = '/browser-workbench-assets/';
const snapshotKey = 'remote-worktree-probe';
const backend = createGitBackend(assetBaseURL);
const catalog = createProjectCatalog();
if (!(await catalog.list()).some(project => project.id === projectId)) {
  await backend.create(projectId, { [entry]: 'initial local' });
  await backend.stage(projectId, [entry]);
  await backend.commit(projectId, 'Seed browser fixture');
  await catalog.put({ id: projectId, name: 'Remote fixture', template: 'vanilla', entry, updatedAt: Date.now() });
}

const channel = new MessageChannel();
const slot = document.documentElement.dataset;
const firstBatch = {
  sourceId: 'paired-remote-probe',
  cursor: 'snapshot-1',
  files: { [entry]: 'initial remote', 'src/from-remote.ts': 'added remotely' },
  removedPaths: []
};
const source: WorkbenchRemoteSource = {
  async snapshot() {
    const saved = sessionStorage.getItem(snapshotKey);
    return saved ? (JSON.parse(saved) as WorkbenchRemoteSnapshot) : firstBatch;
  },
  watch(_project, cursor, deliver, signal) {
    slot['watchCursor'] = cursor;
    signal.addEventListener('abort', () => channel.port1.close(), { once: true });
    channel.port1.onmessage = async ({ data }: MessageEvent<WorkbenchRemoteBatch>) => {
      const started = performance.now();
      await deliver(data);
      channel.port1.postMessage({ elapsed: performance.now() - started, editor: slot['editorText'] });
    };
  }
};
const mountEditor: WorkbenchEditorMount = (host, options) => {
  const view = new EditorView({
    parent: host,
    state: EditorState.create({
      doc: options.value,
      extensions: [
        EditorView.contentAttributes.of({ 'aria-label': '项目源码' }),
        EditorView.updateListener.of(update => {
          if (!update.docChanged) return;
          const value = update.state.doc.toString();
          slot['editorText'] = value;
          if (update.transactions.some(change => !change.annotation(Transaction.remote))) options.onChange(value);
        })
      ]
    })
  });
  slot['editorText'] = options.value;
  const apply = (value: string, remote: boolean) => {
    if (value !== view.state.doc.toString()) {
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: value },
        annotations: Transaction.remote.of(remote)
      });
    }
  };
  return {
    update: value => apply(value, true),
    replace: value => apply(value, false),
    focus: () => view.focus(),
    dispose: () => view.destroy()
  };
};
function setDisconnectedChange(content: string, cursor: string): void {
  sessionStorage.setItem(
    snapshotKey,
    JSON.stringify({ ...firstBatch, cursor, files: { ...firstBatch.files, [entry]: content } })
  );
}
const probe = {
  setDisconnectedChange,
  change(content: string, cursor: string): Promise<{ elapsed: number; editor: string }> {
    const event = { cursor, files: { [entry]: content }, removedPaths: [] };
    setDisconnectedChange(content, cursor);
    const result = Promise.withResolvers<{ elapsed: number; editor: string }>();
    channel.port2.onmessage = ({ data }: MessageEvent<{ elapsed: number; editor: string }>) => result.resolve(data);
    channel.port2.postMessage(event);
    return result.promise;
  }
};
Object.assign(globalThis, { remoteWorktreeProbe: probe });
mountWorkbench(
  document.body,
  {
    assetBaseURL,
    backend,
    catalog,
    initialProjectId: projectId,
    compiler: { compile: async () => ({ js: '', css: '' }), dispose: () => undefined },
    remoteWorktree: source
  },
  mountEditor
);
