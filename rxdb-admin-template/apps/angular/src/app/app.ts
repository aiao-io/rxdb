import type { EntityType } from '@aiao/rxdb';
import { AdminLayoutComponent, AdminPageDirective } from '@aiao/rxdb-admin-angular';
import { useCount, useRxDB, type RxDBResource } from '@aiao/rxdb-angular';
import { useI18n } from '@aiao/rxdb-i18n-angular';
import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  Injector,
  input,
  runInInjectionContext,
  signal,
  type OnInit
} from '@angular/core';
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
  isLocalDataPath,
  locationGrants,
  opensLocalLibraryOnEntry,
  shellLocation
} from '@rxdb-admin-template/collaboration/auth';
import { prepareOfflineShell } from '@rxdb-admin-template/collaboration/offline-shell';
import { filter, map } from 'rxjs';
import { findWorkbenchEntity, visibleEntityEntries, type WorkbenchEntityEntry } from './entities/entity-registry';
import { AccountMenu } from './shell/account-menu';
import { loginUrl } from './shell/auth-gate';
import { PushableBadge } from './shell/pushable-badge';
import { createRecordSearchSource } from './shell/record-search';
import { SyncSlot } from './shell/sync-slot';
import { buildLocalMenu, buildSpaceMenu, entryOfMenuId, pushableBadgeOf } from './shell/workbench-menu';
import { bindWorkbenchNavigator, workbenchShell } from './shell/workbench-shell';

@Component({
  selector: 'app-count-value',
  host: { style: 'display: contents' },
  template: `<span class="badge badge-ghost badge-xs">{{ count?.value() ?? 0 }}</span>`
})
export class CountValue implements OnInit {
  private readonly db = useRxDB();
  private readonly injector = inject(Injector);
  readonly entry = input.required<WorkbenchEntityEntry>();
  count: RxDBResource<number> | undefined;
  ngOnInit(): void {
    const entity = findWorkbenchEntity(
      this.db.config.entities,
      this.entry().namespace,
      this.entry().name
    ) as EntityType;
    this.count = runInInjectionContext(this.injector, () =>
      useCount(entity, { where: { combinator: 'and', rules: [] } })
    );
  }
}

@Component({
  selector: 'app-entity-count',
  imports: [CountValue],
  host: { style: 'display: contents' },
  template: `@if (connected()) {
    <app-count-value [entry]="entry()" />
  }`
})
export class EntityCount {
  readonly entry = input.required<WorkbenchEntityEntry>();
  readonly connected = toSignal(useRxDB().adapterConnected$('sqlite-wasm'), { initialValue: false });
}

@Component({
  selector: 'app-root',
  imports: [
    AdminLayoutComponent,
    AdminPageDirective,
    RouterOutlet,
    LucideDynamicIcon,
    EntityCount,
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
          @if (entryOfMenuId(entries, node.id); as entry) {
            <app-entity-count [entry]="entry" />
          }
          <!-- 工作台菜单（ADMIN-US-231）：「我的修改」入口与「数据」组各实体上的未推送条数；「用量与配额」入口上的接近上限标记（ADMIN-US-248） -->
          @if (pushableBadgeOf(node.id); as badge) {
            <app-pushable-badge [entity]="badge.entity" [usage]="badge.usage" />
          }
        </ng-template>
        <!-- 本机数据（未同步）的页面上没有同步组（ADMIN-US-237 AC#3、AC#12）；内核仍留在工作台，回执与通知照收 -->
        @if (!local()) {
          <app-sync-slot headerEnd />
        }
        <!-- 底部状态栏（ADMIN-US-249 候选阶段 D）：左侧分支芯片，右侧状态标识与上次检查时间；本机数据子树里没有 -->
        @if (!local()) {
          <app-sync-slot part="branch" statusBarStart />
        }
        @if (!local()) {
          <app-sync-slot part="status" statusBarEnd />
        }
        <!-- 通知铃铛（ADMIN-US-265）：槽位按位置信号只在工作台的页面上挂 -->
        <app-sync-slot part="bell" headerEnd />
        <app-account-menu headerEnd />
        <router-outlet *rxdbAdminPage />
      </rxdb-admin-layout>
    }`
})
export class App {
  private readonly db = useRxDB();
  private readonly router = inject(Router);
  private readonly i18n = useI18n();
  /** 外壳的位置信号（ADMIN-US-227）：侧栏的工作台菜单按它里面的权限决定成员页等（ADMIN-US-237）。 */
  private readonly here = signal(shellLocation.value);
  /** 当前地址在不在本机数据子树里（`/local/…`）。 */
  protected readonly local = computed(() => isLocalDataPath(new URL(this.url(), 'https://app.invalid').pathname));
  readonly Database = Database;
  readonly entries = visibleEntityEntries(this.db.config.entities);
  readonly entryOfMenuId = entryOfMenuId;
  readonly pushableBadgeOf = pushableBadgeOf;
  readonly url = toSignal(
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(event => event.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );
  /**
   * 侧栏（ADMIN-US-237）：本机数据子树里是本机数据的菜单，其余是工作台的菜单；工作台的菜单按位置信号里的授权快照查功能权限表
   * （ADMIN-US-242），命令面板读同一份菜单。
   */
  readonly menu = computed(() => {
    if (this.local()) return buildLocalMenu(this.db.config.entities, this.i18n.t);
    return buildSpaceMenu(locationGrants(this.here()), this.i18n.t);
  });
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
    // 退出账号或会话失效：带着当前地址回到登录页。会话换成了另一个账号（别的页面登录了别人）：本页的工作台库还是原账号的，
    // 重新载入，换到那个账号自己的库（ADMIN-US-222）。登录页自己会在登录之后整页跳转，这里不插手
    const session = authSession();
    let previous = session.user?.id ?? null;
    const follow = () => {
      // 退出或换成另一个账号：关掉工作台地址的页签（页签栏按设备共用，ADMIN-US-237 AC#9）
      const next = session.user?.id ?? null;
      if (previous && next !== previous) closeSpaceTabs(workbenchShell.tabs);
      previous = next;
      if (this.router.url.startsWith('/login')) return;
      if (!session.user)
        void this.router.navigateByUrl(
          loginUrl(`${window.location.pathname}${window.location.search}${window.location.hash}`)
        );
      else if (session.user.id !== this.db.config.identity?.subject) window.location.reload();
    };
    session.addEventListener('identity', follow);
    inject(DestroyRef).onDestroy(() => session.removeEventListener('identity', follow));
    // 命令面板的记录搜索查的是本机数据库：只在本机数据子树里登记（工作台的搜索归 ADMIN-US-247）
    const stop = effect(onCleanup => {
      this.i18n.locale();
      if (!this.local()) return;
      onCleanup(
        workbenchShell.palette.registerSource(
          createRecordSearchSource(this.db, url => void this.router.navigateByUrl(url), this.i18n.t)
        )
      );
    });
    inject(DestroyRef).onDestroy(() => stop.destroy());
    const unsubscribeHere = shellLocation.subscribe(() => this.here.set(shellLocation.value));
    inject(DestroyRef).onDestroy(unsubscribeHere);
    // 离线外壳（ADMIN-US-237 AC#10）：本机数据子树里，本机数据的库连上之后把已加载的资源交给离线外壳缓存，本机数据的页面
    // 离线也打得开（工作台路由由协作界面在工作台库打开之后准备）。只含它的轻量子入口，不把协作代码带进首屏
    // 备份页除外：它的恢复只支持还没连接的空库，外壳抢先连上会让恢复被拒（opensLocalLibraryOnEntry）
    const adapter = this.db.config.sync.local?.adapter;
    if (adapter) {
      const opensLocalLibrary = computed(() =>
        opensLocalLibraryOnEntry(new URL(this.url(), 'https://app.invalid').pathname)
      );
      const prepare = effect(() => {
        if (!opensLocalLibrary()) return;
        void this.db
          .connect(adapter)
          .then(() => prepareOfflineShell())
          .catch((error: unknown) => console.error('离线外壳准备失败', error));
      });
      inject(DestroyRef).onDestroy(() => prepare.destroy());
    }
  }
}
