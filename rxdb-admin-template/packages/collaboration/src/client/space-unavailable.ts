/**
 * 不可进入的说明页（ADMIN-US-237，D-25 改写）：工作台守卫不放行、或首次载入失败时显示，标识 `space-unavailable` 带 `data-reason`。
 *
 * @remarks
 * `not-member` 就是「还不是成员」页（契约 C12「一个工作台」）：读不到部署的工作区，此设备也没有该身份锁定的副本；页面里是
 * 邀请的落地卡片（挂载方经 `lead` 传入，显示在说明之上）与粘贴邀请链接的框（经 `extra`，在说明之下，ADMIN-US-245）。
 * ADMIN-US-240 把说明换成「还不是成员」的引导。
 * `no-access` 是曾是成员、此设备留有该身份锁定的副本，ADMIN-US-233 补上保留的未推送项数与出路；这一页同样给出落地卡片与粘贴框
 * （ADMIN-US-240：两页都给出从邀请链接加入的路径，被移出的人再收到新邀请时从这里重新加入）。每种原因都给出下一步；
 * 后续故事在同一组件上追加原因（ADMIN-US-242、ADMIN-US-250、ADMIN-US-234）。
 */
import { button, element, emptyState } from './elements.js';
import type { IconName } from './icons.js';
import { tx } from './translate.js';

/** 不能进入的原因。 */
export type SpaceUnavailableReason =
  'not-member' | 'no-access' | 'offline-first-entry' | 'locked' | 'load-failed' | 'locks-unavailable';

/** 说明页的下一步。 */
export interface SpaceUnavailableActions {
  /** 去登录页（回跳到当前地址） */
  readonly signIn: () => void;
  /** 重新进入（首次载入失败之后） */
  readonly retry: () => void;
}

/** 挂载说明页的选项。 */
export interface SpaceUnavailableOptions {
  readonly reason: SpaceUnavailableReason;
  readonly actions: SpaceUnavailableActions;
  /** 说明之后追加的内容（「还不是成员」页的粘贴邀请链接框） */
  readonly extra?: HTMLElement;
  /** 放在说明之前的内容（「还不是成员」页上的邀请落地卡片，ADMIN-US-245）；元素自己决定显示与否，始终是同一个元素 */
  readonly lead?: HTMLElement;
  /** `online` / `offline` 事件的来源（浏览器里是 `window`），登录入口随联网状态启停、不需刷新 */
  readonly events?: EventTarget;
  /** 当前是否联网；缺省读 `navigator.onLine` */
  readonly online?: () => boolean;
}

const content: Record<SpaceUnavailableReason, { icon: IconName; title: string; text: string }> = {
  'not-member': {
    icon: 'user-plus',
    title: '还不是成员',
    text: '需要先接受工作台管理员发来的邀请。登录不会自动成为管理员。'
  },
  'no-access': {
    icon: 'circle-x',
    title: '无权访问',
    text: '你已不是这个工作台的成员，此设备上的工作台副本已锁定。'
  },
  'offline-first-entry': {
    icon: 'cloud-off',
    title: '首次进入需要联网',
    text: '此设备还没有完成工作台的首次载入，联网后再进入。'
  },
  locked: {
    icon: 'lock',
    title: '需要重新登录验证',
    text: '工作台在此设备上的数据已锁定：联网登录同一账号、确认仍是成员后解锁。'
  },
  'locks-unavailable': {
    icon: 'circle-x',
    title: '浏览器不支持',
    text: '这个浏览器缺少多标签页协调所需的能力（Web Locks），无法进入工作台。请换用较新的浏览器。'
  },
  'load-failed': {
    icon: 'triangle-alert',
    title: '载入失败',
    text: '工作台的首次载入没有完成，此设备上不显示载入了一半的数据。可以重试。'
  }
};

/**
 * 挂载不可进入的说明页。
 *
 * @param host - 容器
 * @param options - 原因与下一步
 * @returns 卸载函数
 */
export function mountSpaceUnavailable(host: HTMLElement, options: SpaceUnavailableOptions): () => void {
  const { reason, actions } = options;
  const online = options.online ?? (() => navigator.onLine);
  const events = options.events ?? window;
  const { icon, title, text } = content[reason];
  const step = next();
  const page = emptyState(icon, title, text, step ? [step] : []);
  page.dataset['testid'] = 'space-unavailable';
  page.dataset['reason'] = reason;
  if (options.extra) page.append(options.extra);
  host.replaceChildren(...(options.lead ? [options.lead, page] : [page]));
  const signIn = page.querySelector<HTMLButtonElement>('[data-testid="space-unavailable-sign-in"]');
  const note = page.querySelector<HTMLElement>('[data-testid="space-unavailable-offline-note"]');
  /** 登录入口离线时可聚焦但停用并写明需要联网；恢复联网后不刷新即可用。 */
  const follow = () => {
    if (!signIn || !note) return;
    const offline = !online();
    signIn.setAttribute('aria-disabled', String(offline));
    note.hidden = !offline;
  };
  follow();
  events.addEventListener('online', follow);
  events.addEventListener('offline', follow);
  return () => {
    events.removeEventListener('online', follow);
    events.removeEventListener('offline', follow);
    host.replaceChildren();
  };

  /**
   * 页面上的下一步按钮：载入失败给「重试」，锁定给登录入口；其余原因的下一步写在说明里（`not-member` 与 `no-access` 的粘贴邀请链接框经 `extra`
   * 传入，`no-access` 的其余出路由 ADMIN-US-233 给出，`offline-first-entry` 写明首次进入需要联网）。
   */
  function next(): HTMLElement | null {
    if (reason === 'load-failed') return action('重试', actions.retry, 'refresh-cw', 'space-unavailable-retry');
    if (reason !== 'locked') return null;
    const wrapper = element('div', '', 'flex flex-col items-center gap-1');
    const login = action(
      '去登录',
      () => {
        if (online()) actions.signIn();
      },
      'log-in',
      'space-unavailable-sign-in'
    );
    const offlineNote = element('p', '需要联网后重新登录', 'text-sm text-base-content/70');
    offlineNote.id = 'space-unavailable-offline-note';
    offlineNote.dataset['testid'] = 'space-unavailable-offline-note';
    login.setAttribute('aria-describedby', offlineNote.id);
    wrapper.append(login, offlineNote);
    return wrapper;
  }
}

function action(label: string, run: () => void, icon: IconName, testid: string): HTMLButtonElement {
  const node = button(label, run, false, { tone: 'primary', icon });
  node.dataset['testid'] = testid;
  return node;
}

/** 说明页的标题（页面标题用，不含工作台名）。 */
export function spaceUnavailableTitle(reason: SpaceUnavailableReason): string {
  return tx(content[reason].title);
}
