(() => {
  const params = new URL(location.href).searchParams;
  const phase = params.get('nativeProbe');
  const folder = params.get('folder') ?? 'Native Desktop Smoke';
  const absent = params.get('absent');
  const errors = [];
  const finder = '.win[data-app="finder"]';
  const entries = () => [...document.querySelectorAll(`${finder} [role="option"] [data-rename-anchor]`)];
  const deadline = performance.now() + 15000;
  let state = phase === 'write' ? 'create' : 'verify';
  const report = details =>
    window.webkit.messageHandlers.probe.postMessage({
      phase,
      state,
      ...details,
      sharedArrayBuffer: typeof SharedArrayBuffer,
      isolated: globalThis.crossOriginIsolated === true,
      errors
    });

  addEventListener('error', event => {
    if (event.message) errors.push(event.message);
  });
  addEventListener('unhandledrejection', event => errors.push(String(event.reason)));

  async function verify() {
    const disk = await navigator.storage.getDirectory();
    const stored = localStorage.getItem('aiao-desktop:data-location');
    const active = stored === null ? null : JSON.parse(stored).active;
    if (active !== null && !/^[a-f0-9]{12}$/u.test(active)) throw new Error('Invalid active desktop generation');
    const suffix = active === null ? '' : `-${active}`;
    const entries = new Map();
    for await (const [name, handle] of disk.entries()) entries.set(name, handle.kind);
    const sqlite = [...entries].find(
      ([name, kind]) => kind === 'file' && name.startsWith(`aiao-desktop${suffix}@`) && name.endsWith('.sqlite')
    );
    report({
      ok: true,
      folder,
      sqlite: sqlite?.[0] ?? null,
      storageEntries: [...entries.keys()].sort(),
      filesDirectory: entries.get(`aiao-desktop-files${suffix}`) === 'directory',
      language: document.documentElement.lang
    });
  }

  globalThis.__aiaoNativeDesktopProbe = () => {
    if (state === 'done') return;
    if (performance.now() >= deadline) {
      report({ ok: false, visibleEntries: entries().map(node => node.textContent.trim()) });
      return;
    }
    if (!entries().length || !document.querySelector('#dock .di[data-app="finder"]')) return;
    if (state === 'create') {
      state = 'rename';
      document.body.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'N',
          code: 'KeyN',
          metaKey: true,
          shiftKey: true,
          bubbles: true,
          cancelable: true
        })
      );
      return;
    }
    if (state === 'rename') {
      const editor = document.querySelector(`${finder} [data-rename-input]`);
      if (!editor) return;
      state = 'verify';
      editor.value = folder;
      editor.dispatchEvent(new InputEvent('input', { data: folder, bubbles: true }));
      editor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      return;
    }
    const names = entries().map(node => node.textContent.trim());
    if (!names.includes(folder) || (absent && names.includes(absent))) return;
    state = 'done';
    verify().catch(error => report({ ok: false, error: String(error) }));
  };
})();
