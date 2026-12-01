import { useRxDB } from '@aiao/rxdb-angular';
import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { parseSpacePath, spacePath } from '@rxdb-admin-template/collaboration/auth';
import { visibleEntityEntries } from '../entities/entity-registry';
@Component({
  selector: 'app-entity-shell',
  host: { style: 'display: contents' },
  imports: [RouterOutlet],
  template: `<div class="page-host" data-testid="entity-shell">
    @if (empty) {
      <div role="alert">{{ t('entity.none') }}</div>
    }
    <router-outlet />
  </div>`
})
export default class EntityShell {
  readonly t = useI18n().t;
  readonly entries = visibleEntityEntries(useRxDB().config.entities);
  readonly empty = this.entries.length === 0;
  constructor() {
    const router = inject(Router);
    const first = this.entries[0];
    const path = router.url.split(/[?#]/, 1)[0];
    const base = entityBase(path);
    if (first && path === base)
      void router.navigateByUrl(`${base}/${first.namespace}/${first.name}`, { replaceUrl: true });
  }
}

/**
 * 实体页的基地址（ADMIN-US-238）：本机数据是 `/entities`，空间子树里是 `/s/<空间标识>/entities`。
 * @param pathname - 当前地址
 * @returns 基地址（不带结尾斜杠）
 */
export function entityBase(pathname: string): string {
  const inSpace = parseSpacePath(pathname);
  return inSpace ? spacePath(inSpace.space, 'entities') : '/entities';
}
