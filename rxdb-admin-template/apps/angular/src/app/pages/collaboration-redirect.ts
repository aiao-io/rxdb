import { Component, DestroyRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { collaborationRedirect } from '@rxdb-admin-template/collaboration';
import { authSession } from '@rxdb-admin-template/collaboration/auth';

/**
 * 旧地址 `/collaboration`（ADMIN-US-237 AC#6）：去最近空间上次停留的页面，没有或已不可访问时去空间列表页；
 * 邀请片段带到空间列表页。替换当前地址，后退不回到旧地址。
 */
@Component({ selector: 'app-collaboration-redirect', template: '', host: { style: 'display: contents' } })
export default class CollaborationRedirect {
  constructor() {
    const router = inject(Router);
    let cancelled = false;
    inject(DestroyRef).onDestroy(() => {
      cancelled = true;
    });
    void collaborationRedirect(authSession(), window.location.hash).then(path => {
      if (!cancelled) void router.navigateByUrl(path, { replaceUrl: true });
    });
  }
}
