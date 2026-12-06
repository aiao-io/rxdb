/**
 * ngsw 的按需预取：普通网页保持最小加载，安装版（Chrome「在应用中打开」/桌面图标启动）再全量预取。
 *
 * ngsw-config 里桌面组（js/css/wasm/icons）是 lazy：SW 接管页面后，任何一次 fetch 命中该组的资源都会被写进缓存。
 * 因此「全量预取」就是拿 ngsw.json 里 desktop 组的 url 清单，逐个 fetch 一遍——只走网络与缓存，不执行任何 JS。
 * 普通网页只额外暖一次入口资源；安装版还补缓存已经加载、但未经过 SW 的壁纸。
 */

export const DESKTOP_ASSET_GROUP = 'desktop';

/** 「在应用中打开」与安装后的启动都是 standalone 显示模式；iOS Safari 没有 matchMedia 信号，用 navigator.standalone。 */
export function isStandaloneLaunch(
  matchMediaImpl: ((query: string) => { matches: boolean }) | undefined = (
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  ) ?
    window.matchMedia
  : undefined,
  standalone: boolean | undefined = (navigator as Navigator & { standalone?: boolean }).standalone
): boolean {
  if (!matchMediaImpl) return false;
  if (matchMediaImpl('(display-mode: standalone)').matches) return true;
  return standalone === true;
}

/** serviceWorker 容器的最小形状：只用到 controller、ready 与 controllerchange 事件。 */
export interface ServiceWorkerLike {
  readonly controller: unknown | null;
  readonly ready: Promise<unknown>;
  addEventListener(type: 'controllerchange', listener: () => void): void;
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/** 等当前页面被 SW 接管；接管之前发起的请求不会经过 SW，写了也进不了缓存。超时放弃并返回 false。 */
export async function waitForServiceWorkerControl(
  sw: ServiceWorkerLike | undefined,
  timeoutMs = 60_000
): Promise<boolean> {
  if (!sw || sw.controller) return Boolean(sw?.controller);
  const claimed = new Promise<void>(resolve => sw.addEventListener('controllerchange', () => resolve()));
  await sw.ready.catch(() => undefined);
  if (!sw.controller) await Promise.race([claimed, delay(timeoutMs)]);
  return Boolean(sw.controller);
}

/** 当前文档已加载的入口资源（构建注入的 main.js 与样式表）：暖缓存只覆盖这些。 */
export function documentEntryUrls(doc: Document): readonly string[] {
  const urls: string[] = [];
  for (const element of Array.from(doc.querySelectorAll('script[src]'))) urls.push((element as HTMLScriptElement).src);
  for (const element of Array.from(doc.querySelectorAll('link[rel="stylesheet"]'))) {
    urls.push((element as HTMLLinkElement).href);
  }
  return urls;
}

type WallpaperTiming = Pick<
  PerformanceResourceTiming,
  'name' | 'initiatorType' | 'workerStart' | 'responseStatus' | 'decodedBodySize'
>;

/** 只补缓存当前页已下载、且下载时还未被 SW 接管的同源壁纸，不扫描壁纸组清单。 */
export function loadedWallpaperUrls(baseUri: string, entries: readonly WallpaperTiming[]): readonly string[] {
  const folder = new URL('wallpapers/', baseUri).href;
  return [
    ...new Set(
      entries
        .filter(
          entry =>
            entry.name.startsWith(folder) &&
            entry.initiatorType === 'fetch' &&
            entry.workerStart === 0 &&
            entry.responseStatus >= 200 &&
            entry.responseStatus < 300 &&
            entry.decodedBodySize > 0
        )
        .map(entry => entry.name)
    )
  ];
}

interface NgswManifest {
  assetGroups?: readonly { name: string; urls?: readonly string[] }[];
}

/** 桌面组资源清单：来自 SW 自己的 ngsw.json，与构建产物一一对应。没有该组时返回空清单。 */
export async function desktopAssetUrls(fetchImpl: (input: string) => Promise<unknown>): Promise<readonly string[]> {
  const response = (await fetchImpl('ngsw.json')) as { json(): Promise<unknown> };
  const manifest = (await response.json()) as NgswManifest;
  return manifest.assetGroups?.find(group => group.name === DESKTOP_ASSET_GROUP)?.urls ?? [];
}

/** 逐个 fetch 资源，SW 会把命中 lazy 组的写进缓存。分批并发；个别失败不中断其余资源。 */
export async function prefetchAssets(
  urls: readonly string[],
  fetchImpl: (input: string) => Promise<unknown>,
  concurrency = 10
): Promise<void> {
  let failed = 0;
  for (let start = 0; start < urls.length; start += concurrency) {
    const settled = await Promise.allSettled(urls.slice(start, start + concurrency).map(url => fetchImpl(url)));
    failed += settled.filter(result => result.status === 'rejected').length;
  }
  if (failed > 0) console.warn(`ngsw prefetch: ${failed} of ${urls.length} assets failed to load.`);
}

/** 预取宿主的可替换接缝：真实浏览器实现走全局，测试注入替身。 */
export interface NgswPrefetchHost {
  readonly fetch: (input: string) => Promise<unknown>;
  readonly isStandalone: () => boolean;
  readonly waitForControl: () => Promise<boolean>;
  readonly onAppInstalled: (handler: () => void) => void;
  readonly entryUrls: () => readonly string[];
  readonly wallpaperUrls: () => readonly string[];
}

export const browserNgswPrefetchHost: NgswPrefetchHost = {
  fetch: input => fetch(input),
  isStandalone: () => isStandaloneLaunch(),
  waitForControl: () =>
    waitForServiceWorkerControl(
      typeof navigator !== 'undefined' && 'serviceWorker' in navigator ? navigator.serviceWorker : undefined
    ),
  onAppInstalled: handler => window.addEventListener('appinstalled', handler, { once: true }),
  entryUrls: () => documentEntryUrls(document),
  wallpaperUrls: () =>
    loadedWallpaperUrls(document.baseURI, performance.getEntriesByType('resource') as PerformanceResourceTiming[])
};

export interface NgswPrefetchOptions {
  /** true = 暖缓存之后按 ngsw.json 全量预取桌面组；false = 只暖缓存（普通网页）。 */
  readonly full: boolean;
}

/** 执行一轮预取：先等 SW 接管，暖缓存入口资源；安装版再全量预取桌面组。 */
export async function runNgswPrefetch(host: NgswPrefetchHost, options: NgswPrefetchOptions): Promise<void> {
  if (!(await host.waitForControl())) return;
  await prefetchAssets(host.entryUrls(), host.fetch, 1);
  if (!options.full) return;
  const desktop = await desktopAssetUrls(host.fetch);
  await prefetchAssets([...host.wallpaperUrls(), ...desktop], host.fetch);
}

/** 后台任务统一收口：失败只在控制台留警告，不产生未处理拒绝。 */
function track(task: Promise<void>): void {
  void task.catch(error => {
    console.warn('ngsw prefetch did not complete.', error);
  });
}

/** 浏览器入口：启动时按显示模式预取一轮；应用安装事件再触发一轮全量。 */
export function startNgswPrefetch(installed: boolean, host: NgswPrefetchHost = browserNgswPrefetchHost): void {
  track(runNgswPrefetch(host, { full: installed || host.isStandalone() }));
  if (!installed) host.onAppInstalled(() => track(runNgswPrefetch(host, { full: true })));
}
