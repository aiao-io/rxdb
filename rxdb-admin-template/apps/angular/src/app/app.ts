import { AdminLayoutComponent, AdminPageDirective } from '@aiao/rxdb-admin-angular';
import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterOutlet
} from '@angular/router';
import { LucideDatabase as Database, LucideDynamicIcon } from '@lucide/angular';
import {
  authSession,
  closeSpaceTabs,
  followSessionAccount,
  locationGrants,
  shellLocation
} from '@rxdb-admin-template/collaboration/auth';
import { filter, map } from 'rxjs';
import { AccountMenu } from './shell/account-menu';
import { loginUrl } from './shell/auth-gate';
import { PushableBadge } from './shell/pushable-badge';
import { SyncSlot } from './shell/sync-slot';
import { buildSpaceMenu, pushableBadgeOf } from './shell/workbench-menu';
import { bindWorkbenchNavigator, workbenchShell } from './shell/workbench-shell';

/**
 * 根组件：外壳布局（菜单、当前地址、导航状态交给后台布局，路由出口作为内容区），登录页在外壳之外单独渲染。
 *
 * @remarks
 * 本机工作台库已下线（ADMIN-US-267）：外壳根上不再创建、打开或注入本机库，侧栏只有工作台的菜单，命令面板的数据记录来源由工作台布局
 * 登记（ADMIN-US-247），换号判定与本页持有的账号比对（`followSessionAccount()`），不再读本机库的身份。
 */
@Component({
  selector: 'app-root',
  imports: [
    AdminLayoutComponent,
    AdminPageDirective,
    RouterOutlet,
    LucideDynamicIcon,
    AccountMenu,
    SyncSlot,
    PushableBadge
  ],
  template: `@if (loginPage()) {
      <router-outlet />
    } @else {
      <rxdb-admin-layout [menu]="menu()" [menuExtra]="menuExtra" [navigating]="navigating()" [url]="layoutUrl()">
        <svg [lucideIcon]="Database" [size]="16" aria-hidden="true" brandIcon></svg>
        <ng-template #menuExtra let-node>
          <!-- 工作台菜单（ADMIN-US-231）：「我的修改」入口与「数据」组各实体上的未推送条数；「用量与配额」入口上的接近上限标记（ADMIN-US-248） -->
          @if (pushableBadgeOf(node.id); as badge) {
            <app-pushable-badge [entity]="badge.entity" [usage]="badge.usage" />
          }
        </ng-template>
        <app-sync-slot headerEnd />
        <!-- 底部状态栏（ADMIN-US-249 候选阶段 D）：左侧分支芯片，右侧状态标识与上次检查时间 -->
        <app-sync-slot part="branch" statusBarStart />
        <app-sync-slot part="status" statusBarEnd />
        <!-- 通知铃铛（ADMIN-US-265）：槽位按位置信号只在工作台的页面上挂 -->
        <app-sync-slot headerEnd part="bell" />
        <app-account-menu headerEnd />
        <router-outlet *rxdbAdminPage />
      </rxdb-admin-layout>
    }`
})
export class App {
  private readonly router = inject(Router);
  private readonly i18n = useI18n();
  /** 外壳的位置信号（ADMIN-US-227）：侧栏的工作台菜单按它里面的权限决定成员页等（ADMIN-US-237）。 */
  private readonly here = signal(shellLocation.value);
  readonly Database = Database;
  readonly pushableBadgeOf = pushableBadgeOf;
  readonly url = toSignal(
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(event => event.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );
  /** 侧栏（ADMIN-US-237）：工作台的菜单按位置信号里的授权快照查功能权限表（ADMIN-US-242），命令面板读同一份菜单。 */
  readonly menu = computed(() => buildSpaceMenu(locationGrants(this.here()), this.i18n.t));
  /**
   * 交给外壳页签栏的地址：不含片段。页签栏把地址存进本机存储，邀请链接的片段（`#join=…`）里是明文令牌，
   * 不能留在那里（ADMIN-US-245）。
   */
  readonly layoutUrl = computed(() => this.url().split('#')[0]);
  /** 登录页在后台外壳之外单独渲染。 */
  readonly loginPage = computed(() => this.url().startsWith('/login'));
  readonly navigating = toSignal(
    this.router.events.pipe(
      filter(
        event =>
          event instanceof NavigationStart ||
          event instanceof NavigationEnd ||
          event instanceof NavigationCancel ||
          event instanceof NavigationError
      ),
      map(event => event instanceof NavigationStart)
    ),
    { initialValue: false }
  );
  constructor() {
    bindWorkbenchNavigator(url => void this.router.navigateByUrl(url));
    // 退出账号或会话失效：带着当前地址回到登录页。会话换成了另一个账号（别的页面登录了别人）：本页的工作台副本还是原账号的，
    // 重新载入，换到那个账号自己的副本（ADMIN-US-222 AC#4）。登录页自己会在登录之后整页跳转，这里不插手
    const onLoginPage = () => this.router.url.startsWith('/login');
    const stopFollow = followSessionAccount(authSession(), {
      closeTabs: () => closeSpaceTabs(workbenchShell.tabs),
      signedOut: () => {
        if (onLoginPage()) return;
        void this.router.navigateByUrl(
          loginUrl(`${window.location.pathname}${window.location.search}${window.location.hash}`)
        );
      },
      switched: () => {
        if (!onLoginPage()) window.location.reload();
      }
    });
    inject(DestroyRef).onDestroy(stopFollow);
    const unsubscribeHere = shellLocation.subscribe(() => this.here.set(shellLocation.value));
    inject(DestroyRef).onDestroy(unsubscribeHere);
  }
}
