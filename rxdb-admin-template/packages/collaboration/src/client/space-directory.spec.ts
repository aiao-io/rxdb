import { describe, expect, it } from 'vitest';
import {
  closeSpaceTabs,
  decodeSpaceId,
  deliveredSpaceRoutes,
  encodeSpaceId,
  isLocalDataPath,
  isWorkbenchPath,
  legacyWorkbenchPath,
  localDataPath,
  pickWorkbench,
  spaceRouteOf,
  spaceRoutes,
  workbenchPath
} from './space-directory.js';

const alpha = { teamId: '018f2b9e-0000-7000-8000-000000000001', appId: 'assets' };

describe('工作区标识（只为旧地址与存储键保留）', () => {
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

describe('工作台路由清单（ADMIN-US-237，D-25 改写）', () => {
  it('一次登记信息架构里的全部段；带参数的段没有菜单项；只有已交付的段进路由表与侧栏', () => {
    expect(spaceRoutes.map(route => route.path)).toEqual([
      'entities',
      'entities/:namespace/:name',
      'my-changes',
      'changes',
      'changes/:id',
      'branches',
      'history',
      'audit',
      'notifications',
      'members',
      'invite',
      'invitations',
      'protection'
    ]);
    expect(deliveredSpaceRoutes.map(route => route.path)).toEqual([
      'entities',
      'entities/:namespace/:name',
      'changes',
      'changes/:id',
      'history',
      'notifications',
      'members',
      'invite',
      'invitations',
      'protection'
    ]);
    expect(spaceRoutes.filter(route => route.path.includes(':')).every(route => route.menu === null)).toBe(true);
    expect(
      Object.fromEntries(spaceRoutes.filter(route => route.menu).map(route => [route.menu!.key, route.menu!.group]))
    ).toEqual({
      'space-my-changes': 'top',
      'space-changes': 'collaboration',
      'space-branches': 'collaboration',
      'space-history': 'collaboration',
      'space-audit': 'collaboration',
      'space-notifications': 'collaboration',
      'space-members': 'settings',
      'space-invite': 'settings',
      'space-invitations': 'settings',
      'space-protection': 'settings'
    });
    // 设置组的四项都要 manage
    expect(
      spaceRoutes.filter(route => route.menu?.group === 'settings').every(route => route.permission === 'manage')
    ).toBe(true);
  });

  it('工作台地址在站点根下；本机数据在 /local 子树', () => {
    expect(workbenchPath()).toBe('/entities');
    expect(workbenchPath('changes/pr-1')).toBe('/changes/pr-1');
    expect(localDataPath()).toBe('/local');
    expect(localDataPath('entities/assets/Asset')).toBe('/local/entities/assets/Asset');
    expect(isLocalDataPath('/local')).toBe(true);
    expect(isLocalDataPath('/local/search')).toBe(true);
    expect(isLocalDataPath('/locale')).toBe(false);
    expect(isLocalDataPath('/entities/assets/Asset')).toBe(false);
  });

  it('工作台地址：站点根与清单里的段（含未交付的段）；本机数据、登录页与旧地址不是', () => {
    for (const path of [
      '/',
      '/entities/assets/Asset',
      '/changes/pr-1',
      '/history',
      '/members',
      '/my-changes',
      '/audit'
    ])
      expect(isWorkbenchPath(path)).toBe(true);
    for (const path of ['/local', '/local/entities/assets/Asset', '/login', '/s', '/collaboration', '/dashboard'])
      expect(isWorkbenchPath(path)).toBe(false);
  });
});

describe('旧地址的重定向（ADMIN-US-237 AC#6）', () => {
  it('/collaboration、/s 与 /s/:空间 到站点根；/s/:空间/<段> 到同名段，空间标识不再解析', () => {
    expect(legacyWorkbenchPath('/collaboration')).toBe('/');
    expect(legacyWorkbenchPath('/collaboration/')).toBe('/');
    expect(legacyWorkbenchPath('/s')).toBe('/');
    expect(legacyWorkbenchPath('/s/')).toBe('/');
    expect(legacyWorkbenchPath(`/s/${encodeSpaceId(alpha)}`)).toBe('/');
    expect(legacyWorkbenchPath(`/s/${encodeSpaceId(alpha)}/changes`)).toBe('/changes');
    expect(legacyWorkbenchPath(`/s/${encodeSpaceId(alpha)}/changes/pr-1`)).toBe('/changes/pr-1');
    expect(legacyWorkbenchPath(`/s/${encodeSpaceId(alpha)}/entities/assets/Asset/`)).toBe('/entities/assets/Asset');
    expect(legacyWorkbenchPath('/s/not-a-space/history')).toBe('/history');
  });

  it('不是旧地址时为 null', () => {
    for (const path of ['/', '/changes', '/local', '/search', '/session', '/collaboration-api/config'])
      expect(legacyWorkbenchPath(path)).toBeNull();
  });
});

describe('三端共用的地址解析', () => {
  it('段对应分区与变更请求；站点根按第一段；不在清单里或页面未交付的段改去第一段', () => {
    expect(spaceRouteOf('/changes/pr-1')).toEqual({
      location: { section: 'changes', changeId: 'pr-1' },
      redirect: null
    });
    expect(spaceRouteOf('/members').location.section).toBe('members');
    expect(spaceRouteOf('/entities/assets/Asset')).toEqual({
      location: { section: 'entities', changeId: null },
      redirect: null
    });
    expect(spaceRouteOf('/')).toEqual({ location: { section: 'entities', changeId: null }, redirect: null });
    expect(spaceRouteOf('/retired').redirect).toBe('/entities');
    expect(spaceRouteOf('/changes/a/b').redirect).toBe('/entities');
    // 已登记、页面尚未交付的段
    expect(spaceRouteOf('/my-changes').redirect).toBe('/entities');
    expect(spaceRouteOf('/audit').redirect).toBe('/entities');
  });
});

describe('部署里唯一的工作区', () => {
  it('取可见的那一个；一个都没有时为 null（不是成员）；读到多个时按标识顺序稳定地取第一个', () => {
    expect(pickWorkbench([])).toBeNull();
    expect(pickWorkbench([{ ...alpha, name: '工作台' }])).toEqual({ ...alpha, name: '工作台' });
    const beta = { teamId: '018f2b9e-0000-7000-8000-000000000002', appId: 'assets' };
    expect(pickWorkbench([beta, alpha])).toEqual(alpha);
    expect(pickWorkbench([alpha, beta])).toEqual(alpha);
  });
});

describe('换账号时关掉工作台页签（ADMIN-US-237 AC#9）', () => {
  it('关掉站点根、清单里的段与旧地址的页签（固定的先取消固定），本机数据与登录页的页签不动', () => {
    const state = {
      tabs: [
        { key: 'a', url: '/changes/p1?tab=checks', pinned: false },
        { key: 'b', url: '/local/entities/assets/Asset', pinned: false },
        { key: 'c', url: '/entities/assets/Asset?filter=x', pinned: true },
        { key: 'd', url: '/', pinned: false },
        { key: 'e', url: `/s/${encodeSpaceId(alpha)}/history`, pinned: false },
        { key: 'f', url: '/local', pinned: false },
        { key: 'g', url: '/login', pinned: false }
      ]
    };
    const closed: string[] = [];
    const unpinned: string[] = [];
    closeSpaceTabs({ value: state, close: key => closed.push(key), togglePin: key => unpinned.push(key) });
    expect(closed).toEqual(['a', 'c', 'd', 'e']);
    expect(unpinned).toEqual(['c']);
  });
});
