interface CacheManifest {
  readonly assetGroups: readonly { name: string; installMode: 'lazy' | 'prefetch'; urls: readonly string[] }[];
}

const installedGroups = new Set(['app', 'assets', 'wasm', 'browser-workbench']);

async function waitForControl(worker: ServiceWorkerContainer, signal: AbortSignal): Promise<void> {
  if (worker.controller || signal.aborted) return;
  const timeout = AbortSignal.any([signal, AbortSignal.timeout(30000)]);
  await new Promise<void>(resolve => {
    const listening = new AbortController();
    const done = () => {
      listening.abort();
      resolve();
    };
    worker.addEventListener('controllerchange', done, { once: true, signal: listening.signal });
    timeout.addEventListener('abort', done, { once: true, signal: listening.signal });
  });
}

function loadedUrls(): ReadonlySet<string> {
  return new Set(
    performance
      .getEntriesByType('resource')
      .map(entry => new URL(entry.name, location.href))
      .filter(url => url.origin === location.origin)
      .map(url => url.pathname)
  );
}

async function cacheAssets(urls: readonly string[], signal: AbortSignal): Promise<void> {
  let failed = 0;
  for (let offset = 0; offset < urls.length; offset += 4) {
    signal.throwIfAborted();
    const results = await Promise.allSettled(
      urls.slice(offset, offset + 4).map(async url => {
        const response = await fetch(url, { signal });
        if (!response.ok) throw new Error(`${response.status} ${url}`);
      })
    );
    failed += results.filter(result => result.status === 'rejected').length;
  }
  if (failed && !signal.aborted) console.warn(`工作台有 ${failed} 项离线资源未缓存`);
}

/** 接管后补缓存已加载的资源，安装版继续缓存自托管的编辑与预览资源。 */
export async function warmWorkbenchCache(signal: AbortSignal): Promise<void> {
  if (!navigator.serviceWorker || !navigator.onLine || signal.aborted) return;
  const worker = navigator.serviceWorker;
  const topLevel = window.top === window;
  const controlled = waitForControl(worker, signal);
  const ready = controlled.then(async () => {
    if (signal.aborted || !worker.controller) return;
    const response = await fetch(new URL('ngsw.json', document.baseURI), { signal });
    if (!response.ok) throw new Error(`离线资源清单读取失败 (${response.status})`);
    const manifest: CacheManifest = await response.json();
    const loaded = loadedUrls();
    await cacheAssets(
      manifest.assetGroups
        .filter(group => group.installMode === 'lazy')
        .flatMap(group => group.urls.filter(url => loaded.has(url))),
      signal
    );
    return manifest;
  });
  const warmInstalled = () =>
    ready.then(manifest => {
      if (!manifest) return;
      return cacheAssets(
        manifest.assetGroups.filter(group => installedGroups.has(group.name)).flatMap(group => group.urls),
        signal
      );
    });
  if (topLevel && window.matchMedia('(display-mode: standalone)').matches) return warmInstalled();
  if (topLevel) {
    window.addEventListener(
      'appinstalled',
      () => {
        void warmInstalled().catch((error: unknown) => {
          if (!signal.aborted) console.warn('安装版离线资源准备失败', error);
        });
      },
      { once: true, signal }
    );
  }
  await ready;
}
