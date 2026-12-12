(() => {
  const deadline = performance.now() + 15000;
  const errors = [];
  const report = details => window.webkit.messageHandlers.probe.postMessage(details);
  let checking = false;

  addEventListener('error', event => {
    if (event.message) errors.push(event.message);
  });
  addEventListener('unhandledrejection', event => errors.push(String(event.reason)));

  async function inspect(problem) {
    const dialog = problem?.querySelector('[role="alertdialog"]');
    const finder = '.win[data-app="finder"]';
    const root = await navigator.storage.getDirectory();
    const opfsEntries = [];
    for await (const [name] of root.entries()) opfsEntries.push(name);
    return {
      origin: location.origin,
      language: document.documentElement.lang,
      problemVisible: Boolean(dialog?.getClientRects().length),
      title: dialog?.querySelector('[data-dp-title]')?.textContent.trim() ?? null,
      canReload: Boolean(dialog?.querySelector('[data-dp-reload]:enabled')),
      canErase: Boolean(dialog?.querySelector('[data-dp-ask-erase], [data-dp-erase]')),
      finderInteractive: Boolean(document.querySelector(finder + ':not([inert], [inert] *)')),
      finderEntries: document.querySelectorAll(finder + ' [data-rename-anchor]').length,
      backupOpen: Boolean(document.querySelector('app-backup-panel')),
      tauriInvoke: typeof globalThis.__TAURI_INTERNALS__?.invoke === 'function',
      browserSelection: localStorage.getItem('aiao-desktop:data-location'),
      opfsEntries: opfsEntries.sort(),
      errors
    };
  }

  globalThis.__aiaoNativeDesktopProbe = () => {
    if (checking) return;
    const problem = document.querySelector('[data-data-problem]');
    if (!problem && performance.now() < deadline) return;
    checking = true;
    inspect(problem).then(report, error => report({ error: String(error), errors }));
  };
})();
