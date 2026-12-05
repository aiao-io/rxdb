import { EditorState, Transaction } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { createProjectCatalog, githubProjectInfo } from '../../workbench/catalog.js';
import type { WorkbenchEditorMount } from '../../workbench/editor.js';
import { createGitBackend } from '../../workbench/git-backend.js';
import { createRouterBackend } from '../../workbench/git/git-router-backend.js';
import { createGitHubApi } from '../../workbench/git/github/github-api.js';
import { createGitHubBackend } from '../../workbench/git/github/github-backend.js';
import { mountWorkbench } from '../../workbench/mount.js';
import type {
  WorkbenchRemoteBatch,
  WorkbenchRemoteSnapshot,
  WorkbenchRemoteSource
} from '../../workbench/remote-worktree.js';

const projectId = 'remote-probe';
const secondId = 'remote-probe-other';
const virtualProject = githubProjectInfo('fixture', 'virtual', 'main');
const entry = 'src/main.ts';
const assetBaseURL = '/browser-workbench-assets/';
const snapshotKey = 'remote-worktree-probe';
const local = createGitBackend(assetBaseURL);
const githubApi = createGitHubApi({ apiBase: `${location.origin}/github-fixture`, getToken: async () => null });
const backend = createRouterBackend({ local, github: createGitHubBackend({ api: githubApi }) });
const catalog = createProjectCatalog();
async function seed(id: string, name: string): Promise<void> {
  await backend.create(id, { [entry]: 'initial local' });
  await backend.stage(id, [entry]);
  await backend.commit(id, 'Seed browser fixture');
  await catalog.put({ id, name, template: 'vanilla', entry, updatedAt: Date.now() });
}
const existing = new Set((await catalog.list()).map(project => project.id));
if (!existing.has(projectId)) await seed(projectId, 'Remote fixture');
if (!existing.has(secondId)) await seed(secondId, 'Other remote fixture');
if (!existing.has(virtualProject.id)) await catalog.put(virtualProject);

const channels = new Map<string, MessageChannel>();
const slot = document.documentElement.dataset;
type ProbeResult = { elapsed: number | null; editor: string | undefined };
let editorChange: { value: string; at: number } | undefined;
const firstBatch = {
  sourceId: 'paired-remote-probe',
  cursor: 'snapshot-1',
  files: { [entry]: 'initial remote', 'src/from-remote.ts': 'added remotely' },
  removedPaths: []
};
const secondBatch = {
  sourceId: 'paired-other-probe',
  cursor: 'snapshot-other',
  files: { [entry]: 'other remote project', 'src/other-only.ts': 'only in other project' },
  removedPaths: []
};
function originalSnapshot(): WorkbenchRemoteSnapshot {
  const saved = sessionStorage.getItem(snapshotKey);
  return saved ? (JSON.parse(saved) as WorkbenchRemoteSnapshot) : firstBatch;
}
const source: WorkbenchRemoteSource = {
  async snapshot(id) {
    slot['requestedSnapshot'] = id;
    if (id === virtualProject.id) {
      return {
        sourceId: 'virtual-must-not-subscribe',
        cursor: 'forbidden-snapshot',
        files: { [entry]: 'unexpected overlay', 'src/forbidden.ts': 'must not enter GitHub' },
        removedPaths: []
      };
    }
    if (id === secondId) return secondBatch;
    if (id !== projectId) return null;
    return originalSnapshot();
  },
  watch(id, cursor, deliver, signal) {
    slot['watchCursor'] = cursor;
    slot['watchProject'] = id;
    slot['editorAtWatch'] = slot['editorText'];
    const channel = new MessageChannel();
    channels.set(id, channel);
    signal.addEventListener(
      'abort',
      () => {
        channels.delete(id);
        channel.port1.close();
        channel.port2.close();
        slot['stoppedProject'] = id;
      },
      { once: true }
    );
    channel.port1.onmessage = async ({ data }: MessageEvent<WorkbenchRemoteBatch>) => {
      const started = performance.now();
      const previous = editorChange;
      await deliver(data);
      const renderedAt =
        editorChange && editorChange !== previous && editorChange.value === data.files[entry] ?
          editorChange.at
        : undefined;
      const result: ProbeResult = {
        elapsed: renderedAt === undefined ? null : renderedAt - started,
        editor: slot['editorText']
      };
      channel.port1.postMessage(result);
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
          editorChange = { value, at: performance.now() };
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
function recordForReplay(event: WorkbenchRemoteBatch): void {
  const previous = originalSnapshot();
  const files = { ...previous.files, ...event.files };
  for (const path of event.removedPaths) delete files[path];
  sessionStorage.setItem(snapshotKey, JSON.stringify({ ...previous, cursor: event.cursor, files }));
}
const workbench = mountWorkbench(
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

const probe = {
  async mergeText(value: string): Promise<string | Uint8Array | undefined> {
    await workbench.session.applyExternalFiles({ [entry]: value }, []);
    return workbench.session.getSavedSnapshot().files[entry];
  },
  setDisconnectedChange(content: string, cursor: string): void {
    recordForReplay({ cursor, files: { [entry]: content }, removedPaths: [] });
  },
  change(event: WorkbenchRemoteBatch): Promise<ProbeResult> {
    const channel = channels.get(projectId);
    if (!channel) throw new Error('原项目尚未订阅远程变更');
    recordForReplay(event);
    const result = Promise.withResolvers<ProbeResult>();
    channel.port2.onmessage = ({ data }: MessageEvent<ProbeResult>) => result.resolve(data);
    channel.port2.postMessage(event);
    return result.promise;
  }
};
Object.assign(globalThis, { remoteWorktreeProbe: probe });
