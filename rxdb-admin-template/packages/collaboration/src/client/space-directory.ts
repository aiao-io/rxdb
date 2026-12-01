/**
 * 空间目录（ADMIN-US-237）：地址里的空间标识、空间路由清单、上次位置与切换器的空间清单缓存。
 *
 * @remarks
 * 空间是服务端「团队标识 × 应用标识」一行。地址里的空间标识是一个路径段，可逆地编码这两项、不含空间名；
 * 三端的路由表与侧栏都从 {@link spaceRoutes} 生成，后续故事往清单里加段。分支不进地址（C08）：恢复的是该空间库里
 * 当前激活的分支。上次位置与清单缓存按用户存在 `localStorage`，只决定界面呈现，不作为授权。
 */
import type { Role } from '../roles.js';

/** 一个空间的稳定键。 */
export interface SpaceKey {
  readonly teamId: string;
  readonly appId: string;
}

/** 空间标识里两项之间的分隔符。 */
const separator = '~';
/** 原样保留的字符；其余（含 `_` 与分隔符）写成 `_` 加 4 位十六进制的 UTF-16 码元。全是 URI 非保留字符，路由器解码前后不变。 */
const plain = /[^A-Za-z0-9.-]/g;
const escapedPart = /^(?:[A-Za-z0-9.-]|_[0-9a-f]{4})+$/;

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

/** 空间路由子树里一段对应的协作分区。 */
export type SpaceSection = 'entities' | 'changes' | 'history' | 'notifications' | 'members';

/** 空间路由清单的一项。 */
export interface SpaceRoute {
  /** 地址段（相对 `/s/:space`）；带参数的段写成 `changes/:id` */
  readonly path: string;
  /** 挂载的分区 */
  readonly section: SpaceSection;
  /** 侧栏菜单项；带参数的段没有菜单项 */
  readonly menu: { readonly key: string; readonly label: string; readonly icon: string } | null;
  /** 需要的权限；没有时所有可读成员都可见（ADMIN-US-242 改为功能键） */
  readonly permission: 'manage' | null;
}

/** 空间路由子树的段，按菜单顺序；进入子树不带段时到第一段（实体页，应用再转到第一个实体）。 */
export const spaceRoutes: readonly SpaceRoute[] = Object.freeze([
  // 实体页（ADMIN-US-238）：菜单项由应用按空间库里的实体生成（侧栏的「数据」组），这里不带菜单项
  { path: 'entities', section: 'entities', menu: null, permission: null },
  { path: 'entities/:namespace/:name', section: 'entities', menu: null, permission: null },
  {
    path: 'changes',
    section: 'changes',
    menu: { key: 'space-changes', label: '变更请求', icon: 'git-pull-request' },
    permission: null
  },
  { path: 'changes/:id', section: 'changes', menu: null, permission: null },
  {
    path: 'history',
    section: 'history',
    menu: { key: 'space-history', label: '历史与审计', icon: 'history' },
    permission: null
  },
  {
    path: 'notifications',
    section: 'notifications',
    menu: { key: 'space-notifications', label: '通知', icon: 'bell' },
    permission: null
  },
  {
    path: 'members',
    section: 'members',
    menu: { key: 'space-members', label: '成员', icon: 'users' },
    permission: 'manage'
  }
] satisfies SpaceRoute[]);

/** 空间列表页的地址。 */
export const spaceListPath = '/s';

/**
 * 空间子树里某一段的地址。
 *
 * @param space - 空间
 * @param path - 子树里的段（不带前导斜杠）；缺省为第一段
 * @returns 站内地址，如 `/s/团队~应用/changes`
 */
export function spacePath(space: SpaceKey, path: string = spaceRoutes[0].path): string {
  return `${spaceListPath}/${encodeSpaceId(space)}/${path}`;
}

/**
 * 解析站内地址：是不是空间子树里的地址，是的话空间与子树里的段是什么。
 *
 * @param pathname - 站内地址（不带查询与片段）
 * @returns 空间与段；不是空间地址（含空间列表页 `/s`）时为 null
 */
export function parseSpacePath(pathname: string): { space: SpaceKey; path: string } | null {
  const match = /^\/s\/([^/]+)(?:\/(.*))?$/.exec(pathname);
  if (!match) return null;
  const space = decodeSpaceId(match[1]);
  return space ? { space, path: (match[2] ?? '').replace(/\/+$/, '') } : null;
}

/**
 * 子树里的段是否在路由清单里（带参数的段按形状匹配）。
 *
 * @param path - 子树里的段
 * @returns 是否在清单里
 */
export function isSpaceRoute(path: string): boolean {
  const parts = path.split('/');
  return spaceRoutes.some(route => {
    const pattern = route.path.split('/');
    return (
      pattern.length === parts.length && pattern.every((part, index) => part.startsWith(':') || part === parts[index])
    );
  });
}

/** 地址解析出的协作位置：空间（空间列表页为 null）、分区与 `changes/:id` 里的变更请求。 */
export interface SpaceRouteLocation {
  readonly space: SpaceKey | null;
  readonly section: SpaceSection;
  readonly changeId: string | null;
}

/**
 * 三端共用的地址解析：空间子树里的段不在路由清单里（含不带段）时给出改去的地址（清单里的第一段），
 * 三端路由按它替换当前地址。
 *
 * @param pathname - 站内地址
 * @returns 位置，以及要替换成的地址（不需要时为 null）
 */
export function spaceRouteOf(pathname: string): { location: SpaceRouteLocation; redirect: string | null } {
  const parsed = parseSpacePath(pathname);
  const first = spaceRoutes[0].section;
  if (!parsed) return { location: { space: null, section: first, changeId: null }, redirect: null };
  if (!isSpaceRoute(parsed.path))
    return { location: { space: parsed.space, section: first, changeId: null }, redirect: spacePath(parsed.space) };
  const [segment, id] = parsed.path.split('/');
  const route = spaceRoutes.find(item => item.path.split('/')[0] === segment)!;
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
 * 关掉页签栏里全部空间地址（`/s/…`）的页签，本机数据的页签不动（ADMIN-US-237 AC#9）：页签栏按设备共用，
 * 空间地址里有空间标识与变更请求标识，退出账号或换成另一个账号时不能留给下一个人。固定的空间页签先取消固定再关。
 *
 * @param tabs - 外壳的页签栏
 */
export function closeSpaceTabs(tabs: SpaceTabs): void {
  for (const tab of tabs.value.tabs.filter(item => item.url.startsWith(`${spaceListPath}/`))) {
    if (tab.pinned) tabs.togglePin(tab.key);
    tabs.close(tab.key);
  }
}

/** `localStorage` 的最小接口。 */
export interface DirectoryStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** 按用户记下的上次位置。 */
interface Locations {
  /** 最近进入的空间 */
  recent: SpaceKey | null;
  /** 各空间里最后停留的子树段，键是空间标识 */
  last: Record<string, string>;
  /** 本机数据最后停留的地址 */
  local: string | null;
}

const locationsKey = (userId: string) => `admin-collaboration-locations:${userId}`;

function readLocations(storage: DirectoryStorage, userId: string): Locations {
  const raw = storage.getItem(locationsKey(userId));
  const parsed = raw ? (JSON.parse(raw) as Partial<Locations>) : {};
  return { recent: parsed.recent ?? null, last: parsed.last ?? {}, local: parsed.local ?? null };
}

/**
 * 上次位置（ADMIN-US-237）：按用户记最近进入的空间、各空间里最后停留的地址与本机数据最后停留的地址。
 * `/collaboration` 重定向与切换器里点空间都按它进入。
 */
export class SpaceLocations {
  constructor(
    private readonly storage: DirectoryStorage,
    private readonly userId: string
  ) {}

  /**
   * 记下一次停留：空间地址记进该空间并把它设为最近空间；其他站内地址记为本机数据的位置（空间列表页不记）。
   *
   * @param pathname - 站内地址
   */
  visit(pathname: string): void {
    if (pathname === spaceListPath || pathname === `${spaceListPath}/`) return;
    const current = readLocations(this.storage, this.userId);
    const inSpace = parseSpacePath(pathname);
    const next: Locations =
      inSpace ?
        {
          ...current,
          recent: inSpace.space,
          last: { ...current.last, [encodeSpaceId(inSpace.space)]: inSpace.path }
        }
      : { ...current, local: pathname };
    this.storage.setItem(locationsKey(this.userId), JSON.stringify(next));
  }

  /**
   * 进入某个空间时去的地址：上次停留的段仍在路由清单里就回到它，否则到第一段。
   *
   * @param space - 空间
   * @returns 站内地址
   */
  entry(space: SpaceKey): string {
    const last = readLocations(this.storage, this.userId).last[encodeSpaceId(space)];
    return spacePath(space, last && isSpaceRoute(last) ? last : undefined);
  }

  /**
   * 旧地址 `/collaboration` 的去向：最近空间仍可访问时回到它的上次位置，否则空间列表页。
   *
   * @param accessible - 当前可访问的空间
   * @returns 站内地址
   */
  resume(accessible: readonly SpaceKey[]): string {
    const recent = readLocations(this.storage, this.userId).recent;
    const reachable = recent && accessible.some(space => sameSpace(space, recent));
    return reachable ? this.entry(recent) : spaceListPath;
  }

  /** 本机数据上次停留的地址；没有记录时为 `/`。 */
  local(): string {
    return readLocations(this.storage, this.userId).local ?? '/';
  }
}

/**
 * 两个空间键是否相同。
 *
 * @param a - 空间
 * @param b - 空间
 * @returns 团队与应用都相同
 */
export function sameSpace(a: SpaceKey, b: SpaceKey): boolean {
  return a.teamId === b.teamId && a.appId === b.appId;
}

/** 切换器里的一个空间：名称与我的角色。 */
export interface DirectoryEntry extends SpaceKey {
  readonly name: string;
  readonly role: Role | null;
}

/** 缓存的空间清单与取到的时间。 */
export interface DirectorySnapshot {
  readonly entries: readonly DirectoryEntry[];
  readonly fetchedAt: number;
}

const directoryKey = (userId: string) => `admin-collaboration-spaces:${userId}`;

/**
 * 切换器的空间清单缓存：按用户存，离线或读取失败时显示缓存并标时间；普通退出不清（按用户分键，其他账号读不到）。
 * 只决定界面呈现，不作为授权（C08）。
 */
export class SpaceDirectoryCache {
  constructor(
    private readonly storage: DirectoryStorage,
    private readonly userId: string
  ) {}

  /** 上次取到的清单；从未取到过时为 null。 */
  read(): DirectorySnapshot | null {
    const raw = this.storage.getItem(directoryKey(this.userId));
    return raw ? (JSON.parse(raw) as DirectorySnapshot) : null;
  }

  /**
   * 写入一次在线读到的清单。
   *
   * @param entries - 空间与我的角色
   * @param fetchedAt - 取到的时间
   */
  write(entries: readonly DirectoryEntry[], fetchedAt: number): void {
    this.storage.setItem(directoryKey(this.userId), JSON.stringify({ entries, fetchedAt } satisfies DirectorySnapshot));
  }

  /** 清掉这份缓存（「全部移除并退出」，ADMIN-US-234）。 */
  clear(): void {
    this.storage.removeItem(directoryKey(this.userId));
  }
}
