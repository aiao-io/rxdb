import type { RxDB } from '@aiao/rxdb';
import { useRxDB } from '@aiao/rxdb-angular';
import { afterNextRender, Component, computed, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import {
  defaultSyncWorkbench,
  mountCollaboration,
  readAnonymousRecords,
  SpaceRouteBridge
} from '@rxdb-admin-template/collaboration';
import { authSession, spaceRouteOf } from '@rxdb-admin-template/collaboration/auth';
import { filter } from 'rxjs';
import { collaborationLabels } from '../entities/collaboration-labels';
import { ENTITIES } from '../entities/workbench-entities';
import { createTeamDatabase } from '../rxdb/team-database';
import { loginUrl } from '../shell/auth-gate';
import { workbenchShell } from '../shell/workbench-shell';
import { SpaceDatabase } from './space-database';

/** 路由地址里的路径部分（不带查询与片段）。 */
const pathOf = (url: string) => new URL(url, 'https://app.invalid').pathname;

/** 库实例的页面键：换空间或重新打开空间库之后，实体页整体重建（ADMIN-US-237）。 */
const databaseKeys = new WeakMap<RxDB, number>();
let nextDatabaseKey = 0;
function keyOf(database: RxDB): number {
  let key = databaseKeys.get(database);
  if (key === undefined) {
    key = ++nextDatabaseKey;
    databaseKeys.set(database, key);
  }
  return key;
}

/**
 * 空间列表页 `/s` 与空间子树 `/s/:space/…`（ADMIN-US-237）：一个宿主挂协作界面，空间、分区与变更请求来自地址
 * （经协作包的路由桥）；子树里的段不在路由清单里时替换成第一段。
 *
 * @remarks
 * 实体页（ADMIN-US-238）：协作界面只渲染上方的上下文区，下面的路由出口在 {@link SpaceDatabase} 里，它重新提供空间库，
 * 本机数据同一套实体壳与列表页读写空间库。
 */
@Component({
  selector: 'app-space-page',
  host: { style: 'display: contents' },
  imports: [SpaceDatabase],
  template: `<div class="flex min-h-0 flex-1 flex-col" data-testid="space-page">
    <div #host></div>
    @if (entities()) {
      @for (database of databases(); track keyOf(database)) {
        <app-space-database [blocked]="blocked()" [database]="database" />
      }
    }
  </div>`
})
export default class SpacePage {
  private readonly host = viewChild.required<ElementRef<HTMLDivElement>>('host');
  private readonly local = useRxDB();
  private readonly router = inject(Router);
  private readonly path = signal(pathOf(this.router.url));
  private readonly workbench = defaultSyncWorkbench();
  private readonly database = signal(this.workbench.spaceDatabase);
  readonly blocked = signal(false);
  readonly keyOf = keyOf;
  /** 当前地址是不是实体页。 */
  readonly entities = computed(() => spaceRouteOf(this.path()).location.section === 'entities');
  /** 0 或 1 个库：按库实例重建出口。 */
  readonly databases = computed(() => {
    const database = this.database();
    return database ? [database] : [];
  });
  constructor() {
    const destroy = inject(DestroyRef);
    const bridge = new SpaceRouteBridge(this.path(), (path, replace) => {
      void this.router.navigateByUrl(path, { replaceUrl: replace });
    });
    const sub = this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(event => {
      this.path.set(pathOf(event.urlAfterRedirects));
      bridge.follow(this.path());
    });
    destroy.onDestroy(() => sub.unsubscribe());
    bridge.follow(this.path());
    const follow = () => {
      this.database.set(this.workbench.spaceDatabase);
      this.blocked.set(this.workbench.access.can('edit') && !this.workbench.branchOpen);
    };
    destroy.onDestroy(this.workbench.subscribe(follow));
    afterNextRender(() => {
      const dispose = mountCollaboration(this.host().nativeElement, {
        session: authSession(),
        signIn: () => workbenchShell.navigate(loginUrl(window.location.pathname)),
        translate: (key, values) => workbenchShell.i18n.t(key, values),
        subscribeLanguage: listener => {
          const sub = workbenchShell.i18n.changes$.subscribe(listener);
          return () => sub.unsubscribe();
        },
        importAnonymous: schema => readAnonymousRecords(this.local, ENTITIES, schema),
        labels: collaborationLabels,
        createTeamDatabase,
        route: bridge
      });
      follow();
      destroy.onDestroy(dispose);
    });
  }
}
