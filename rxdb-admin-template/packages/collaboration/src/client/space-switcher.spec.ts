import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ShellLocation } from './shell-location.js';
import { SpaceDirectoryCache, SpaceLocations, spacePath, type DirectoryEntry } from './space-directory.js';
import { renderSpaceSwitcher } from './space-switcher.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  for (const name of ['document', 'HTMLElement', 'Node'] as const) vi.stubGlobal(name, window[name]);
  vi.stubGlobal('window', window);
  vi.stubGlobal('navigator', { onLine: true });
});
afterEach(() => vi.unstubAllGlobals());

function memory() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
    removeItem: (key: string) => void map.delete(key)
  };
}
const alpha: DirectoryEntry = { teamId: 'team-a', appId: 'assets', name: '甲空间', role: 'admin' };
const beta: DirectoryEntry = { teamId: 'team-b', appId: 'assets', name: '乙空间', role: 'viewer' };
const inAlpha: ShellLocation = { kind: 'space', ...alpha, permissions: [], loading: false };

function render(options: { online: boolean; location?: ShellLocation; read?: () => Promise<DirectoryEntry[]> }) {
  const panel = document.createElement('div');
  const storage = memory();
  const navigate = vi.fn();
  const close = vi.fn();
  const read = vi.fn(options.read ?? (async () => [alpha, beta]));
  const run = (seed?: (cache: SpaceDirectoryCache, locations: SpaceLocations) => void) => {
    seed?.(new SpaceDirectoryCache(storage, 'alice'), new SpaceLocations(storage, 'alice'));
    return renderSpaceSwitcher(panel, {
      session: {
        user: { id: 'alice', email: 'alice@example.test', verified: true },
        online: options.online,
        auth: undefined
      },
      location: options.location ?? { kind: 'local' },
      navigate,
      close,
      storage,
      now: () => Date.UTC(2026, 11, 1, 8, 0),
      read
    });
  };
  const items = () => [...panel.querySelectorAll<HTMLButtonElement>('button')];
  const text = () => items().map(node => node.textContent);
  return { panel, navigate, close, read, run, items, text };
}

describe('空间切换器（ADMIN-US-237 AC#1）', () => {
  it('在线：列出本机数据、各空间与我的角色，当前所在的一项有文字标记，底部是「接受邀请…」', async () => {
    const view = render({ online: true, location: inAlpha });
    view.run();
    await vi.waitFor(() => expect(view.items()).toHaveLength(4));
    expect(view.text()).toEqual(['本机数据（未同步）', '甲空间管理员当前', '乙空间只读成员', '接受邀请…']);
    expect(view.items()[1].getAttribute('aria-current')).toBe('true');
    expect(view.panel.querySelector('[data-testid="space-switcher-cached"]')).toBeNull();
  });

  it('点空间进入它的上次位置；点本机数据回到本机数据的上次位置；点「接受邀请…」去空间列表页', async () => {
    const view = render({ online: true });
    view.run((_cache, locations) => {
      locations.visit(spacePath(beta, 'history'));
      locations.visit('/entities/assets/Asset');
    });
    await vi.waitFor(() => expect(view.items()).toHaveLength(4));
    view.items()[2].click();
    expect(view.navigate).toHaveBeenLastCalledWith(spacePath(beta, 'history'));
    view.items()[0].click();
    expect(view.navigate).toHaveBeenLastCalledWith('/entities/assets/Asset');
    view.items()[3].click();
    expect(view.navigate).toHaveBeenLastCalledWith('/s');
    expect(view.close).toHaveBeenCalledTimes(3);
  });

  it('离线：显示上次缓存的清单并写明更新时间，不读取', () => {
    const view = render({ online: false, location: inAlpha });
    view.run(cache => cache.write([alpha, beta], Date.UTC(2026, 10, 30, 9, 30)));
    expect(view.read).not.toHaveBeenCalled();
    expect(view.text()).toEqual(['本机数据（未同步）', '甲空间管理员当前', '乙空间只读成员', '接受邀请…']);
    expect(view.panel.querySelector('[data-testid="space-switcher-cached"]')?.textContent).toContain(
      '这是上次更新的空间列表'
    );
  });

  it('从未取到过又离线：只列本机数据与当前所在的空间，写明空间列表需要联网后才能取到', () => {
    const view = render({ online: false, location: inAlpha });
    view.run();
    expect(view.text()).toEqual(['本机数据（未同步）', '甲空间管理员当前', '接受邀请…']);
    expect(view.panel.querySelector('[data-testid="space-switcher-unavailable"]')).not.toBeNull();
  });

  it('读到新清单重绘时，焦点留在原来的那一项上（键盘正在清单里移动）', async () => {
    let resolve: (entries: DirectoryEntry[]) => void = () => undefined;
    const view = render({ online: true, read: () => new Promise(done => (resolve = done)) });
    document.body.append(view.panel);
    view.run(cache => cache.write([alpha, beta], 1));
    view.items()[1].focus();
    expect(document.activeElement?.textContent).toBe('甲空间管理员');
    const before = view.items()[1];
    resolve([alpha, beta]);
    // 读到之后整份重绘：等那一项换成新节点
    await vi.waitFor(() => expect(view.items()[1]).not.toBe(before));
    expect(document.activeElement).toBe(view.items()[1]);
  });

  it('在线读取失败：沿用缓存并标时间', async () => {
    const view = render({ online: true, read: () => Promise.reject(new Error('boom')) });
    view.run(cache => cache.write([beta], 1));
    await vi.waitFor(() => expect(view.panel.querySelector('[data-testid="space-switcher-cached"]')).not.toBeNull());
    expect(view.text()).toEqual(['本机数据（未同步）当前', '乙空间只读成员', '接受邀请…']);
  });

  it('会话还没跟上、浏览器已报离线：按离线呈现缓存，不去读', () => {
    vi.stubGlobal('navigator', { onLine: false });
    const view = render({ online: true, location: inAlpha });
    view.run(cache => cache.write([alpha], 5));
    expect(view.read).not.toHaveBeenCalled();
    expect(view.panel.querySelector('[data-testid="space-switcher-cached"]')).not.toBeNull();
  });
});
