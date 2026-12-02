import { roleLabel, type Role } from '../roles.js';
import { alert, avatar, button, dropdown, element, statusDot } from './elements.js';
import { icon } from './icons.js';
import { authSession, type AuthSession } from './session.js';
import { shellLocation, type ShellLocationSignal } from './shell-location.js';
import { tx, useTranslation, type Translate } from './translate.js';

/** 挂载顶栏账号菜单时的选项；三端应用传入的内容对称。 */
export interface AccountMenuOptions {
  /** 全局登录会话，默认 {@link authSession}。 */
  session?: AuthSession;
  /** 应用的翻译函数，约定同 `mountCollaboration`。 */
  translate?: Translate;
  /** 订阅应用的语言切换，收到通知后重绘；返回取消订阅函数。 */
  subscribeLanguage?: (listener: () => void) => () => void;
  /** 应用内跳转。 */
  navigate: (url: string) => void;
  /** 当前地址（路径 + 查询 + 片段）：未登录时点「登录」，登录后回到这里。 */
  currentUrl: () => string;
  /**
   * 本机数据（未同步）子树的地址（ADMIN-US-237 AC#12）：给出时菜单里有「本机数据（未同步）」，点它到这里；
   * ADMIN-US-267 下线本机工作台库时不再给出。
   */
  localDataPath?: string;
  /** 外壳的位置信号（ADMIN-US-227），默认是全应用共用的 {@link shellLocation}：「我的角色」读其中工作台的角色。 */
  location?: ShellLocationSignal;
}

/**
 * 后台外壳顶栏右侧的账号菜单（全局认证的入口）：未登录时是「登录」，登录后只显示头像（D-26：可访问名称与悬停提示带邮箱），
 * 展开后有邮箱、登录状态与我的角色（ADMIN-US-241）、「本机数据（未同步）」入口（ADMIN-US-237）与「退出账号」。
 * 登录后直接进入工作台，没有空间清单（D-25）。
 *
 * @remarks
 * 「我的角色」只订阅轻量入口里的位置信号，不导入同步工作台内核（菜单首屏就加载）：信号里的角色来自工作台本机库的授权快照，
 * 快照变化时内核改写它，菜单随之重绘；在本机数据里没有这一行，授权未知（角色为空）时显示「角色未知」。
 * 退出经全局会话：先跑登记过的退出前检查（例如团队协作的编辑界面还有没保存的输入），被拒绝时原因显示在菜单里；
 * 退出成功之后由应用的路由把页面带到登录页。点在菜单外或按 Esc 收起菜单。
 * @param host 承载菜单的容器元素（外壳顶栏的扩展位）；卸载时清空。
 * @param options 会话、翻译、跳转与菜单入口。
 * @returns 卸载函数。
 */
export function mountAccount(host: HTMLElement, options: AccountMenuOptions): () => void {
  useTranslation(options.translate);
  const session = options.session ?? authSession();
  const where = options.location ?? shellLocation;
  let failure = '';
  let disposed = false;
  function render() {
    if (disposed) return;
    const open = host.querySelector<HTMLDetailsElement>('details')?.open ?? false;
    host.replaceChildren(session.user ? menu(open) : signIn());
  }
  function signIn(): HTMLElement {
    return button(
      '登录',
      () => options.navigate(`/login?redirect=${encodeURIComponent(options.currentUrl())}`),
      false,
      { tone: 'ghost', icon: 'log-in' }
    );
  }
  function menu(open: boolean): HTMLElement {
    const email = session.user!.email;
    const { details, summary, panel } = dropdown(
      'btn btn-ghost btn-sm gap-2 text-sm font-medium',
      'div',
      'z-50 w-72 space-y-2 rounded-box border border-base-300 bg-base-100 p-2 text-base-content shadow-lg',
      'end'
    );
    details.setAttribute('data-testid', 'account-menu');
    details.open = open;
    // 顶栏只显示头像（D-26 第 2 项）：可访问名称由内容给出（「账号：」+ 邮箱，后者只给读屏），不用 aria-label，
    // 免得与头像首字母这样的可见文字对不上；悬停提示是邮箱
    summary.className = 'btn btn-ghost btn-sm btn-circle';
    summary.title = email;
    summary.append(
      element('span', tx('账号：{v0}', { v0: '' }), 'sr-only', true),
      avatar(email, 'xs'),
      element('span', email, 'sr-only', true)
    );
    const identity = element('div', '', 'flex items-center gap-3 px-2 py-2');
    const text = element('div', '', 'min-w-0');
    const status = element('p', '', 'flex items-center gap-1.5 text-xs text-base-content/70');
    status.append(
      statusDot(session.online ? 'success' : 'warning'),
      element('span', session.online ? '已登录' : '离线 · 使用上次验证过的身份')
    );
    text.append(element('p', email, 'truncate text-sm font-medium', true), status);
    const here = where.value;
    if (here.kind === 'space') text.append(roleRow(here.role));
    identity.append(avatar(email, 'md'), text);
    const list = element('ul', '', 'menu w-full p-0');
    if (options.localDataPath) list.append(localData(options.localDataPath));
    const logout = element('li');
    const out = element('button', '');
    out.type = 'button';
    out.append(icon('log-out'), element('span', '退出账号'));
    out.addEventListener('click', () => {
      failure = '';
      void session.logout().catch((error: unknown) => {
        failure = error instanceof Error ? error.message : '操作失败';
        render();
      });
    });
    logout.append(out);
    list.append(logout);
    panel.append(identity, element('div', '', 'h-px bg-base-300'), list);
    if (failure) panel.append(alert(failure, 'warning'));
    return details;
  }
  /** 「我的角色」：读位置信号里工作台的角色（授权快照），授权未知时写明角色未知（ADMIN-US-241）。 */
  function roleRow(role: Role | null): HTMLElement {
    const row = element(
      'p',
      role ? tx('我的角色：{v0}', { v0: tx(roleLabel(role)) }) : tx('角色未知'),
      'text-xs text-base-content/70',
      true
    );
    row.dataset['testid'] = 'account-role';
    row.dataset['role'] = role ?? 'unknown';
    return row;
  }
  /** 「本机数据（未同步）」：到本机数据子树，收起菜单（ADMIN-US-237 AC#12）。 */
  function localData(path: string): HTMLLIElement {
    const item = element('li');
    const link = element('button', '');
    link.type = 'button';
    link.dataset['testid'] = 'account-local-data';
    link.append(icon('hard-drive'), element('span', '本机数据（未同步）'));
    link.addEventListener('click', () => {
      const details = host.querySelector('details');
      if (details) details.open = false;
      options.navigate(path);
    });
    item.append(link);
    return item;
  }
  const close = (event: Event) => {
    const details = host.querySelector('details');
    if (details?.open && !(event.target instanceof Node && details.contains(event.target))) details.open = false;
  };
  /** Esc 收起：挂在 document 上，焦点 Tab 出菜单或重绘后落到 body 上也能收起；焦点原本在菜单里时才交回开关。 */
  const escape = (event: KeyboardEvent) => {
    const details = host.querySelector('details');
    if (event.key !== 'Escape' || !details?.open) return;
    const inside = event.target instanceof Node && details.contains(event.target);
    details.open = false;
    if (inside) details.querySelector<HTMLElement>('summary')?.focus();
  };
  host.className = 'contents';
  session.addEventListener('change', render);
  const unsubscribeLocation = where.subscribe(render);
  document.addEventListener('click', close);
  document.addEventListener('keydown', escape);
  const unsubscribeLanguage = options.subscribeLanguage?.(render);
  render();
  return () => {
    disposed = true;
    session.removeEventListener('change', render);
    unsubscribeLocation();
    document.removeEventListener('click', close);
    document.removeEventListener('keydown', escape);
    unsubscribeLanguage?.();
    host.replaceChildren();
  };
}
