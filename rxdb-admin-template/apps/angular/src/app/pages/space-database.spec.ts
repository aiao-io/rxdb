import { RxDB, SyncType } from '@aiao/rxdb';
import { DEFAULT_DIALOG_CONFIG, Dialog } from '@angular/cdk/dialog';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SpaceDatabase } from './space-database';

vi.mock('@aiao/rxdb-i18n-angular', () => ({ useI18n: () => ({ t: (key: string) => key }) }));

describe('工作台里实体页的出口（ADMIN-US-238）', () => {
  let database: RxDB;
  beforeEach(() => {
    database = new RxDB({
      dbName: 'space-database-spec',
      entities: [],
      sync: { local: { adapter: 'sqlite-wasm' }, type: SyncType.None }
    });
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideRouter([])] });
  });
  afterEach(async () => {
    TestBed.resetTestingModule();
    await database.destroy();
  });

  it('在自己的注入器里重新提供工作台库与对话框服务：出口里的页面与详情对话框读写的都是工作台库', async () => {
    const fixture = TestBed.createComponent(SpaceDatabase);
    fixture.componentRef.setInput('database', database);
    await fixture.whenStable();
    expect(fixture.debugElement.injector.get(RxDB)).toBe(database);
    expect(fixture.debugElement.injector.get(Dialog)).not.toBe(TestBed.inject(Dialog));
    // 浏览器后退时对话框不自动关闭，由离开拦截决定（ADMIN-US-238 AC#4）
    expect(fixture.debugElement.injector.get(DEFAULT_DIALOG_CONFIG)).toMatchObject({
      closeOnNavigation: false,
      role: 'dialog',
      hasBackdrop: true
    });
  });

  it('有编辑权但还没打开分支：出口停用并提示先新建或打开分支；打开分支后放开', async () => {
    const fixture = TestBed.createComponent(SpaceDatabase);
    fixture.componentRef.setInput('database', database);
    fixture.componentRef.setInput('blocked', true);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('[data-testid="space-entity-blocked"]')?.textContent?.trim()).toBe('space.entityBlocked');
    expect(root.querySelector('router-outlet')?.parentElement?.hasAttribute('inert')).toBe(true);
    fixture.componentRef.setInput('blocked', false);
    await fixture.whenStable();
    expect(root.querySelector('[data-testid="space-entity-blocked"]')).toBeNull();
    expect(root.querySelector('router-outlet')?.parentElement?.hasAttribute('inert')).toBe(false);
  });
});
