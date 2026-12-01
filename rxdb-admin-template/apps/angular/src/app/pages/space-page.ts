import { useRxDB } from '@aiao/rxdb-angular';
import { afterNextRender, Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { mountCollaboration, readAnonymousRecords, SpaceRouteBridge } from '@rxdb-admin-template/collaboration';
import { authSession } from '@rxdb-admin-template/collaboration/auth';
import { filter } from 'rxjs';
import { collaborationLabels } from '../entities/collaboration-labels';
import { ENTITIES } from '../entities/workbench-entities';
import { createTeamDatabase } from '../rxdb/team-database';
import { loginUrl } from '../shell/auth-gate';
import { workbenchShell } from '../shell/workbench-shell';
import { useRenderTeamEditor } from './team-editor-renderer';

/** 路由地址里的路径部分（不带查询与片段）。 */
const pathOf = (url: string) => new URL(url, 'https://app.invalid').pathname;

/**
 * 空间列表页 `/s` 与空间子树 `/s/:space/…`（ADMIN-US-237）：一个宿主挂协作界面，空间、分区与变更请求来自地址
 * （经协作包的路由桥）；子树里的段不在路由清单里时替换成第一段。
 */
@Component({ selector: 'app-space-page', template: '<div #host></div>', host: { style: 'display: contents' } })
export default class SpacePage {
  private readonly host = viewChild.required<ElementRef<HTMLDivElement>>('host');
  private readonly database = useRxDB();
  private readonly renderEditor = useRenderTeamEditor();
  private readonly router = inject(Router);
  constructor() {
    const destroy = inject(DestroyRef);
    const bridge = new SpaceRouteBridge(pathOf(this.router.url), (path, replace) => {
      void this.router.navigateByUrl(path, { replaceUrl: replace });
    });
    const sub = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(event => bridge.follow(pathOf(event.urlAfterRedirects)));
    destroy.onDestroy(() => sub.unsubscribe());
    bridge.follow(pathOf(this.router.url));
    afterNextRender(() => {
      const dispose = mountCollaboration(this.host().nativeElement, {
        session: authSession(),
        signIn: () => workbenchShell.navigate(loginUrl(window.location.pathname)),
        translate: (key, values) => workbenchShell.i18n.t(key, values),
        subscribeLanguage: listener => {
          const sub = workbenchShell.i18n.changes$.subscribe(listener);
          return () => sub.unsubscribe();
        },
        importAnonymous: schema => readAnonymousRecords(this.database, ENTITIES, schema),
        labels: collaborationLabels,
        createTeamDatabase,
        renderEditor: this.renderEditor,
        route: bridge
      });
      destroy.onDestroy(dispose);
    });
  }
}
