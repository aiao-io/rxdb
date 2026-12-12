import { describe, expect, it, vi } from 'vitest';
import { createSavePreviewController } from './save-preview.js';
import { WorkbenchSession, type WorkbenchBackend, type WorkbenchFiles, type WorkbenchHeadProof } from './session.js';

function fixture() {
  let revision = '1';
  let files: WorkbenchFiles = { 'main.ts': 'console.log(1)' };
  const backend: WorkbenchBackend = {
    open: vi.fn(async projectId => ({ projectId, revision, files: { ...files } })),
    save: vi.fn<WorkbenchBackend['save']>(async (projectId, changes, expected, removedPaths = []) => {
      if (expected !== revision) throw new Error('文件已被其他标签修改');
      files = Object.fromEntries(
        Object.entries({ ...files, ...changes }).filter(([path]) => !removedPaths.includes(path))
      );
      revision = String(Number(revision) + 1);
      return { projectId, revision, files: { ...files } };
    }),
    status: vi.fn(async () => ({ branch: 'main', head: null, entries: [] })),
    stage: vi.fn(async () => undefined),
    unstage: vi.fn(async () => undefined),
    readDiff: vi.fn<WorkbenchBackend['readDiff']>(async (projectId, path, kind) => ({
      projectId,
      path,
      kind,
      base: { exists: true, binary: false, text: '', byteLength: 0 },
      modified: { exists: true, binary: false, text: '', byteLength: 0 }
    })),
    discardWorking: vi.fn(async projectId => ({ projectId, revision: '2', files: {} })),
    commit: vi.fn(async () => 'abc'),
    history: vi.fn(async () => []),
    restore: vi.fn(async projectId => ({ projectId, revision, files: { ...files } })),
    create: vi.fn(async (projectId, initial) => ({ projectId, revision, files: initial })),
    remove: vi.fn(async () => undefined),
    rename: vi.fn(async () => undefined),
    move: vi.fn(async () => undefined),
    exportArchive: vi.fn(async () => new Uint8Array()),
    importArchive: vi.fn(async () => undefined),
    dispose: vi.fn()
  };
  return { backend };
}

describe('WorkbenchSession', () => {
  it('草稿快照仅包含未保存文本，恢复不写入已保存文件或 Git', async () => {
    const { backend } = fixture();
    const original = new WorkbenchSession(backend);
    await original.open('first');
    original.edit('main.ts', 'draft');
    original.edit('new.ts', 'new draft');
    const drafts = original.getDrafts();
    expect(drafts).toEqual({
      'main.ts': { base: 'console.log(1)', content: 'draft' },
      'new.ts': { base: null, content: 'new draft' }
    });
    const restored = new WorkbenchSession(backend);
    await restored.open('first');
    expect(restored.restoreDrafts(drafts)).toEqual([]);
    expect(restored.state.files).toMatchObject({ 'main.ts': 'draft', 'new.ts': 'new draft' });
    expect(restored.getSavedSnapshot().files['main.ts']).toBe('console.log(1)');
    expect(restored.state.dirty).toBe(true);
    expect(backend.save).not.toHaveBeenCalled();
    expect(backend.stage).not.toHaveBeenCalled();
    restored.discard();
    expect(restored.getDrafts()).toEqual({});
  });

  it('从桌面打开文件前读取最新项目快照并保留编辑缓冲', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('note.ts', 'local draft');
    vi.mocked(backend.open).mockResolvedValueOnce({
      projectId: 'first',
      revision: '2',
      files: { 'main.ts': 'pulled' }
    });
    await session.refreshSaved('first', new AbortController().signal);
    expect(session.state.files).toEqual({ 'main.ts': 'pulled', 'note.ts': 'local draft' });
    expect(session.state.revision).toBe('2');
    expect(session.state.dirty).toBe(true);
    expect(backend.save).not.toHaveBeenCalled();
  });

  it('恢复草稿时保留外部文件版本，并报告基线变化', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    expect(session.restoreDrafts({ 'main.ts': { base: 'old', content: 'recovered' } })).toEqual(['main.ts']);
    expect(session.state.files['main.ts']).toBe('recovered');
    expect(session.getSavedSnapshot().files['main.ts']).toBe('console.log(1)');
  });

  it('非法草稿路径和目录冲突原子拒绝，不破坏当前文件', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    expect(() => session.restoreDrafts({ '../escape.ts': { base: null, content: 'bad' } })).toThrow();
    expect(() => session.restoreDrafts({ 'main.ts/nested.ts': { base: null, content: 'bad' } })).toThrow();
    expect(session.state.files['main.ts']).toBe('console.log(1)');
    expect(session.state.dirty).toBe(false);
  });

  it('保存指定文件后仅清理该文件草稿', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'saved');
    session.edit('other.ts', 'still draft');
    await session.save(['main.ts']);
    expect(session.getDrafts()).toEqual({ 'other.ts': { base: null, content: 'still draft' } });
  });

  it('同组预览替换旧预览，双击固定和编辑固定后继续保留', async () => {
    const { backend } = fixture();
    vi.mocked(backend.open).mockResolvedValueOnce({
      projectId: 'first',
      revision: '1',
      files: { 'a.ts': 'a', 'b.ts': 'b', 'c.ts': 'c' }
    });
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.restoreTabs([], null);
    session.select('a.ts', { preview: true });
    session.select('b.ts', { preview: true, replacePreview: 'a.ts' });
    expect(session.state.tabs).toEqual(['b.ts']);
    expect(session.state.previewTabs).toEqual(['b.ts']);
    session.select('b.ts');
    session.select('a.ts', { preview: true });
    session.edit('a.ts', 'edited');
    session.select('c.ts', { preview: true, replacePreview: 'a.ts' });
    expect(session.state.tabs).toEqual(['b.ts', 'a.ts', 'c.ts']);
    expect(session.state.previewTabs).toEqual(['c.ts']);
  });

  it('不同组的预览互不替换，重开已固定标签不会变成预览', async () => {
    const { backend } = fixture();
    vi.mocked(backend.open).mockResolvedValueOnce({
      projectId: 'first',
      revision: '1',
      files: { 'a.ts': 'a', 'b.ts': 'b', 'c.ts': 'c' }
    });
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.select('b.ts', { preview: true });
    session.select('c.ts', { preview: true });
    expect(session.state.previewTabs).toEqual(['b.ts', 'c.ts']);
    session.select('a.ts', { preview: true, replacePreview: 'b.ts' });
    expect(session.state.tabs).toEqual(['a.ts', 'b.ts', 'c.ts']);
    expect(session.state.previewTabs).toEqual(['b.ts', 'c.ts']);
    session.closeTab('b.ts');
    expect(session.state.previewTabs).toEqual(['c.ts']);
  });

  it('已保存快照排除编辑缓冲，并隔离返回的二进制内容', async () => {
    const { backend } = fixture();
    vi.mocked(backend.open).mockResolvedValueOnce({
      projectId: 'first',
      revision: '1',
      files: { 'main.ts': 'saved', 'asset.bin': new Uint8Array([1]) }
    });
    const session = new WorkbenchSession(backend);
    expect(() => session.getSavedSnapshot()).toThrow('项目');
    await session.open('first');
    session.edit('main.ts', 'draft');
    const snapshot = session.getSavedSnapshot();
    expect(snapshot.files['main.ts']).toBe('saved');
    (snapshot.files['asset.bin'] as Uint8Array)[0] = 9;
    expect(session.getSavedSnapshot().files['asset.bin']).toEqual(new Uint8Array([1]));
  });

  it('外部文件变更原子回写，并保留修改或删除路径上的未保存缓冲', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'draft');
    await session.applyExternalFiles({ 'asset.bin': new Uint8Array([0, 255]) }, ['main.ts']);
    expect(backend.save).toHaveBeenCalledWith('first', { 'asset.bin': new Uint8Array([0, 255]) }, '1', ['main.ts']);
    expect(session.state.files).toEqual({ 'main.ts': 'draft', 'asset.bin': new Uint8Array([0, 255]) });
    expect(session.state.tabs).toEqual(['main.ts']);
    expect(session.state.dirty).toBe(true);
    expect(session.getSavedSnapshot().files).toEqual({ 'asset.bin': new Uint8Array([0, 255]) });
  });

  it.each<{ draftPath: string; changes: WorkbenchFiles; removed: readonly string[] }>([
    { draftPath: 'main.ts', changes: { 'main.ts/child.ts': 'external' }, removed: ['main.ts'] },
    { draftPath: 'new/child.ts', changes: { new: 'external' }, removed: [] }
  ])('外部路径结构与草稿冲突时在写入前拒绝并保留两端内容：$draftPath', async ({ draftPath, changes, removed }) => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit(draftPath, 'draft');
    const snapshot = session.getSavedSnapshot();
    const buffers = session.state.files;

    await expect(session.applyExternalFiles(changes, removed)).rejects.toMatchObject({ code: 'path_collision' });

    expect(backend.save).not.toHaveBeenCalled();
    expect(session.getSavedSnapshot()).toEqual(snapshot);
    expect(session.state.files).toEqual(buffers);
    expect(session.state.files[draftPath]).toBe('draft');
    expect(session.state.dirty).toBe(true);
    session.discard();
    await session.applyExternalFiles(changes, removed);
    expect(session.state.files).toMatchObject(changes);
    expect(session.state.dirty).toBe(false);
  });

  it('外部修改相同路径仍保留草稿，已保存快照接受外部内容', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'draft');

    await session.applyExternalFiles({ 'main.ts': 'external' }, []);

    expect(session.state.files['main.ts']).toBe('draft');
    expect(session.getSavedSnapshot().files['main.ts']).toBe('external');
    expect(session.state.dirty).toBe(true);
  });

  it('远程回显将冲突留给用户裁决，其它路径仍用最新 revision 写入', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'draft');
    const options = { mode: 'adjudicate', projectId: 'first', sourceId: 'paired' } as const;

    await session.applyExternalFiles({ 'main.ts': 'remote', 'other.ts': 'new' }, [], options);

    expect(session.state.remoteConflicts.get('main.ts')).toBe('remote');
    expect(session.state.files).toEqual({ 'main.ts': 'draft', 'other.ts': 'new' });
    expect(session.getSavedSnapshot().files['main.ts']).toBe('console.log(1)');
    expect(backend.save).toHaveBeenCalledExactlyOnceWith('first', { 'other.ts': 'new' }, '1', []);

    await session.applyExternalFiles({ 'main.ts': 'latest' }, [], options);
    expect(session.state.remoteConflicts.get('main.ts')).toBe('latest');
    await session.resolveRemoteConflict('main.ts', 'accept-remote');

    expect(backend.save).toHaveBeenLastCalledWith('first', { 'main.ts': 'latest' }, '2', []);
    expect(session.state.remoteConflicts.size).toBe(0);
    expect(session.state.files['main.ts']).toBe('latest');
    expect(session.state.tabs).toEqual(['main.ts']);
    expect(session.state.dirty).toBe(false);
  });

  it('远程删除冲突允许保留双方，本地稿和远程删除候选都不变', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'draft');
    await session.applyExternalFiles({}, ['main.ts'], { mode: 'adjudicate', projectId: 'first', sourceId: 'paired' });

    await session.resolveRemoteConflict('main.ts', 'keep-both');

    expect(session.state.remoteConflicts.get('main.ts')).toBeNull();
    expect(session.state.activePath).toBe('main.ts');
    expect(session.state.files['main.ts']).toBe('draft');
    expect(session.getSavedSnapshot().files['main.ts']).toBe('console.log(1)');
    expect(backend.save).not.toHaveBeenCalled();

    await session.resolveRemoteConflict('main.ts', 'accept-remote');
    expect(backend.save).toHaveBeenCalledExactlyOnceWith('first', {}, '1', ['main.ts']);
    expect(session.state.remoteConflicts.size).toBe(0);
    expect(session.state.files).toEqual({});
    expect(session.state.tabs).toEqual([]);
  });

  it('Git 已有的本地工作树改动进入裁决，上一批远程写入可继续前进', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    const options = { mode: 'adjudicate', projectId: 'first', sourceId: 'paired' } as const;
    const main = { path: 'main.ts', index: ' ', worktree: 'M' };
    vi.mocked(backend.status).mockResolvedValue({ branch: 'main', head: 'head', entries: [main] });

    await session.applyExternalFiles({ 'main.ts': 'remote', 'other.ts': 'remote-1' }, [], options);
    expect(session.state.remoteConflicts.get('main.ts')).toBe('remote');
    expect(session.getSavedSnapshot().files['main.ts']).toBe('console.log(1)');
    vi.mocked(backend.status).mockResolvedValue({
      branch: 'main',
      head: 'head',
      entries: [main, { path: 'other.ts', index: '?', worktree: '?' }]
    });
    await session.applyExternalFiles({ 'other.ts': 'remote-2' }, [], options);
    expect(session.state.files['other.ts']).toBe('remote-2');
    expect(session.state.remoteConflicts.has('other.ts')).toBe(false);

    session.edit('other.ts', 'local save');
    await session.save(['other.ts']);
    await session.applyExternalFiles({ 'other.ts': 'remote-3' }, [], options);
    expect(session.state.remoteConflicts.get('other.ts')).toBe('remote-3');
    expect(session.state.files['other.ts']).toBe('local save');
  });

  it('相同配对和本地修订重开后继续更新远程写入和删除，记录不含文件正文', async () => {
    const { backend } = fixture();
    const options = { mode: 'adjudicate', projectId: 'first', sourceId: 'paired' } as const;
    const session = new WorkbenchSession(backend);
    await session.open('first');
    await session.applyExternalFiles({ 'remote.ts': 'remote-1' }, ['main.ts'], options);
    const recorded = session.getRemoteWrites();
    expect(recorded).toEqual({ sourceId: 'paired', revision: '2', paths: ['main.ts', 'remote.ts'] });
    vi.mocked(backend.status).mockResolvedValue({
      branch: 'main',
      head: 'head',
      entries: [
        { path: 'main.ts', index: ' ', worktree: 'D' },
        { path: 'remote.ts', index: '?', worktree: '?' }
      ]
    });

    const reopened = new WorkbenchSession(backend);
    await reopened.open('first');
    reopened.restoreRemoteWrites(recorded!);
    await reopened.applyExternalFiles({ 'main.ts': 'restored remotely', 'remote.ts': 'remote-2' }, [], options);
    expect(reopened.state.remoteConflicts.size).toBe(0);
    expect(reopened.state.files).toEqual({ 'main.ts': 'restored remotely', 'remote.ts': 'remote-2' });
    expect(reopened.getRemoteWrites()).toEqual({ ...recorded, revision: '3' });
  });

  it('只有匹配仓库身份与已提交文件摘要才清理回显，保留本地草稿与其他远程版本', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    const source = { sourceId: 'paired', origin: 'https://github.com/a/b', branch: 'main' };
    await session.applyExternalFiles({ 'image.bin': Uint8Array.of(0, 255), 'wait.ts': 'wait' }, ['main.ts'], {
      mode: 'adjudicate',
      projectId: 'first',
      sourceId: source.sourceId
    });
    session.edit('draft.ts', 'local unsaved');
    const blob = '06eb7d6a69ee19e5fbdf749018d3d2abfa04bcbd1365db312eb86dc7169389b8';
    const proof: WorkbenchHeadProof = {
      origin: source.origin,
      branch: source.branch,
      head: '2'.repeat(40),
      revision: '2',
      blobs: { 'image.bin': blob, 'main.ts': null, 'wait.ts': '0'.repeat(64) }
    };
    backend.readHead = vi
      .fn<NonNullable<WorkbenchBackend['readHead']>>()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ ...proof, branch: 'other' })
      .mockResolvedValueOnce({ ...proof, origin: 'https://github.com/a/other' })
      .mockResolvedValueOnce({ ...proof, revision: 'incorrect' })
      .mockResolvedValueOnce(proof);
    for (let check = 0; check < 4; check++) {
      expect(await session.reconcileRemoteWrites('first', source)).toBe(false);
      expect(session.getRemoteWrites()?.paths).toEqual(['image.bin', 'main.ts', 'wait.ts']);
    }
    expect(await session.reconcileRemoteWrites('first', source)).toBe(true);
    expect(backend.readHead).toHaveBeenCalledWith('first', ['image.bin', 'main.ts', 'wait.ts']);
    expect(session.getRemoteWrites()?.paths).toEqual(['wait.ts']);
    expect(session.state.files).toEqual({
      'image.bin': Uint8Array.of(0, 255),
      'wait.ts': 'wait',
      'draft.ts': 'local unsaved'
    });
    expect(session.getDrafts()['draft.ts']?.content).toBe('local unsaved');
    expect(backend.save).toHaveBeenCalledTimes(1);
  });

  it('配对中止或远程批次换新后，不消费旧 HEAD 核对响应', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    const source = { sourceId: 'paired', origin: 'https://github.com/a/b', branch: 'main' };
    const options = { mode: 'adjudicate', projectId: 'first', sourceId: source.sourceId } as const;
    await session.applyExternalFiles({}, ['main.ts'], options);
    const proof = Promise.withResolvers<WorkbenchHeadProof>();
    const reading = Promise.withResolvers<void>();
    backend.readHead = vi.fn(() => {
      reading.resolve();
      return proof.promise;
    });
    const abort = new AbortController();
    const checking = session.reconcileRemoteWrites('first', source, abort.signal);
    await reading.promise;
    abort.abort();
    await session.applyExternalFiles({ 'main.ts': 'newer remote' }, [], options);
    proof.resolve({ ...source, head: '2'.repeat(40), revision: '2', blobs: { 'main.ts': null } });
    expect(await checking).toBe(false);
    expect(session.getRemoteWrites()?.paths).toEqual(['main.ts']);
    expect(session.state.files['main.ts']).toBe('newer remote');
  });

  it.each(['other-source', 'staged', 'stale-revision'] as const)(
    '重开后遇到 %s 不允许远程覆盖文件',
    async condition => {
      const { backend } = fixture();
      const options = { mode: 'adjudicate', projectId: 'first', sourceId: 'paired' } as const;
      const session = new WorkbenchSession(backend);
      await session.open('first');
      await session.applyExternalFiles({ 'main.ts': 'remote-1' }, [], options);
      const recorded = session.getRemoteWrites();
      if (condition === 'stale-revision') {
        session.edit('main.ts', 'saved elsewhere');
        await session.save();
        expect(session.getRemoteWrites()).toBeUndefined();
      }
      vi.mocked(backend.status).mockResolvedValue({
        branch: 'main',
        head: 'head',
        entries: [{ path: 'main.ts', index: condition === 'staged' ? 'M' : ' ', worktree: 'M' }]
      });

      const reopened = new WorkbenchSession(backend);
      await reopened.open('first');
      reopened.restoreRemoteWrites(recorded!);
      await reopened.applyExternalFiles({ 'main.ts': 'remote-2' }, [], {
        ...options,
        sourceId: condition === 'other-source' ? 'replacement-pair' : options.sourceId
      });
      expect(reopened.state.remoteConflicts.get('main.ts')).toBe('remote-2');
      expect(reopened.state.files['main.ts']).toBe(condition === 'stale-revision' ? 'saved elsewhere' : 'remote-1');
    }
  );

  it('保存本地草稿后重复推送仍保留远程候选，不覆盖刚保存的文件', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'local');
    const options = { mode: 'adjudicate', projectId: 'first', sourceId: 'paired' } as const;
    await session.applyExternalFiles({ 'main.ts': 'remote' }, [], options);

    await session.resolveRemoteConflict('main.ts', 'save-local');
    await session.applyExternalFiles({ 'main.ts': 'remote' }, [], options);

    expect(backend.save).toHaveBeenCalledExactlyOnceWith('first', { 'main.ts': 'local' }, '1');
    expect(session.getSavedSnapshot().files['main.ts']).toBe('local');
    expect(session.state.remoteConflicts.get('main.ts')).toBe('remote');
    expect(session.state.dirty).toBe(false);
  });

  it('项目切换尚未拿到快照时也不向原项目写入远程事件', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    const next = Promise.withResolvers<Awaited<ReturnType<WorkbenchBackend['open']>>>();
    vi.mocked(backend.open).mockReturnValueOnce(next.promise);
    const switching = session.open('second');

    await session.applyExternalFiles({ 'late.ts': 'old' }, [], {
      mode: 'adjudicate',
      projectId: 'first',
      sourceId: 'paired'
    });
    next.resolve({ projectId: 'second', revision: '2', files: {} });
    await switching;

    expect(backend.save).not.toHaveBeenCalled();
    expect(session.state.files).toEqual({});
  });

  it('已取消的订阅不会在等待本地保存后写入同一个项目', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    const controller = new AbortController();
    const save = vi.mocked(backend.save).getMockImplementation()!;
    const finish = Promise.withResolvers<void>();
    vi.mocked(backend.save).mockImplementationOnce(async (...args) => {
      await finish.promise;
      return save(...args);
    });
    session.edit('main.ts', 'local');
    const saving = session.save();
    const queued = session.applyExternalFiles({ 'late.ts': 'old' }, [], {
      mode: 'adjudicate',
      projectId: 'first',
      sourceId: 'paired',
      signal: controller.signal
    });
    controller.abort();
    finish.resolve();
    await Promise.all([saving, queued]);

    expect(backend.save).toHaveBeenCalledOnce();
    expect(session.state.files).toEqual({ 'main.ts': 'local' });
  });

  it('采纳远程候选保留确认后新键入的草稿', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'first draft');
    await session.applyExternalFiles({ 'main.ts': 'remote' }, [], {
      mode: 'adjudicate',
      projectId: 'first',
      sourceId: 'paired'
    });
    const save = vi.mocked(backend.save).getMockImplementation()!;
    const writeStarted = Promise.withResolvers<void>();
    const finish = Promise.withResolvers<void>();
    vi.mocked(backend.save).mockImplementationOnce(async (...args) => {
      writeStarted.resolve();
      await finish.promise;
      return save(...args);
    });
    const accepting = session.resolveRemoteConflict('main.ts', 'accept-remote');
    await writeStarted.promise;
    session.edit('main.ts', 'newer draft');
    finish.resolve();
    await accepting;

    expect(session.state.files['main.ts']).toBe('newer draft');
    expect(session.getSavedSnapshot().files['main.ts']).toBe('remote');
    expect(session.state.dirty).toBe(true);
  });

  it('切换项目清除旧项目的远程裁决，拒收迟到及已排队的旧项目事件', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'draft');
    const options = { mode: 'adjudicate', projectId: 'first', sourceId: 'paired' } as const;
    await session.applyExternalFiles({ 'main.ts': 'remote' }, [], options);
    session.discard();

    const queued = session.applyExternalFiles({ 'queued.ts': 'old' }, [], options);
    await session.open('second');
    await queued;
    await session.applyExternalFiles({ 'late.ts': 'old' }, [], options);

    expect(session.state.remoteConflicts.size).toBe(0);
    expect(session.state.files).toEqual({ 'main.ts': 'console.log(1)' });
    expect(backend.save).not.toHaveBeenCalled();
  });

  it('外部删除已保存文件移除对应标签，并使旧编译结果失效', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    let finish!: (value: { js: string; css: string }) => void;
    const compile = session.runSaved(
      () =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    await session.applyExternalFiles({}, ['main.ts']);
    finish({ js: 'stale', css: '' });
    await compile;
    expect(session.state.files).toEqual({});
    expect(session.state.tabs).toEqual([]);
    expect(session.state.activePath).toBeNull();
    expect(session.state.preview).toBeNull();
  });

  it('外部变更等待在途保存，连续外部回写与后续保存依序使用最新revision', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'saved next');
    let finish!: () => void;
    const save = vi.mocked(backend.save).getMockImplementation()!;
    vi.mocked(backend.save).mockImplementationOnce(async (...args) => {
      await new Promise<void>(resolve => {
        finish = resolve;
      });
      return save(...args);
    });
    const saving = session.save();
    const first = session.applyExternalFiles({ 'a.ts': 'a' }, []);
    const second = session.applyExternalFiles({ 'b.ts': 'b' }, []);
    const finalSave = session.save();
    expect(backend.save).toHaveBeenCalledTimes(1);
    finish();
    await Promise.all([saving, first, second, finalSave]);
    expect(backend.save).toHaveBeenNthCalledWith(2, 'first', { 'a.ts': 'a' }, '2', []);
    expect(backend.save).toHaveBeenNthCalledWith(3, 'first', { 'b.ts': 'b' }, '3', []);
    expect(session.state.revision).toBe('4');
    expect(session.state.files).toMatchObject({ 'a.ts': 'a', 'b.ts': 'b', 'main.ts': 'saved next' });
    expect(session.state.dirty).toBe(false);
  });

  it('项目切换忽略迟到外部回执，也不执行旧项目排队的变更', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    let finish!: (value: Awaited<ReturnType<WorkbenchBackend['save']>>) => void;
    vi.mocked(backend.save).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    const pending = session.applyExternalFiles({ 'old.ts': 'old' }, []);
    const queued = session.applyExternalFiles({ 'queued.ts': 'old' }, []);
    await vi.waitFor(() => expect(backend.save).toHaveBeenCalledOnce());
    await session.open('second');
    finish({ projectId: 'first', revision: '2', files: { 'old.ts': 'old' } });
    await Promise.all([pending, queued]);
    expect(backend.save).toHaveBeenCalledOnce();
    expect(session.state.projectId).toBe('second');
    expect(session.state.files).toEqual({ 'main.ts': 'console.log(1)' });
  });

  it('外部回写失败保留缓冲与revision，后续回写可以继续', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'draft');
    vi.mocked(backend.save).mockRejectedValueOnce(new Error('quota'));
    await expect(session.applyExternalFiles({}, ['main.ts'])).rejects.toThrow('quota');
    expect(session.state.revision).toBe('1');
    expect(session.state.files['main.ts']).toBe('draft');
    await session.applyExternalFiles({ 'external.ts': 'next' }, []);
    expect(session.state.files['external.ts']).toBe('next');
    expect(session.state.dirty).toBe(true);
  });
  it('保存失败保留缓冲，不把失败 revision 标成已保存', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'changed');
    vi.mocked(backend.save).mockRejectedValueOnce(new Error('quota exceeded'));
    await expect(session.save()).rejects.toThrow('quota exceeded');
    expect(session.state.files['main.ts']).toBe('changed');
    expect(session.state.dirty).toBe(true);
    expect(session.state.revision).toBe('1');
  });

  it('restoreTabs 过滤不存在路径并恢复活动文件', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    expect(() => session.restoreTabs(['main.ts'], null)).not.toThrow();
    expect(session.state.tabs).toEqual(['main.ts']);
    expect(session.state.activePath).toBe('main.ts');
    session.restoreTabs(['missing.ts', 'main.ts'], 'missing.ts');
    expect(session.state.tabs).toEqual(['main.ts']);
    expect(session.state.activePath).toBe('main.ts');
    expect(() => session.restoreTabs([], null)).not.toThrow();
    expect(session.state.tabs).toEqual([]);
    expect(session.state.activePath).toBeNull();
    session.dispose();
  });

  it('保存回执不覆盖保存期间的新输入', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'second');
    let finish!: (value: Awaited<ReturnType<WorkbenchBackend['save']>>) => void;
    vi.mocked(backend.save).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    const pending = session.save();
    session.edit('main.ts', 'third');
    finish({ projectId: 'first', revision: '2', files: { 'main.ts': 'second' } });
    await pending;
    expect(session.state.files['main.ts']).toBe('third');
    expect(session.state.dirty).toBe(true);
    expect(session.state.revision).toBe('2');
  });

  it('项目切换丢弃迟到的读取结果', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    let finish!: (value: Awaited<ReturnType<WorkbenchBackend['open']>>) => void;
    vi.mocked(backend.open).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    const previous = session.open('first');
    await session.open('second');
    finish({ projectId: 'first', revision: '1', files: { 'old.ts': 'old' } });
    await previous;
    expect(session.state.projectId).toBe('second');
    expect(session.state.files['old.ts']).toBeUndefined();
  });

  it('运行先保存，并拒绝迟到的旧编译结果', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'second');
    let finish!: (value: { js: string; css: string }) => void;
    const compile = vi.fn(
      () =>
        new Promise<{ js: string; css: string }>(resolve => {
          finish = resolve;
        })
    );
    const pending = session.run(compile);
    await vi.waitFor(() => expect(compile).toHaveBeenCalled());
    expect(backend.save).toHaveBeenCalled();
    await session.open('second');
    finish({ js: 'old', css: '' });
    await pending;
    expect(session.state.preview).toBeNull();
  });

  it('切换项目和历史恢复不会静默丢弃缓冲', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'unsaved');
    await expect(session.open('second')).rejects.toThrow('未保存');
    await expect(session.restore('abc')).rejects.toThrow('未保存');
    expect(backend.restore).not.toHaveBeenCalled();
  });

  it('关闭会话释放后端并停止派发', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    const listener = vi.fn();
    const release = session.subscribe(listener);
    await session.open('first');
    release();
    const count = listener.mock.calls.length;
    session.dispose();
    expect(backend.dispose).toHaveBeenCalledOnce();
    expect(listener).toHaveBeenCalledTimes(count);
    expect(() => session.edit('main.ts', 'x')).toThrow('已关闭');
  });

  it('创建、编辑、撤销缓冲与标签切换保持保存状态', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.create('new', { 'main.ts': 'first', 'data.bin': new Uint8Array([255]) });
    expect(session.state.tabs).toEqual(['main.ts']);
    session.select('data.bin');
    session.closeTab('data.bin');
    expect(session.state.activePath).toBe('main.ts');
    session.edit('main.ts', 'second');
    session.discard();
    expect(session.state.files['main.ts']).toBe('first');
    expect(session.state.dirty).toBe(false);
    await session.save();
    expect(backend.save).not.toHaveBeenCalled();
    session.closeTab('main.ts');
    expect(session.state.activePath).toBeNull();
    expect(() => session.select('missing')).toThrow('文件不存在');
  });

  it('干净状态允许重命名、删除和恢复，并刷新文件与预览', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    await session.rename('main.ts', 'renamed.ts');
    expect(backend.rename).toHaveBeenCalledWith('first', 'main.ts', 'renamed.ts');
    await session.remove('main.ts');
    expect(backend.remove).toHaveBeenCalledWith('first', 'main.ts');
    await session.run(async () => ({ js: 'compiled', css: '' }));
    expect(session.state.preview?.js).toBe('compiled');
    await session.restore('commit');
    expect(session.state.revision).toBe('1');
    expect(session.state.preview).toBeNull();
    session.dispose();
    session.dispose();
    expect(backend.dispose).toHaveBeenCalledOnce();
  });

  it('打开和编译失败可观测，编译失败保留上次成功预览', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    vi.mocked(backend.open).mockRejectedValueOnce(new Error('open failed'));
    await expect(session.open('first')).rejects.toThrow('open failed');
    expect(session.state.error).toBe('open failed');
    expect(session.state.busy).toBe(false);
    await session.open('first');
    await session.run(async () => ({ js: 'previous', css: '' }));
    await expect(
      session.run(async () => {
        throw new Error('compile failed');
      })
    ).rejects.toThrow('compile failed');
    expect(session.state.preview?.js).toBe('previous');
    expect(session.state.error).toBe('compile failed');
    expect(session.state.busy).toBe(false);
  });

  it('保存合并重复请求，保存期间继续输入时拒绝运行', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'second');
    let finish!: (value: Awaited<ReturnType<WorkbenchBackend['save']>>) => void;
    vi.mocked(backend.save).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    const save = session.save();
    expect(session.save()).toBe(save);
    const run = session.run(vi.fn());
    session.edit('main.ts', 'third');
    finish({ projectId: 'first', revision: '2', files: { 'main.ts': 'second' } });
    await save;
    await expect(run).rejects.toThrow('保存期间内容发生变化');
    expect(session.state.files['main.ts']).toBe('third');
  });

  it('未打开项目与已关闭会话拒绝操作，空项目不创建活动标签', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await expect(session.run(vi.fn())).rejects.toThrow('请先打开项目');
    await session.create('empty', {});
    expect(session.state.activePath).toBeNull();
    expect(session.state.tabs).toEqual([]);
    session.dispose();
    expect(() => session.subscribe(vi.fn())).toThrow('已关闭');
  });

  it('比较二进制快照内容，编辑其他文本不会把相同字节误标脏', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.create('binary', { 'main.ts': 'one', 'asset.bin': new Uint8Array([0, 255]) });
    session.edit('main.ts', 'two');
    vi.mocked(backend.save).mockResolvedValueOnce({
      projectId: 'binary',
      revision: '2',
      files: { 'main.ts': 'two', 'asset.bin': new Uint8Array([0, 255]) }
    });
    await session.save();
    expect(session.state.dirty).toBe(false);
    session.edit('new.ts', 'new');
    expect(session.state.dirty).toBe(true);
    session.discard();
    expect(session.state.files['new.ts']).toBeUndefined();
  });

  it('已关闭会话忽略迟到的保存回执和编译结果', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'pending');
    let finish!: (value: Awaited<ReturnType<WorkbenchBackend['save']>>) => void;
    vi.mocked(backend.save).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    const pending = session.save();
    session.dispose();
    finish({ projectId: 'first', revision: '2', files: { 'main.ts': 'pending' } });
    await pending;
    expect(session.state.revision).toBe('1');
  });

  it.each(['.git/config', '../other.txt', 'MAIN.ts', 'main.ts/nested.ts'])(
    '在编辑缓冲入口拒绝非法或冲突路径 %s',
    async path => {
      const { backend } = fixture();
      const session = new WorkbenchSession(backend);
      await session.open('first');
      expect(() => session.edit(path, 'invalid')).toThrow();
      expect(session.state.files).toEqual({ 'main.ts': 'console.log(1)' });
      expect(session.state.dirty).toBe(false);
    }
  );

  it.each(['create', 'restore', 'remove', 'rename', 'move'] as const)(
    '%s 的迟到结果不能覆盖新项目',
    async operation => {
      const { backend } = fixture();
      const session = new WorkbenchSession(backend);
      await session.open('first');
      let finish!: () => void;
      const snapshot = {
        projectId: operation === 'create' ? 'created' : 'first',
        revision: '2',
        files: { 'main.ts': 'late result' }
      };
      if (operation === 'create' || operation === 'restore')
        vi.mocked(backend[operation]).mockImplementationOnce(
          () =>
            new Promise(resolve => {
              finish = () => resolve(snapshot);
            })
        );
      else
        vi.mocked(backend[operation]).mockImplementationOnce(
          () =>
            new Promise<void>(resolve => {
              finish = resolve;
            })
        );
      const pending =
        operation === 'create' ? session.create('created', {})
        : operation === 'restore' ? session.restore('abc')
        : operation === 'remove' ? session.remove('main.ts')
        : operation === 'move' ? session.move('main.ts', 'moved.ts')
        : session.rename('main.ts', 'renamed.ts');
      await session.open('second');
      finish();
      await pending;
      expect(session.state.projectId).toBe('second');
      expect(session.state.files['main.ts']).toBe('console.log(1)');
    }
  );

  it.each(['open', 'create', 'restore', 'remove', 'rename', 'move'] as const)(
    '%s 等待期间的新输入不能被快照替换清除',
    async operation => {
      const { backend } = fixture();
      const session = new WorkbenchSession(backend);
      await session.open('first');
      let finish!: () => void;
      const snapshot = { projectId: 'first', revision: '2', files: { 'main.ts': 'backend result' } };
      if (operation === 'open' || operation === 'create' || operation === 'restore')
        vi.mocked(backend[operation]).mockImplementationOnce(
          () =>
            new Promise(resolve => {
              finish = () => resolve(snapshot);
            })
        );
      else
        vi.mocked(backend[operation]).mockImplementationOnce(
          () =>
            new Promise<void>(resolve => {
              finish = resolve;
            })
        );
      const pending =
        operation === 'open' ? session.open('second')
        : operation === 'create' ? session.create('created', {})
        : operation === 'restore' ? session.restore('abc')
        : operation === 'remove' ? session.remove('main.ts')
        : operation === 'move' ? session.move('main.ts', 'moved.ts')
        : session.rename('main.ts', 'renamed.ts');
      session.edit('main.ts', 'typed while waiting');
      finish();
      await expect(pending).rejects.toThrow('操作期间内容发生变化');
      expect(session.state.files['main.ts']).toBe('typed while waiting');
      expect(session.state.dirty).toBe(true);
      expect(session.state.busy).toBe(false);
    }
  );

  it('关闭之后迟到的新建结果不再修改会话', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    let finish!: (snapshot: Awaited<ReturnType<WorkbenchBackend['create']>>) => void;
    vi.mocked(backend.create).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    const pending = session.create('created', {});
    session.dispose();
    finish({ projectId: 'created', revision: '2', files: {} });
    await pending;
    expect(session.state.projectId).toBe('first');
  });

  it('保存完成不会把仍在编译的会话提前标为闲置', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    let finish!: (compilation: { js: string; css: string }) => void;
    const compile = vi.fn(
      () =>
        new Promise<{ js: string; css: string }>(resolve => {
          finish = resolve;
        })
    );
    const pending = session.run(compile);
    await vi.waitFor(() => expect(compile).toHaveBeenCalledOnce());
    session.edit('main.ts', 'next revision');
    await session.save();
    expect(session.state.busy).toBe(true);
    finish({ js: 'compiled', css: '' });
    await pending;
    expect(session.state.busy).toBe(false);
  });

  it('新项目的保存不会复用旧项目未完成的保存 Promise', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    session.edit('main.ts', 'old pending');
    let finish!: (snapshot: Awaited<ReturnType<WorkbenchBackend['save']>>) => void;
    vi.mocked(backend.save).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    const oldSave = session.save();
    session.discard();
    await session.open('second');
    session.edit('main.ts', 'new project');
    const newSave = session.save();
    expect(newSave).not.toBe(oldSave);
    await newSave;
    finish({ projectId: 'first', revision: '2', files: { 'main.ts': 'old pending' } });
    await oldSave;
    expect(session.state.projectId).toBe('second');
    expect(session.state.files['main.ts']).toBe('new project');
    expect(session.state.dirty).toBe(false);
  });

  it('切换项目后取消旧编译，不把取消错误或忙状态带到新项目', async () => {
    const { backend } = fixture();
    const session = new WorkbenchSession(backend);
    await session.open('first');
    let cancel!: (cause: Error) => void;
    const compile = vi.fn(
      () =>
        new Promise<{ js: string; css: string }>((_, reject) => {
          cancel = reject;
        })
    );
    const pending = session.run(compile);
    await vi.waitFor(() => expect(compile).toHaveBeenCalledOnce());
    await session.open('second');
    cancel(new DOMException('编译已取消', 'AbortError'));
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    expect(session.state.projectId).toBe('second');
    expect(session.state.error).toBeNull();
    expect(session.state.preview).toBeNull();
    expect(session.state.busy).toBe(false);
  });
});

it('应用丢弃回执仅替换指定文件，保留其他未保存缓冲', async () => {
  const { backend } = fixture();
  const session = new WorkbenchSession(backend);
  await session.open('first');
  session.edit('main.ts', 'discard this');
  session.edit('notes.ts', 'keep this buffer');
  const restored = await backend.save('first', { 'main.ts': 'HEAD restored' }, '1');
  session.applySavedSnapshot(restored, ['main.ts']);
  expect(session.state.files['main.ts']).toBe('HEAD restored');
  expect(session.state.files['notes.ts']).toBe('keep this buffer');
  expect(session.state.revision).toBe('2');
  expect(session.state.dirty).toBe(true);
  expect(session.isModified('main.ts')).toBe(false);
  expect(session.isModified('notes.ts')).toBe(true);
  await session.save();
  expect(backend.save).toHaveBeenCalledWith('first', expect.objectContaining({ 'notes.ts': 'keep this buffer' }), '2');
});

it('丢弃删除的文件会关闭其标签，跨项目回执拒绝写入', async () => {
  const { backend } = fixture();
  const session = new WorkbenchSession(backend);
  await session.open('first');
  session.edit('new.ts', 'new');
  session.select('new.ts');
  session.applySavedSnapshot({ projectId: 'first', revision: '2', files: { 'main.ts': 'initial' } }, ['new.ts']);
  expect(session.state.files['new.ts']).toBeUndefined();
  expect(session.state.tabs).not.toContain('new.ts');
  expect(() => session.applySavedSnapshot({ projectId: 'foreign', revision: '9', files: {} }, [])).toThrow('项目');
  expect(session.state.projectId).toBe('first');
});

it('取消当前运行保留成功预览，迟到结果和 AbortError 均不覆盖它', async () => {
  const { backend } = fixture();
  const session = new WorkbenchSession(backend);
  await session.open('first');
  await session.run(async () => ({ js: 'previous', css: '' }));
  const previous = session.state.preview;
  const compilation = Promise.withResolvers<{ js: string; css: string }>();
  const compile = vi.fn(() => compilation.promise);
  const pending = session.run(compile);
  await vi.waitFor(() => expect(compile).toHaveBeenCalledOnce());
  session.cancelRun();
  compilation.reject(new DOMException('cancelled', 'AbortError'));
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  expect(session.state.preview).toBe(previous);
  expect(session.state.error).toBeNull();
  expect(session.state.busy).toBe(false);
  session.dispose();
  expect(() => session.cancelRun()).toThrow('已关闭');
});

it('保存当前文件不会把其他文件未保存的编辑写入磁盘', async () => {
  const { backend } = fixture();
  const session = new WorkbenchSession(backend);
  await session.open('first');
  session.edit('main.ts', 'save current');
  session.edit('notes.ts', 'keep unsaved');
  await session.save(['main.ts']);
  expect(backend.save).toHaveBeenCalledWith('first', { 'main.ts': 'save current' }, '1');
  expect(session.isModified('main.ts')).toBe(false);
  expect(session.isModified('notes.ts')).toBe(true);
  const compile = vi.fn(async () => ({ js: 'preview', css: '' }));
  await session.runSaved(compile);
  expect(compile).toHaveBeenCalledWith(expect.objectContaining({ files: { 'main.ts': 'save current' } }));
  expect(session.state.files['notes.ts']).toBe('keep unsaved');
  expect(backend.save).toHaveBeenCalledOnce();
});

it.each(['other', 'first'])('旧项目排队保存不会写入切换或重新打开后的%s项目草稿', async nextProject => {
  const { backend } = fixture();
  const pending = Promise.withResolvers<Awaited<ReturnType<WorkbenchBackend['save']>>>();
  vi.mocked(backend.open).mockImplementation(async projectId => ({
    projectId,
    revision: '1',
    files: { 'a.ts': `${projectId}-a0`, 'b.ts': `${projectId}-b0` }
  }));
  vi.mocked(backend.save).mockImplementation(async (projectId, files) => {
    if (projectId === 'first' && vi.mocked(backend.save).mock.calls.length === 1) return pending.promise;
    return { projectId, revision: '2', files };
  });
  const session = new WorkbenchSession(backend);
  await session.open('first');
  session.edit('a.ts', 'first saved');
  session.edit('b.ts', 'first queued');
  const first = session.save(['a.ts']);
  const queued = session.save(['b.ts']);
  session.discard();
  await session.open(nextProject);
  session.edit('b.ts', 'new project draft');
  pending.resolve({ projectId: 'first', revision: '2', files: { 'a.ts': 'first saved', 'b.ts': 'first-b0' } });
  await Promise.all([first, queued]);
  expect(backend.save).toHaveBeenCalledTimes(1);
  expect(session.state.projectId).toBe(nextProject);
  expect(session.state.revision).toBe('1');
  expect(session.state.files['b.ts']).toBe('new project draft');
  expect(session.isModified('b.ts')).toBe(true);
});

it.each(['VITE_FLAG=1\n', ''])('保存 .env 字符串 %j 收到字节回执后只写入一次', async content => {
  const { backend } = fixture();
  vi.mocked(backend.save)
    .mockResolvedValueOnce({
      projectId: 'first',
      revision: '2',
      files: { 'main.ts': 'console.log(1)', '.env': new TextEncoder().encode(content) }
    })
    .mockRejectedValue(new Error('unexpected rewrite'));
  const session = new WorkbenchSession(backend);
  await session.open('first');
  session.edit('.env', content);
  const controller = createSavePreviewController(session, async () => ({ js: '', css: '' }));
  try {
    await expect(controller.save(['.env'])).resolves.toBeUndefined();
    expect(backend.save).toHaveBeenCalledOnce();
    expect(session.state.revision).toBe('2');
    expect(session.isModified('.env')).toBe(false);
    expect(session.state.dirty).toBe(false);
  } finally {
    controller.dispose();
    session.dispose();
  }
});

it.each([
  {
    label: '保留 BOM 和 CRLF',
    bytes: new TextEncoder().encode('\uFEFF名称=值\r\n'),
    content: '\uFEFF名称=值\r\n',
    modified: false
  },
  { label: '删除 BOM', bytes: new TextEncoder().encode('\uFEFF名称=值\r\n'), content: '名称=值\r\n', modified: true },
  {
    label: '替换 CRLF',
    bytes: new TextEncoder().encode('\uFEFF名称=值\r\n'),
    content: '\uFEFF名称=值\n',
    modified: true
  },
  { label: '替换不同字节', bytes: new TextEncoder().encode('FLAG=1'), content: 'FLAG=2', modified: true },
  { label: '非法 UTF-8 不等于替换字符', bytes: new Uint8Array([255]), content: '\uFFFD', modified: true }
])('编辑字节快照时精确识别 $label', async ({ bytes, content, modified }) => {
  const { backend } = fixture();
  vi.mocked(backend.open).mockResolvedValueOnce({ projectId: 'first', revision: '1', files: { '.env': bytes } });
  const session = new WorkbenchSession(backend);
  await session.open('first');
  session.edit('.env', content);
  expect(session.isModified('.env')).toBe(modified);
  expect(session.state.dirty).toBe(modified);
  expect(backend.save).not.toHaveBeenCalled();
  session.dispose();
});
