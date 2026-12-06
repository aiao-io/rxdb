import { describe, expect, it, vi, type Mock } from 'vitest';

import {
  DESKTOP_ASSET_GROUP,
  browserNgswPrefetchHost,
  desktopAssetUrls,
  documentEntryUrls,
  loadedWallpaperUrls,
  prefetchAssets,
  runNgswPrefetch,
  startNgswPrefetch,
  waitForServiceWorkerControl,
  type NgswPrefetchHost,
  type ServiceWorkerLike
} from './ngsw-prefetch';
import { isStandaloneLaunch } from '../shared/standalone-launch';

interface FakeSwControls {
  readonly sw: ServiceWorkerLike;
  claim(): void;
}

/** 假的 serviceWorker 容器：controller 通过 claim() 出现，事件监听保留下来供 claim 时触发。 */
function createFakeSw(ready: Promise<unknown> = Promise.resolve(), controller: unknown = null): FakeSwControls {
  let current = controller;
  const listeners: Array<() => void> = [];
  return {
    sw: {
      get controller(): unknown {
        return current;
      },
      ready,
      addEventListener(_type: 'controllerchange', listener: () => void): void {
        listeners.push(listener);
      }
    },
    claim(): void {
      current = {};
      for (const listener of listeners) listener();
    }
  };
}

type FetchSpy = Mock<(input: string) => Promise<unknown>>;

/** 预取宿主替身：默认全部放行，fetch 是 spy，用例按需覆盖。 */
function createHost(overrides: Partial<NgswPrefetchHost> = {}): { host: NgswPrefetchHost; fetchImpl: FetchSpy } {
  const fetchImpl: FetchSpy = vi.fn(async () => undefined);
  return {
    host: {
      fetch: fetchImpl,
      isStandalone: () => false,
      waitForControl: async () => true,
      onAppInstalled: () => undefined,
      entryUrls: () => [],
      wallpaperUrls: () => [],
      ...overrides
    },
    fetchImpl
  };
}

describe('isStandaloneLaunch', () => {
  it('matchMedia 显示模式为 standalone 时判定为安装版', () => {
    expect(isStandaloneLaunch(() => ({ matches: true }))).toBe(true);
  });

  it('matchMedia 不匹配时回退到 iOS 的 navigator.standalone', () => {
    expect(isStandaloneLaunch(() => ({ matches: false }), true)).toBe(true);
  });

  it('两种信号都没有时判定为普通网页', () => {
    expect(isStandaloneLaunch(() => ({ matches: false }))).toBe(false);
  });

  it('环境没有 matchMedia 时判定为普通网页，不看 standalone 信号', () => {
    expect(isStandaloneLaunch(undefined, true)).toBe(false);
  });

  it('不传参数时读取全局 matchMedia 与 navigator', () => {
    expect(isStandaloneLaunch()).toBe(false);
  });
});

describe('documentEntryUrls', () => {
  it('收集带 src 的 script 与样式表 link 的地址，其余元素忽略', () => {
    const doc = {
      querySelectorAll: (selector: string) =>
        selector === 'script[src]' ? [{ src: '/main-abc.js' }]
        : selector === 'link[rel="stylesheet"]' ? [{ href: '/styles-xyz.css' }]
        : []
    } as unknown as Document;
    expect(documentEntryUrls(doc)).toEqual(['/main-abc.js', '/styles-xyz.css']);
  });
});

describe('loadedWallpaperUrls', () => {
  it('只选同源且在 SW 接管前已取回字节的壁纸，重复请求只补一次', () => {
    const wallpaper = {
      name: 'https://desktop.example/wallpapers/tahoe-medium.webp',
      initiatorType: 'fetch',
      workerStart: 0,
      responseStatus: 200,
      decodedBodySize: 300_000
    };
    expect(
      loadedWallpaperUrls('https://desktop.example/', [
        wallpaper,
        wallpaper,
        { ...wallpaper, name: 'https://other.example/wallpapers/tahoe.webp' },
        { ...wallpaper, name: 'https://desktop.example/assets/other.webp' },
        { ...wallpaper, name: 'https://desktop.example/wallpapers/thumb.webp', initiatorType: 'css' },
        { ...wallpaper, name: 'https://desktop.example/wallpapers/night.webp', workerStart: 1 },
        { ...wallpaper, name: 'https://desktop.example/wallpapers/valley.webp', responseStatus: 404 },
        { ...wallpaper, name: 'https://desktop.example/wallpapers/summit.webp', decodedBodySize: 0 }
      ])
    ).toEqual([wallpaper.name]);
  });
});

describe('waitForServiceWorkerControl', () => {
  it('没有 serviceWorker 时直接放弃', async () => {
    expect(await waitForServiceWorkerControl(undefined, 10)).toBe(false);
  });

  it('页面已被接管时立即返回 true，不等待 ready', async () => {
    const { sw } = createFakeSw(new Promise(() => undefined), {});
    expect(await waitForServiceWorkerControl(sw, 10)).toBe(true);
  });

  it('SW 激活并 claim 后返回 true', async () => {
    const { sw, claim } = createFakeSw();
    const pending = waitForServiceWorkerControl(sw, 1000);
    claim();
    expect(await pending).toBe(true);
  });

  it('ready 之后才 claim 也能等到', async () => {
    let resolveReady: () => void = () => undefined;
    const ready = new Promise<void>(resolve => {
      resolveReady = resolve;
    });
    const { sw, claim } = createFakeSw(ready);
    const pending = waitForServiceWorkerControl(sw, 1000);
    resolveReady();
    await Promise.resolve();
    claim();
    expect(await pending).toBe(true);
  });

  it('ready 是拒绝态也继续等 claim', async () => {
    const { sw, claim } = createFakeSw(Promise.reject(new Error('registration failed')));
    const pending = waitForServiceWorkerControl(sw, 1000);
    await Promise.resolve();
    claim();
    expect(await pending).toBe(true);
  });

  it('超时没有 claim 时放弃并返回 false', async () => {
    const { sw } = createFakeSw();
    expect(await waitForServiceWorkerControl(sw, 10)).toBe(false);
  });
});

describe('desktopAssetUrls', () => {
  it('从 ngsw.json 里取出 desktop 组的资源清单', async () => {
    const fetchImpl = vi.fn(async () => ({
      json: async () => ({
        assetGroups: [
          { name: 'shell', urls: ['/index.html'] },
          { name: DESKTOP_ASSET_GROUP, urls: ['/main-a.js', '/chunk-b.js'] },
          { name: 'wallpapers', urls: ['/wallpapers/1.jpg'] }
        ]
      })
    }));
    expect(await desktopAssetUrls(fetchImpl)).toEqual(['/main-a.js', '/chunk-b.js']);
    expect(fetchImpl).toHaveBeenCalledWith('ngsw.json');
  });

  it('没有 desktop 组时返回空清单', async () => {
    const fetchImpl = vi.fn(async () => ({ json: async () => ({ assetGroups: [] }) }));
    expect(await desktopAssetUrls(fetchImpl)).toEqual([]);
  });

  it('ngsw.json 拉取失败时抛出，交给调用方处理', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new Error('offline');
    });
    await expect(desktopAssetUrls(fetchImpl)).rejects.toThrow('offline');
  });
});

describe('prefetchAssets', () => {
  it('按清单逐个 fetch，且并发不超过上限', async () => {
    const order: string[] = [];
    let active = 0;
    let peak = 0;
    const fetchImpl = vi.fn(async (input: string) => {
      active += 1;
      peak = Math.max(peak, active);
      order.push(input);
      await new Promise(resolve => setTimeout(resolve, 5));
      active -= 1;
    });
    await prefetchAssets(['/a', '/b', '/c', '/d', '/e'], fetchImpl, 2);
    expect(order).toEqual(['/a', '/b', '/c', '/d', '/e']);
    expect(peak).toBeLessThanOrEqual(2);
  });

  it('空清单不发起任何请求', async () => {
    const fetchImpl = vi.fn();
    await prefetchAssets([], fetchImpl);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('个别资源失败不中断其余资源，并输出一次警告', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const fetchImpl = vi.fn(async (input: string) => {
      if (input === '/bad') throw new Error('boom');
    });
    await prefetchAssets(['/bad', '/good'], fetchImpl, 2);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});

describe('runNgswPrefetch', () => {
  it('页面未被 SW 接管时什么都不做', async () => {
    const { host, fetchImpl } = createHost({ waitForControl: async () => false });
    await runNgswPrefetch(host, { full: true });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('普通网页只暖缓存已加载的入口资源', async () => {
    const { host, fetchImpl } = createHost({
      entryUrls: () => ['/main-a.js', '/styles-x.css'],
      wallpaperUrls: () => ['/wallpapers/tahoe-medium.webp']
    });
    await runNgswPrefetch(host, { full: false });
    expect(fetchImpl.mock.calls.map(call => call[0])).toEqual(['/main-a.js', '/styles-x.css']);
  });

  it('安装版按 ngsw.json 全量预取桌面组，也补上已加载的壁纸', async () => {
    const { host, fetchImpl } = createHost({
      entryUrls: () => ['/main-a.js'],
      wallpaperUrls: () => ['/wallpapers/tahoe-medium.webp']
    });
    fetchImpl.mockImplementation(async (input: string) =>
      input === 'ngsw.json' ?
        { json: async () => ({ assetGroups: [{ name: DESKTOP_ASSET_GROUP, urls: ['/chunk-1.js', '/chunk-2.js'] }] }) }
      : undefined
    );
    await runNgswPrefetch(host, { full: true });
    expect(fetchImpl.mock.calls.map(call => call[0])).toEqual([
      '/main-a.js',
      'ngsw.json',
      '/wallpapers/tahoe-medium.webp',
      '/chunk-1.js',
      '/chunk-2.js'
    ]);
  });

  it('暖缓存里有个别失败不阻断全量预取', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { host, fetchImpl } = createHost({ entryUrls: () => ['/main-a.js'] });
    fetchImpl.mockImplementation(async (input: string) => {
      if (input === '/main-a.js') throw new Error('warm failed');
      if (input === 'ngsw.json')
        return { json: async () => ({ assetGroups: [{ name: DESKTOP_ASSET_GROUP, urls: ['/chunk-1.js'] }] }) };
      return undefined;
    });
    await runNgswPrefetch(host, { full: true });
    expect(fetchImpl).toHaveBeenCalledWith('ngsw.json');
    expect(fetchImpl).toHaveBeenCalledWith('/chunk-1.js');
    warn.mockRestore();
  });
});

describe('startNgswPrefetch', () => {
  it('普通网页启动只做暖缓存，不拉 ngsw.json', async () => {
    const { host, fetchImpl } = createHost({ entryUrls: () => ['/main-a.js'] });
    startNgswPrefetch(false, host);
    await vi.waitFor(() => expect(fetchImpl).toHaveBeenCalledWith('/main-a.js'));
    expect(fetchImpl).not.toHaveBeenCalledWith('ngsw.json');
  });

  it('安装版启动直接全量预取', async () => {
    const { host, fetchImpl } = createHost({ isStandalone: () => true });
    fetchImpl.mockImplementation(async (input: string) =>
      input === 'ngsw.json' ? { json: async () => ({ assetGroups: [] }) } : undefined
    );
    startNgswPrefetch(false, host);
    await vi.waitFor(() => expect(fetchImpl).toHaveBeenCalledWith('ngsw.json'));
  });

  it('模块加载前已收到安装事件时，直接全量预取且不重复监听', async () => {
    const onAppInstalled = vi.fn();
    const { host, fetchImpl } = createHost({ onAppInstalled });
    fetchImpl.mockImplementation(async (input: string) =>
      input === 'ngsw.json' ? { json: async () => ({ assetGroups: [] }) } : undefined
    );
    startNgswPrefetch(true, host);
    await vi.waitFor(() => expect(fetchImpl).toHaveBeenCalledWith('ngsw.json'));
    expect(onAppInstalled).not.toHaveBeenCalled();
  });

  it('应用安装事件触发一轮全量预取', async () => {
    let onInstalled: (() => void) | undefined;
    const { host, fetchImpl } = createHost({
      onAppInstalled: handler => {
        onInstalled = handler;
      }
    });
    fetchImpl.mockImplementation(async (input: string) =>
      input === 'ngsw.json' ? { json: async () => ({ assetGroups: [] }) } : undefined
    );
    startNgswPrefetch(false, host);
    await vi.waitFor(() => expect(onInstalled).toBeDefined());
    onInstalled?.();
    await vi.waitFor(() => expect(fetchImpl).toHaveBeenCalledWith('ngsw.json'));
  });

  it('预取整体失败时输出警告而不是未处理拒绝', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { host, fetchImpl } = createHost({ isStandalone: () => true });
    fetchImpl.mockRejectedValue(new Error('boom'));
    startNgswPrefetch(false, host);
    await vi.waitFor(() =>
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('ngsw prefetch did not complete'), expect.any(Error))
    );
    warn.mockRestore();
  });
});

describe('browserNgswPrefetchHost', () => {
  it('fetch 透传浏览器全局 fetch', async () => {
    const globalFetch = vi.fn(async () => 'response');
    vi.stubGlobal('fetch', globalFetch);
    await browserNgswPrefetchHost.fetch('/x.js');
    expect(globalFetch).toHaveBeenCalledWith('/x.js');
  });

  it('isStandalone 透传 matchMedia 判定', () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: true }) });
    expect(browserNgswPrefetchHost.isStandalone()).toBe(true);
  });

  it('waitForControl 使用 navigator.serviceWorker', async () => {
    const { sw } = createFakeSw(Promise.resolve(), {});
    vi.stubGlobal('navigator', { serviceWorker: sw });
    expect(await browserNgswPrefetchHost.waitForControl()).toBe(true);
  });

  it('onAppInstalled 注册 appinstalled 监听', () => {
    const listeners = new Map<string, () => void>();
    vi.stubGlobal('window', {
      addEventListener: (type: string, handler: () => void) => {
        listeners.set(type, handler);
      }
    });
    const handler = vi.fn();
    browserNgswPrefetchHost.onAppInstalled(handler);
    listeners.get('appinstalled')?.();
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('entryUrls 收集当前文档的入口资源', () => {
    vi.stubGlobal('document', {
      querySelectorAll: (selector: string) =>
        selector === 'script[src]' ? [{ src: '/main.js' }] : [{ href: '/styles.css' }]
    });
    expect(browserNgswPrefetchHost.entryUrls()).toEqual(['/main.js', '/styles.css']);
  });
});
