import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { legacyWorkbenchPath } from '@rxdb-admin-template/collaboration/auth';

/**
 * 旧地址的重定向（ADMIN-US-237 AC#6）：`/collaboration`、`/s` 与 `/s/:空间` 到站点根，`/s/:空间/<段>` 到工作台的同名段；
 * 保留查询参数与邀请片段，替换当前地址，后退不回到旧地址。
 */
@Component({ selector: 'app-legacy-redirect', template: '', host: { style: 'display: contents' } })
export default class LegacyRedirect {
  constructor() {
    const router = inject(Router);
    const { pathname, search, hash } = new URL(router.url, 'https://app.invalid');
    const target = legacyWorkbenchPath(pathname) ?? '/';
    void router.navigateByUrl(`${target}${search}${hash}`, { replaceUrl: true });
  }
}
