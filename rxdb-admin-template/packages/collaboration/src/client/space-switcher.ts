/**
 * 空间切换器的下拉面板（ADMIN-US-237）：本机数据（未同步）、我加入的团队空间及我的角色、「接受邀请…」。
 *
 * @remarks
 * 由轻量入口里的位置开关在展开时动态导入（首屏不带它）。在线时读两次只读投影（空间清单与本人的成员行），结果连同取到时间
 * 按用户缓存；离线或读取失败时显示缓存并标时间，从未取到过时只列本机数据与当前所在的空间。缓存只决定界面呈现，不作为授权（C08）。
 */
import { supabaseReadSource } from '../read-source.js';
import { CollaborationReader } from '../reader.js';
import { roleLabel, roleOf } from '../roles.js';
import { element } from './elements.js';
import { dateTime } from './format.js';
import type { AuthSession } from './session.js';
import type { ShellLocation } from './shell-location.js';
import {
  sameSpace,
  SpaceDirectoryCache,
  spaceListPath,
  SpaceLocations,
  type DirectoryEntry,
  type DirectoryStorage,
  type SpaceKey
} from './space-directory.js';
import { tx } from './translate.js';

/** 渲染面板的选项。 */
export interface SpaceSwitcherOptions {
  readonly session: Pick<AuthSession, 'user' | 'online' | 'auth'>;
  /** 当前位置（开关显示的那一个） */
  readonly location: ShellLocation;
  /** 应用的路由导航 */
  readonly navigate: (path: string) => void;
  /** 收起面板 */
  readonly close: () => void;
  readonly storage?: DirectoryStorage;
  readonly now?: () => number;
  /** 读空间清单与我的角色；缺省经会话的 Supabase 客户端读只读投影 */
  readonly read?: (userId: string) => Promise<DirectoryEntry[]>;
}

/** 接受邀请表单里邀请链接输入框的标识：「接受邀请…」导航到空间列表页后把焦点放到它上面。 */
export const invitationInputTestId = 'invitation-link-input';

/**
 * 在面板里渲染切换器的清单；在线时随后刷新一次。
 *
 * @param panel - 面板元素
 * @param options - 会话、当前位置与导航
 * @returns 停止（面板收起后迟到的读取结果不再渲染）
 */
export function renderSpaceSwitcher(panel: HTMLElement, options: SpaceSwitcherOptions): () => void {
  const storage = options.storage ?? window.localStorage;
  const userId = options.session.user?.id ?? null;
  const cache = userId ? new SpaceDirectoryCache(storage, userId) : null;
  const locations = userId ? new SpaceLocations(storage, userId) : null;
  let stopped = false;
  let failed = false;
  // 会话层跟随联网状态有延迟：浏览器已经报离线时直接按离线呈现，不去读（读不到也要等重试）
  const online = options.session.online && navigator.onLine;
  const draw = () => {
    if (stopped) return;
    // 读到新清单时整份重绘：键盘正停在清单里的某一项上就把焦点放回同一位置的那一项
    const items = () => [...panel.querySelectorAll<HTMLElement>('button')];
    const focused = items().findIndex(item => item === document.activeElement);
    panel.replaceChildren(...content(cache?.read() ?? null, !online || failed));
    if (focused >= 0) items()[Math.min(focused, items().length - 1)]?.focus();
  };
  draw();
  if (userId && online) {
    const read = options.read ?? (id => readDirectory(options.session, id));
    void read(userId)
      .then(entries => cache?.write(entries, (options.now ?? Date.now)()))
      .catch(() => {
        failed = true;
      })
      .finally(draw);
  }
  return () => {
    stopped = true;
  };

  function content(snapshot: ReturnType<SpaceDirectoryCache['read']>, stale: boolean): HTMLElement[] {
    const list = element('ul', '', 'menu w-72 gap-0.5 p-1');
    list.append(
      item('本机数据（未同步）', null, options.location.kind === 'local', 'space-switcher-local', () => {
        options.navigate(locations?.local() ?? '/');
      })
    );
    for (const entry of entries(snapshot))
      list.append(
        item(entry.name, entry, isCurrent(entry), 'space-switcher-space', () =>
          options.navigate(locations ? locations.entry(entry) : spaceListPath)
        )
      );
    const accept = item('接受邀请…', null, false, 'space-switcher-accept', () => {
      options.navigate(spaceListPath);
      focusWhenReady(`[data-testid="${invitationInputTestId}"]`);
    });
    accept.classList.add('border-t', 'border-base-300', 'mt-1', 'pt-1');
    list.append(accept);
    const parts: HTMLElement[] = [list];
    const note = noteOf(snapshot, stale);
    if (note) parts.push(note);
    return parts;
  }

  /** 清单里的空间：取到过就用缓存；从未取到过时只有当前所在的空间（名称与角色取自位置信号）。 */
  function entries(snapshot: ReturnType<SpaceDirectoryCache['read']>): readonly DirectoryEntry[] {
    if (snapshot) return snapshot.entries;
    const here = options.location;
    return here.kind === 'space' ? [{ teamId: here.teamId, appId: here.appId, name: here.name, role: here.role }] : [];
  }

  function isCurrent(space: SpaceKey): boolean {
    const here = options.location;
    return here.kind === 'space' && sameSpace(here, space);
  }

  function noteOf(snapshot: ReturnType<SpaceDirectoryCache['read']>, stale: boolean): HTMLElement | null {
    if (!snapshot && !online) return note('空间列表需要联网后才能取到', 'space-switcher-unavailable');
    if (snapshot && stale)
      return note(
        tx('这是上次更新的空间列表（{v0}）', { v0: dateTime(snapshot.fetchedAt) }),
        'space-switcher-cached',
        true
      );
    return null;
  }

  function item(
    label: string,
    space: DirectoryEntry | null,
    current: boolean,
    testid: string,
    choose: () => void
  ): HTMLLIElement {
    const li = element('li');
    const action = element('button', '', 'flex w-full items-center gap-2 text-start');
    action.type = 'button';
    action.dataset['testid'] = testid;
    if (space) {
      action.dataset['teamId'] = space.teamId;
      action.dataset['appId'] = space.appId;
    }
    const name = element('span', label, 'min-w-0 flex-1 truncate', !!space);
    // 空间名是用户内容：不经词条表，停用词扫描也跳过它（ADMIN-US-228）
    if (space) name.dataset['userContent'] = 'true';
    action.append(name);
    if (space?.role) action.append(element('span', roleLabel(space.role), 'text-xs text-base-content/70'));
    if (current) {
      action.setAttribute('aria-current', 'true');
      action.append(element('span', '当前', 'badge badge-sm badge-ghost'));
    }
    action.addEventListener('click', () => {
      options.close();
      choose();
    });
    li.append(action);
    return li;
  }
}

function note(text: string, testid: string, literal = false): HTMLElement {
  const node = element('p', text, 'px-3 pb-2 text-xs text-base-content/70', literal);
  node.dataset['testid'] = testid;
  return node;
}

/** 导航之后页面异步渲染：等目标元素出现再把焦点放上去（最多等两秒）。 */
function focusWhenReady(selector: string, deadline = Date.now() + 2000): void {
  const target = document.querySelector<HTMLElement>(selector);
  if (target) {
    target.focus();
    return;
  }
  if (Date.now() < deadline) requestAnimationFrame(() => focusWhenReady(selector, deadline));
}

/** 在线读空间清单与本人的成员行，按成员行的权限换成角色。 */
async function readDirectory(session: SpaceSwitcherOptions['session'], userId: string): Promise<DirectoryEntry[]> {
  const client = session.auth;
  if (!client) throw new Error('space switcher: the session has no Supabase client');
  const reader = new CollaborationReader(() => supabaseReadSource(client));
  const [spaces, memberships] = await Promise.all([reader.workspaces(), reader.memberships(userId)]);
  return spaces.map(space => {
    const member = memberships.find(row => sameSpace(row, space));
    return {
      teamId: space.teamId,
      appId: space.appId,
      name: space.name,
      role: member ? roleOf(member.permissions) : null
    };
  });
}

/**
 * 旧地址 `/collaboration` 的去向（ADMIN-US-237 AC#6）：最近进入的空间仍可访问时回到它上次停留的页面，否则空间列表页；
 * 地址里的邀请片段（`#join=…`）带到空间列表页。离线或读取失败时到空间列表页。
 *
 * @param session - 全局会话
 * @param hash - 旧地址的片段
 * @param storage - 上次位置的存储；缺省 `localStorage`
 * @returns 站内地址
 */
export async function collaborationRedirect(
  session: SpaceSwitcherOptions['session'],
  hash: string,
  storage: DirectoryStorage = window.localStorage
): Promise<string> {
  if (hash.startsWith('#join=')) return `${spaceListPath}${hash}`;
  const userId = session.user?.id;
  const client = session.auth;
  if (!userId || !client || !session.online) return spaceListPath;
  const reader = new CollaborationReader(() => supabaseReadSource(client));
  const accessible = await reader.workspaces().catch(() => []);
  return new SpaceLocations(storage, userId).resume(accessible);
}
