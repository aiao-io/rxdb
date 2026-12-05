import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import LocalRedirect from './local-redirect';

/** 路由占位页：重定向的目标只需要能匹配到路由。 */
@Component({ selector: 'app-route-stub', template: '' })
class RouteStub {}

describe('过渡重定向到本机数据（ADMIN-US-237）', () => {
  let harness: RouterTestingHarness;
  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: 'dashboard', component: LocalRedirect },
          { path: 'search', component: LocalRedirect },
          { path: 'backup', component: LocalRedirect },
          { path: 'local/dashboard', component: RouteStub },
          { path: 'local/search', component: RouteStub },
          { path: 'local/backup', component: RouteStub }
        ])
      ]
    });
    harness = await RouterTestingHarness.create();
  });
  afterEach(() => TestBed.resetTestingModule());

  /** 打开地址，等重定向结束，返回最终的地址。 */
  async function open(url: string): Promise<string> {
    await harness.navigateByUrl(url);
    await harness.fixture.whenStable();
    return TestBed.inject(Router).url;
  }

  it.each(['dashboard', 'search', 'backup'])('/%s 到 /local/%s', async path => {
    expect(await open(`/${path}`)).toBe(`/local/${path}`);
  });

  it('保留查询参数与片段，替换当前地址', async () => {
    expect(await open('/search?q=1&page=2#top')).toBe('/local/search?q=1&page=2#top');
  });
});
