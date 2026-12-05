import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { localDataPath } from '@rxdb-admin-template/collaboration/auth';

/**
 * 过渡重定向（ADMIN-US-237）：`/dashboard`、`/search`、`/backup` 在工作台的概览、搜索（ADMIN-US-247）与备份（ADMIN-US-268）
 * 交付之前到本机数据子树的同名页面，保留查询参数与片段。
 */
@Component({ selector: 'app-local-redirect', template: '', host: { style: 'display: contents' } })
export default class LocalRedirect {
  constructor() {
    const router = inject(Router);
    const { pathname, search, hash } = new URL(router.url, 'https://app.invalid');
    const target = localDataPath(pathname.replace(/^\/+/, ''));
    void router.navigateByUrl(`${target}${search}${hash}`, { replaceUrl: true });
  }
}
