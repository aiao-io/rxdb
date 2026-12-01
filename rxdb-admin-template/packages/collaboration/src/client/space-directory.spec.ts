import { describe, expect, it } from 'vitest';
import {
  closeSpaceTabs,
  decodeSpaceId,
  encodeSpaceId,
  isSpaceRoute,
  parseSpacePath,
  SpaceDirectoryCache,
  SpaceLocations,
  spacePath,
  spaceRouteOf,
  spaceRoutes,
  type DirectoryStorage
} from './space-directory.js';

function memory(): DirectoryStorage & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: key => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: key => void map.delete(key)
  };
}

const alpha = { teamId: '018f2b9e-0000-7000-8000-000000000001', appId: 'assets' };
const beta = { teamId: '018f2b9e-0000-7000-8000-000000000002', appId: 'assets' };

describe('空间标识（ADMIN-US-237）', () => {
  it('团队标识与应用标识可逆地编码成一个路径段，不含空间名', () => {
    const segment = encodeSpaceId(alpha);
    expect(segment).toBe('018f2b9e-0000-7000-8000-000000000001~assets');
    expect(segment).not.toContain('/');
    expect(decodeSpaceId(segment)).toEqual(alpha);
  });

  it('含分隔符、斜杠与非 ASCII 字符的标识照样往返', () => {
    for (const space of [
      { teamId: 'a~b', appId: 'c/d' },
      { teamId: '团队 1', appId: 'app?x=1#y' },
      { teamId: '%7E_005f', appId: '~' },
      { teamId: 'emoji-😀', appId: 'a_b' }
    ]) {
      const segment = encodeSpaceId(space);
      expect(segment.split('~')).toHaveLength(2);
      expect(segment).not.toContain('/');
      expect(decodeSpaceId(segment)).toEqual(space);
      // 只含 URI 非保留字符：路由器解码前后都一样
      expect(decodeURIComponent(segment)).toBe(segment);
      expect(encodeURIComponent(segment)).toBe(segment);
    }
  });

  it('形状不对的路径段解析为 null', () => {
    for (const segment of ['', 'only-one', 'a~b~c', '~b', 'a~', 'a~%41', 'a~_zz00', 'a~b c'])
      expect(decodeSpaceId(segment)).toBeNull();
  });
});

describe('空间路由清单', () => {
  it('子树的段：实体页（ADMIN-US-238，菜单由应用按实体生成）、变更请求、历史与审计、通知、成员；带参数的段没有菜单项', () => {
    expect(spaceRoutes.map(route => route.path)).toEqual([
      'entities',
      'entities/:namespace/:name',
      'changes',
      'changes/:id',
      'history',
      'notifications',
      'members'
    ]);
    expect(spaceRoutes.filter(route => route.menu).map(route => route.menu!.key)).toEqual([
      'space-changes',
      'space-history',
      'space-notifications',
      'space-members'
    ]);
    expect(spaceRoutes.find(route => route.path === 'members')?.permission).toBe('manage');
  });

  it('地址的生成与解析：不带段时到第一段；空间列表页与其他地址不是空间地址', () => {
    expect(spacePath(alpha)).toBe(`/s/${encodeSpaceId(alpha)}/entities`);
    expect(spacePath(alpha, 'changes/pr-1')).toBe(`/s/${encodeSpaceId(alpha)}/changes/pr-1`);
    expect(parseSpacePath(`/s/${encodeSpaceId(alpha)}/changes/pr-1`)).toEqual({ space: alpha, path: 'changes/pr-1' });
    expect(parseSpacePath(`/s/${encodeSpaceId(alpha)}`)).toEqual({ space: alpha, path: '' });
    expect(parseSpacePath('/s')).toBeNull();
    expect(parseSpacePath('/s/')).toBeNull();
    expect(parseSpacePath('/entities/Asset')).toBeNull();
    expect(parseSpacePath('/s/not-a-space/workspace')).toBeNull();
  });

  it('段是否在清单里：带参数的段按形状匹配', () => {
    expect(isSpaceRoute('changes')).toBe(true);
    expect(isSpaceRoute('changes/abc')).toBe(true);
    expect(isSpaceRoute('changes/abc/def')).toBe(false);
    expect(isSpaceRoute('settings')).toBe(false);
    expect(isSpaceRoute('')).toBe(false);
  });
});

describe('三端共用的地址解析', () => {
  it('空间子树的段对应分区与变更请求；不在清单里的段改去第一段；其他地址是空间列表页或本机数据', () => {
    expect(spaceRouteOf(spacePath(alpha, 'changes/pr-1'))).toEqual({
      location: { space: alpha, section: 'changes', changeId: 'pr-1' },
      redirect: null
    });
    expect(spaceRouteOf(spacePath(alpha, 'members')).location.section).toBe('members');
    expect(spaceRouteOf(spacePath(alpha, 'entities/assets/Asset'))).toEqual({
      location: { space: alpha, section: 'entities', changeId: null },
      redirect: null
    });
    expect(spaceRouteOf(`/s/${encodeSpaceId(alpha)}`)).toEqual({
      location: { space: alpha, section: 'entities', changeId: null },
      redirect: spacePath(alpha)
    });
    expect(spaceRouteOf(spacePath(alpha, 'retired')).redirect).toBe(spacePath(alpha));
    expect(spaceRouteOf('/s')).toEqual({
      location: { space: null, section: 'entities', changeId: null },
      redirect: null
    });
  });
});

describe('上次位置', () => {
  it('记下各空间里最后停留的段与最近进入的空间；进入时回到上次的段', () => {
    const storage = memory();
    const locations = new SpaceLocations(storage, 'alice');
    expect(locations.entry(alpha)).toBe(spacePath(alpha));
    locations.visit(spacePath(alpha, 'changes/pr-1'));
    locations.visit(spacePath(beta, 'history'));
    expect(locations.entry(alpha)).toBe(spacePath(alpha, 'changes/pr-1'));
    expect(locations.entry(beta)).toBe(spacePath(beta, 'history'));
    expect(locations.resume([alpha, beta])).toBe(spacePath(beta, 'history'));
  });

  it('记下的段已不在路由清单里时进入第一段；最近空间已不可访问时去空间列表页', () => {
    const storage = memory();
    const locations = new SpaceLocations(storage, 'alice');
    locations.visit(spacePath(alpha, 'retired-segment'));
    expect(locations.entry(alpha)).toBe(spacePath(alpha));
    expect(locations.resume([beta])).toBe('/s');
    expect(new SpaceLocations(storage, 'bob').resume([alpha])).toBe('/s');
  });

  it('本机数据的位置单独记；空间列表页不记；按用户分开', () => {
    const storage = memory();
    const alice = new SpaceLocations(storage, 'alice');
    expect(alice.local()).toBe('/');
    alice.visit('/entities/Asset');
    alice.visit('/s');
    expect(alice.local()).toBe('/entities/Asset');
    expect(new SpaceLocations(storage, 'bob').local()).toBe('/');
  });
});

describe('空间清单缓存', () => {
  it('按用户存清单与取到的时间；清掉后读不到', () => {
    const storage = memory();
    const cache = new SpaceDirectoryCache(storage, 'alice');
    expect(cache.read()).toBeNull();
    cache.write([{ ...alpha, name: '资产团队', role: 'admin' }], 1000);
    expect(cache.read()).toEqual({ entries: [{ ...alpha, name: '资产团队', role: 'admin' }], fetchedAt: 1000 });
    expect(new SpaceDirectoryCache(storage, 'bob').read()).toBeNull();
    cache.clear();
    expect(cache.read()).toBeNull();
  });
});

describe('换账号时关掉空间页签（ADMIN-US-237 AC#9）', () => {
  it('关掉全部 /s/ 开头的页签（固定的先取消固定），本机数据与空间列表页的页签不动', () => {
    const state = {
      tabs: [
        { key: 'a', url: spacePath(alpha, 'changes/p1'), pinned: false },
        { key: 'b', url: '/entities/assets/Asset', pinned: false },
        { key: 'c', url: spacePath(beta), pinned: true },
        { key: 'd', url: '/s', pinned: false }
      ]
    };
    const closed: string[] = [];
    const unpinned: string[] = [];
    closeSpaceTabs({ value: state, close: key => closed.push(key), togglePin: key => unpinned.push(key) });
    expect(closed).toEqual(['a', 'c']);
    expect(unpinned).toEqual(['c']);
  });
});
