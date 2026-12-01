/**
 * 工作台目录（ADMIN-US-237，D-25 改写）：工作台路由清单、空间地址的生成与解析、页签清理与本机数据子树。
 *
 * @remarks
 * 一个部署一个工作台（契约 C12「一个工作台」）：空间地址仍用 `/s/:空间/<段>`（{@link spacePath}）——页签与存储键靠它定位，
 * 旧地址 `/collaboration` 与站点根重定向由 {@link legacyWorkbenchPath} 承接。三端的路由表与侧栏都从 {@link spaceRoutes}
 * 生成。分支不进地址（C08）：恢复的是工作台库里当前激活的分支。本机数据（未同步）在 `/local/…` 子树（{@link localDataPath}）。
 * 服务端的工作区维度保留：工作台仍是「团队标识 × 应用标识」一行，{@link SpaceKey} 是它的稳定键。
 */

/** 一个工作区（工作台）的稳定键。 */
export interface SpaceKey {
  readonly teamId: string;
  readonly appId: string;
}

/** 空间标识里两项之间的分隔符。 */
const separator = '~';
/** 原样保留的字符；其余（含 `_` 与分隔符）写成 `_` 加 4 位十六进制的 UTF-16 码元。全是 URI 非保留字符，路由器解码前后不变。 */
const plain = /[^A-Za-z0-9.-]/g;
// 纯字符段与 `_xxxx` 转义段交替；`_` 只能出现在转义段开头，两部分首字符不相交，
// 回溯是线性的（写成 `(?:A|B)+$` 会被 CodeQL 判为多项式正则）。
const escapedPart = /^(?:[A-Za-z0-9.-]+|_[0-9a-f]{4})(?:[A-Za-z0-9.-]*_[0-9a-f]{4})*[A-Za-z0-9.-]*$/;

const escapePart = (value: string) =>
  value.replace(plain, char => `_${char.charCodeAt(0).toString(16).padStart(4, '0')}`);
const unescapePart = (value: string) =>
  value.replace(/_([0-9a-f]{4})/g, (_, hex: string) => String.fromCharCode(Number.parseInt(hex, 16)));

/**
 * 编码成地址里的一个路径段：`团队标识~应用标识`。UUID 与常见的应用标识原样可读；其他字符转义成只含 URI 非保留字符的写法，
 * 所以三端路由器交回的参数（解码过与否）都一样。
 *
 * @param space - 空间
 * @returns 路径段
 */
export function encodeSpaceId(space: SpaceKey): string {
  return `${escapePart(space.teamId)}${separator}${escapePart(space.appId)}`;
}

/**
 * 解析地址里的空间标识。
 *
 * @param segment - 路径段（路由参数）
 * @returns 空间；形状不对时为 null（守卫按「无权访问或空间不存在」处理）
 */
export function decodeSpaceId(segment: string): SpaceKey | null {
  const parts = segment.split(separator);
  if (parts.length !== 2 || parts.some(part => !escapedPart.test(part))) return null;
  const [teamId, appId] = parts.map(unescapePart);
  return { teamId, appId };
}

/** 工作台路由清单里一段对应的协作分区。 */
export type SpaceSection =
  | 'entities'
  | 'my-changes'
  | 'changes'
  | 'branches'
  | 'history'
  | 'audit'
  | 'notifications'
  | 'members'
  | 'invite'
  | 'invitations'
  | 'protection';

/** 侧栏里的分组（改动清单「信息架构」）：顶层（我的修改）、协作、设置。 */
export type SpaceMenuGroup = 'top' | 'collaboration' | 'settings';

/** 侧栏分组的标题（中文原文，经词条表翻译）；顶层的项不进分组。 */
export const spaceMenuGroupLabels: Readonly<Record<Exclude<SpaceMenuGroup, 'top'>, string>> = Object.freeze({
  collaboration: '协作',
  settings: '设置'
});

/** 工作台路由清单的一项。 */
export interface SpaceRoute {
  /** 地址段（相对站点根，不带前导斜杠）；带参数的段写成 `changes/:id` */
  readonly path: string;
  /** 挂载的分区 */
  readonly section: SpaceSection;
  /** 侧栏菜单项；带参数的段没有菜单项 */
  readonly menu: {
    readonly key: string;
    readonly label: string;
    readonly icon: string;
    readonly group: SpaceMenuGroup;
  } | null;
  /** 需要的权限；没有时所有可读成员都可见（ADMIN-US-242 改为功能键） */
  readonly permission: 'manage' | null;
  /**
   * 页面已交付：三端路由表与侧栏只收录已交付的段。
   */
  readonly page: boolean;
}

/** 工作台路由清单，按侧栏顺序；`/` 不是清单里的段（ADMIN-US-247 交付前落到第一个实体页）。 */
export const spaceRoutes: readonly SpaceRoute[] = Object.freeze([
  // 实体页（ADMIN-US-238）：菜单项由应用按工作台库里的实体生成（侧栏的「数据」组），这里不带菜单项
  { path: 'entities', section: 'entities', menu: null, permission: null, page: true },
  { path: 'entities/:namespace/:name', section: 'entities', menu: null, permission: null, page: true },
  {
    path: 'changes',
    section: 'changes',
    menu: { key: 'space-changes', label: '变更请求', icon: 'git-pull-request', group: 'collaboration' },
    permission: null,
    page: true
  },
  { path: 'changes/:id', section: 'changes', menu: null, permission: null, page: true },
  {
    path: 'history',
    section: 'history',
    menu: { key: 'space-history', label: '历史与审计', icon: 'history', group: 'collaboration' },
    permission: null,
    page: true
  },
  {
    path: 'notifications',
    section: 'notifications',
    menu: { key: 'space-notifications', label: '通知', icon: 'bell', group: 'collaboration' },
    permission: null,
    page: true
  },
  {
    path: 'members',
    section: 'members',
    menu: { key: 'space-members', label: '成员', icon: 'users', group: 'settings' },
    permission: 'manage',
    page: true
  }
] satisfies SpaceRoute[]);

/** 已交付页面的段（三端路由表与侧栏的来源）。 */
export const deliveredSpaceRoutes: readonly SpaceRoute[] = Object.freeze(spaceRoutes.filter(route => route.page));

/**
 * 工作台里某一段的地址。
 *
 * @param path - 段（不带前导斜杠）；缺省为第一段
 * @returns 站内地址，如 `/changes`
 */
export function workbenchPath(path: string = spaceRoutes[0].path): string {
  return `/${path}`;
}

/** 本机数据（未同步）子树的前缀。 */
export const localDataRoot = '/local';

/**
 * 本机数据子树里的地址（ADMIN-US-237 步骤二）。
 *
 * @param path - 子树里的段（不带前导斜杠）；缺省为开始页
 * @returns 站内地址，如 `/local/entities`
 */
export function localDataPath(path = ''): string {
  return path ? `${localDataRoot}/${path}` : localDataRoot;
}

/**
 * 地址是否在本机数据子树里。
 *
 * @param pathname - 站内地址（不带查询与片段）
 * @returns 是 `/local` 或 `/local/…`
 */
export function isLocalDataPath(pathname: string): boolean {
  return pathname === localDataRoot || pathname.startsWith(`${localDataRoot}/`);
}

/** 清单里各段的第一级。 */
const workbenchSegments = new Set(spaceRoutes.map(route => route.path.split('/')[0]));

/**
 * 地址是否属于工作台：站点根，或第一级是清单里的段。本机数据、登录页与旧地址不属于工作台。
 *
 * @param pathname - 站内地址（不带查询与片段）
 * @returns 是否工作台地址
 */
export function isWorkbenchPath(pathname: string): boolean {
  if (pathname === '/' || pathname === '') return true;
  return workbenchSegments.has(pathname.replace(/^\/+/, '').split('/')[0]);
}

/**
 * 段的形状对得上清单里的哪一项（带参数的段按形状匹配）。
 *
 * @param path - 相对站点根的段
 * @returns 清单项；对不上时为 undefined
 */
function routeOf(path: string): SpaceRoute | undefined {
  const parts = path.split('/');
  return spaceRoutes.find(route => {
    const pattern = route.path.split('/');
    return (
      pattern.length === parts.length && pattern.every((part, index) => part.startsWith(':') || part === parts[index])
    );
  });
}

/**
 * 段是否在清单里（带参数的段按形状匹配）。
 *
 * @param path - 相对站点根的段
 * @returns 段对得上清单里的某一项
 */
export function isSpaceRoute(path: string): boolean {
  return routeOf(path) !== undefined;
}

/** 空间地址的前缀：空间地址仍是 `/s/:空间/…`（页签与存储键靠它定位）。 */
const spacePrefix = '/s';

/** 空间列表页地址。 */
export const spaceListPath = spacePrefix;

/**
 * 一个空间的地址（ADMIN-US-237）：`/s/:空间/entities` 起，进入空间时回到上次停留的段（见 {@link SpaceLocations.entry}）。
 *
 * @param space - 空间
 * @param path - 空间内的段（不带前导斜杠）；缺省为第一段
 * @returns 空间地址，如 `/s/018f2b9e…~assets/changes/pr-1`
 */
export function spacePath(space: SpaceKey, path: string = spaceRoutes[0].path): string {
  const base = `${spacePrefix}/${encodeSpaceId(space)}`;
  return path ? `${base}/${path}` : base;
}

/**
 * 解析空间地址：`/s/:空间` 或 `/s/:空间/<段>`；`/s`（空间列表页）、形状不对的段与其他地址都不是空间地址。
 *
 * @param url - 站内地址（不带查询与片段）
 * @returns 空间与空间内的段；不是空间地址时为 null
 */
export function parseSpacePath(url: string): { space: SpaceKey; path: string } | null {
  const match = /^\/s\/([^/]+)(?:\/(.*))?$/.exec(url.replace(/\/+$/, ''));
  if (!match) return null;
  const space = decodeSpaceId(match[1]);
  if (!space) return null;
  return { space, path: match[2] ?? '' };
}

/**
 * 旧地址的去向（ADMIN-US-237 AC#6）：`/collaboration`、`/s` 与 `/s/:空间` 到站点根，`/s/:空间/<段>` 到工作台的同名段
 * （空间标识不再解析）。调用方保留查询参数与邀请片段。
 *
 * @param pathname - 站内地址（不带查询与片段）
 * @returns 新地址；不是旧地址时为 null
 */
export function legacyWorkbenchPath(pathname: string): string | null {
  if (/^\/collaboration\/?$/.test(pathname)) return '/';
  const match = /^\/s(?:\/[^/]+)?(?:\/(.*))?\/?$/.exec(pathname);
  if (!match) return null;
  const rest = (match[1] ?? '').replace(/\/+$/, '');
  return rest ? `/${rest}` : '/';
}

/** 地址解析出的协作位置：所在空间、分区与 `changes/:id` 里的变更请求。 */
export interface SpaceRouteLocation {
  readonly space: SpaceKey | null;
  readonly section: SpaceSection;
  readonly changeId: string | null;
}

/**
 * 三端共用的地址解析：空间地址里的段不在清单里时给出改去的地址（该空间的第一段）；空间列表页与工作台根地址按第一段。
 *
 * @param pathname - 站内地址（不带查询与片段）
 * @returns 位置，以及要替换成的地址（不需要时为 null）
 */
export function spaceRouteOf(pathname: string): { location: SpaceRouteLocation; redirect: string | null } {
  const first: SpaceRouteLocation = { space: null, section: spaceRoutes[0].section, changeId: null };
  const parsed = parseSpacePath(pathname);
  if (parsed === null) return { location: first, redirect: null };
  const route = routeOf(parsed.path);
  if (!route) return { location: { ...first, space: parsed.space }, redirect: spacePath(parsed.space) };
  const id = parsed.path.split('/')[1];
  const changeId = route.section === 'changes' ? (id ?? null) : null;
  return { location: { space: parsed.space, section: route.section, changeId }, redirect: null };
}

/** 外壳页签栏里关页签要用到的部分（平台 `TabsStore`）。 */
export interface SpaceTabs {
  readonly value: {
    readonly tabs: readonly { readonly key: string; readonly url: string; readonly pinned: boolean }[];
  };
  close(key: string): unknown;
  togglePin(key: string): void;
}

/**
 * 关掉页签栏里全部空间地址（`/s/:空间/…`）的页签，本机数据、空间列表页（`/s`）与工作台根地址的页签不动（ADMIN-US-237 AC#9）：
 * 页签栏按设备共用，空间地址里有变更请求标识与记录筛选，退出账号或换成另一个账号时不能留给下一个人。固定的页签先取消固定再关。
 *
 * @param tabs - 外壳的页签栏
 */
export function closeSpaceTabs(tabs: SpaceTabs): void {
  const spaceTab = (url: string) => new URL(url, 'https://tabs.invalid').pathname.startsWith('/s/');
  for (const tab of tabs.value.tabs.filter(item => spaceTab(item.url))) {
    if (tab.pinned) tabs.togglePin(tab.key);
    tabs.close(tab.key);
  }
}

/**
 * 两个工作区键是否相同。
 *
 * @param a - 工作区
 * @param b - 工作区
 * @returns 团队与应用都相同
 */
export function sameSpace(a: SpaceKey, b: SpaceKey): boolean {
  return a.teamId === b.teamId && a.appId === b.appId;
}

/**
 * 部署里唯一的工作区（C12「一个工作台」）：账号可见的工作区里取一个。部署里固定一个工作区，可见的只有它；读到多个时
 * （部署配置错误）按团队标识与应用标识的顺序取第一个，结果稳定。
 *
 * @param workspaces - 账号可见的工作区
 * @returns 工作台；一个都没有时为 null（不是成员）
 */
export function pickWorkbench<T extends SpaceKey>(workspaces: readonly T[]): T | null {
  const sorted = [...workspaces].sort((a, b) => a.teamId.localeCompare(b.teamId) || a.appId.localeCompare(b.appId));
  return sorted[0] ?? null;
}

/** 空间清单里的一项：稳定键加上显示名与本人角色。 */
export interface DirectoryEntry extends SpaceKey {
  readonly name: string;
  readonly role: Role;
}

/** 轻量键值存储（浏览器 `localStorage` 或测试替身）。 */
export interface DirectoryStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** 角色：预设角色或自定义角色。 */
type Role = 'admin' | 'merger' | 'editor' | 'reviewer' | 'viewer' | 'custom';

const locationsKey = (account: string, space: SpaceKey) =>
  `admin-collaboration-locations-v1:${account}:${encodeSpaceId(space)}`;
const localLocationKey = (account: string) => `admin-collaboration-locations-v1:${account}:local`;
const recentSpacesKey = (account: string) => `admin-collaboration-locations-v1:${account}:recent`;
const directoryKey = (account: string) => `admin-collaboration-spaces:${account}`;

/**
 * 上次位置（ADMIN-US-237）：按用户记下每个空间里最后停留的段、最近进入的空间与本机数据的最后位置，进入空间时回到上次的段。
 */
export class SpaceLocations {
  readonly #storage: DirectoryStorage;
  readonly #account: string;

  constructor(storage: DirectoryStorage, account: string) {
    this.#storage = storage;
    this.#account = account;
  }

  /**
   * 进入一个空间时的地址：上次停留的段；没记过、或记下的段已不在清单里时到第一段。
   *
   * @param space - 空间
   * @returns 空间地址
   */
  entry(space: SpaceKey): string {
    const stored = this.#storage.getItem(locationsKey(this.#account, space));
    return stored && isSpaceRoute(stored) ? spacePath(space, stored) : spacePath(space);
  }

  /**
   * 记下一次访问：空间地址记进对应空间的条目（并推进最近空间），空间列表页不记，其他地址记为本机数据的最后位置。
   *
   * @param url - 站内地址（不带查询与片段）
   */
  visit(url: string): void {
    const parsed = parseSpacePath(url);
    if (parsed === null) {
      if (url !== spaceListPath) this.#storage.setItem(localLocationKey(this.#account), url);
      return;
    }
    this.#storage.setItem(locationsKey(this.#account, parsed.space), parsed.path);
    const segment = encodeSpaceId(parsed.space);
    const recent = this.#readRecent().filter(item => item !== segment);
    recent.unshift(segment);
    this.#storage.setItem(recentSpacesKey(this.#account), JSON.stringify(recent));
  }

  /**
   * 启动时的去向：最近进入且仍可访问的空间（回到它的上次位置）；一个都没有时到空间列表页。
   *
   * @param accessible - 账号可访问的空间
   * @returns 站内地址
   */
  resume(accessible: readonly SpaceKey[]): string {
    const available = new Set(accessible.map(encodeSpaceId));
    const picked = this.#readRecent().find(segment => available.has(segment));
    if (!picked) return spaceListPath;
    const space = decodeSpaceId(picked);
    return space ? this.entry(space) : spaceListPath;
  }

  /**
   * 本机数据的最后位置；没记过时为站点根。
   *
   * @returns 站内地址
   */
  local(): string {
    return this.#storage.getItem(localLocationKey(this.#account)) ?? '/';
  }

  #readRecent(): string[] {
    const raw = this.#storage.getItem(recentSpacesKey(this.#account));
    if (!raw) return [];
    try {
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
    } catch {
      return [];
    }
  }
}

/**
 * 空间清单缓存（ADMIN-US-237）：在线读到的清单连同取到时间按用户缓存；缓存只决定界面呈现，不作为授权（C08）。
 */
export class SpaceDirectoryCache {
  readonly #storage: DirectoryStorage;
  readonly #account: string;

  constructor(storage: DirectoryStorage, account: string) {
    this.#storage = storage;
    this.#account = account;
  }

  /**
   * 写入清单与取到的时间。
   *
   * @param entries - 空间清单
   * @param fetchedAt - 取到的毫秒时间戳
   */
  write(entries: readonly DirectoryEntry[], fetchedAt: number): void {
    this.#storage.setItem(directoryKey(this.#account), JSON.stringify({ entries, fetchedAt }));
  }

  /**
   * 读缓存；没写过或写坏了时为 null。
   *
   * @returns 清单与取到的时间
   */
  read(): { entries: readonly DirectoryEntry[]; fetchedAt: number } | null {
    const raw = this.#storage.getItem(directoryKey(this.#account));
    if (!raw) return null;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (
        typeof parsed === 'object' &&
        parsed !== null &&
        'entries' in parsed &&
        Array.isArray(parsed.entries) &&
        'fetchedAt' in parsed &&
        typeof parsed.fetchedAt === 'number'
      ) {
        return { entries: parsed.entries as DirectoryEntry[], fetchedAt: parsed.fetchedAt };
      }
      return null;
    } catch {
      return null;
    }
  }

  /** 清掉缓存。 */
  clear(): void {
    this.#storage.removeItem(directoryKey(this.#account));
  }
}
