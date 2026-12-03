import type { RelationFieldActionContext } from '@aiao/rxdb-model';
import { EntityListComponent } from '@aiao/rxdb-model-angular';
import {
  Component,
  computed,
  input,
  output,
  provideZonelessChangeDetection,
  signal,
  type TemplateRef
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  offerLocalImport,
  recordIdsFilter,
  recordListSearch,
  registerSpaceUnsavedSink,
  shellLocation
} from '@rxdb-admin-template/collaboration/auth';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import EntityListPage from './entity-list-page';

vi.mock('@aiao/rxdb-i18n-angular', () => ({
  useI18n: () => ({ t: (key: string, values?: object) => (values ? `${key}:${JSON.stringify(values)}` : key) })
}));
/** 该实体不带条件的记录数（`useCount` 的替身）：`null` 是还没数完。 */
const counting = vi.hoisted(() => ({ total: null as number | null, queries: [] as unknown[] }));
vi.mock('@aiao/rxdb-angular', () => ({
  useRxDB: () => ({ config: { entities: [] } }),
  useCount: (_entity: unknown, options: unknown) => {
    counting.queries.push(options);
    return {
      value: signal(counting.total ?? 0),
      hasValue: signal(counting.total !== null),
      isLoading: signal(counting.total === null)
    };
  }
}));
vi.mock('../entities/entity-registry', () => ({ findWorkbenchEntity: () => ({}) }));

/** 实体列表的替身：把收到的初始筛选与固定条件写出来。 */
@Component({
  // 替身替换页面模板里的平台组件，必须与它同一个选择器
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'rxdb-entity-list',
  template: `<pre data-testid="entity-list-probe">{{ state() }}</pre>`
})
class EntityListProbe {
  readonly name = input('');
  readonly namespace = input('');
  readonly fixedQuery = input<unknown>(undefined);
  readonly initialFilter = input<string | undefined>(undefined);
  readonly relationFieldAction = input<TemplateRef<RelationFieldActionContext>>();
  readonly dirtyChange = output<boolean>();
  readonly state = computed(() =>
    JSON.stringify({ initialFilter: this.initialFilter() ?? null, fixedQuery: this.fixedQuery() ?? null })
  );
}

/** 400 个记录标识：编码后超过放进地址的阈值。 */
const many = Array.from({ length: 400 }, (_, index) => `record-${index}`);

/** 导航到实体页，返回页面根元素与读实体列表入参的函数。 */
async function page(url: string) {
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  const root = harness.routeNativeElement as HTMLElement;
  const probe = () =>
    JSON.parse(root.querySelector('[data-testid="entity-list-probe"]')?.textContent ?? '{}') as {
      initialFilter: string | null;
      fixedQuery: unknown;
    };
  return { harness, root, probe };
}

/** 工作台的实体页在站点根下，本机数据的在 `/local` 子树里（ADMIN-US-237）；两处是同一个页面，实体列表换成替身。 */
function configureEntityRoutes(): void {
  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideRouter([
        { path: 'entities/:namespace/:name', component: EntityListPage },
        { path: 'local/entities/:namespace/:name', component: EntityListPage }
      ])
    ]
  });
  TestBed.overrideComponent(EntityListPage, {
    remove: { imports: [EntityListComponent] },
    add: { imports: [EntityListProbe] }
  });
}

describe('实体页的记录清单与筛选入参（ADMIN-US-238 AC#5、AC#10）', () => {
  beforeEach(configureEntityRoutes);
  afterEach(() => TestBed.resetTestingModule());

  it('地址的 filter 参数原样作为列表的初始筛选，没有固定条件与记录清单的说明', async () => {
    const { root, probe } = await page(`/entities/assets/Asset${recordListSearch(['a', 'missing'])}`);
    expect(probe()).toEqual({ initialFilter: JSON.stringify(recordIdsFilter(['a', 'missing'])), fixedQuery: null });
    expect(root.querySelector('[data-testid="space-entity-record-list"]')).toBeNull();
  });

  it('经内核暂存的记录清单：只列出清单里的记录并写明条数；点「显示全部」去掉清单，列出全部记录', async () => {
    const search = recordListSearch(many, () => 'spec-key');
    const { harness, root, probe } = await page(`/entities/assets/Asset${search}`);
    expect(probe().fixedQuery).toEqual(recordIdsFilter(many));
    const notice = root.querySelector('[data-testid="space-entity-record-list"]');
    expect(notice?.getAttribute('role')).toBe('status');
    expect(notice?.textContent).toContain('"count":400');
    root.querySelector<HTMLButtonElement>('[data-testid="space-entity-show-all"]')?.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/entities/assets/Asset');
    expect(root.querySelector('[data-testid="space-entity-record-list"]')).toBeNull();
    expect(probe().fixedQuery).toBeNull();
  });

  it('刷新后（暂存里已没有这份清单）列出全部记录，并提示这份记录清单已失效', async () => {
    const { root, probe } = await page('/entities/assets/Asset?records=gone');
    expect(probe().fixedQuery).toBeNull();
    expect(root.querySelector('[data-testid="space-entity-record-list-expired"]')?.textContent?.trim()).toBe(
      'space.recordListExpired'
    );
    expect(root.querySelector('[data-testid="space-entity-show-all"]')).toBeNull();
  });
});

describe('工作台路由与本机数据子树里的同一个页面（ADMIN-US-237、ADMIN-US-238 AC#4）', () => {
  beforeEach(configureEntityRoutes);
  afterEach(() => {
    shellLocation.set({ kind: 'local' });
    TestBed.resetTestingModule();
  });

  /** 实体列表替身里报出一次未保存状态。 */
  function reportDirty(harness: RouterTestingHarness, dirty: boolean): void {
    const probe = harness.fixture.debugElement.query(By.directive(EntityListProbe))
      .componentInstance as EntityListProbe;
    probe.dirtyChange.emit(dirty);
  }

  it('工作台路由里：未保存状态标在根元素上并报给协作界面，授权已知且没有编辑权时常驻只读说明', async () => {
    const sink = vi.fn<(dirty: boolean) => void>();
    const unregister = registerSpaceUnsavedSink(sink);
    shellLocation.set({
      kind: 'space',
      teamId: 'team',
      appId: 'app',
      name: '工作台',
      role: 'viewer',
      permissions: ['read'],
      loading: false
    });
    try {
      const { harness, root } = await page('/entities/assets/Asset');
      expect(root.querySelector('[data-testid="space-entity-readonly"]')).not.toBeNull();
      expect(root.querySelector('.page-host')?.hasAttribute('data-unsaved-input')).toBe(false);
      reportDirty(harness, true);
      await harness.fixture.whenStable();
      expect(root.querySelector('.page-host')?.getAttribute('data-unsaved-input')).toBe('true');
      expect(sink).toHaveBeenLastCalledWith(true);
    } finally {
      unregister();
    }
  });

  it('本机数据子树（/local/entities）里：不标未保存、不报给协作界面，也没有只读说明（不读工作台的授权快照）', async () => {
    const sink = vi.fn<(dirty: boolean) => void>();
    const unregister = registerSpaceUnsavedSink(sink);
    shellLocation.set({
      kind: 'space',
      teamId: 'team',
      appId: 'app',
      name: '工作台',
      role: 'viewer',
      permissions: ['read'],
      loading: false
    });
    try {
      const { harness, root } = await page('/local/entities/assets/Asset');
      reportDirty(harness, true);
      await harness.fixture.whenStable();
      expect(root.querySelector('.page-host')?.hasAttribute('data-unsaved-input')).toBe(false);
      expect(root.querySelector('[data-testid="space-entity-readonly"]')).toBeNull();
      expect(sink).not.toHaveBeenCalled();
    } finally {
      unregister();
    }
  });
});

describe('工作台实体页的空态（ADMIN-US-240 AC#2）', () => {
  beforeEach(configureEntityRoutes);
  afterEach(() => {
    TestBed.resetTestingModule();
    shellLocation.set({ kind: 'local' });
    offerLocalImport(null);
    counting.total = null;
    counting.queries.length = 0;
  });

  /** 把位置信号设为工作台，授权用给定的角色与权限。 */
  function enterWorkbench(role: 'viewer' | 'editor', permissions: readonly string[]) {
    shellLocation.set({
      kind: 'space',
      teamId: 'team',
      appId: 'assets',
      name: '工作台',
      role,
      permissions,
      loading: false
    });
  }

  it('编辑者：一条记录都没有时列表上方写明还没有记录、可以用「+ 新增」录入，并给出「从本机数据导入…」，点它打开导入预览；数的是不带条件的记录数', async () => {
    enterWorkbench('editor', ['read', 'edit']);
    const open = vi.fn();
    offerLocalImport(open);
    counting.total = 0;
    const { harness, root } = await page('/entities/assets/Asset');
    const empty = root.querySelector<HTMLElement>('[data-testid="space-empty-state"]')!;
    expect(empty.getAttribute('role')).toBe('status');
    expect(empty.textContent).toContain('space.emptyTitle');
    expect(empty.textContent).toContain('space.emptyAdd');
    expect(empty.textContent).not.toContain('space.emptyReadonly');
    root.querySelector<HTMLButtonElement>('[data-testid="space-empty-import"]')!.click();
    expect(open).toHaveBeenCalledOnce();
    expect(counting.queries.at(-1)).toEqual({ where: { combinator: 'and', rules: [] } });
    // 上下文区撤下导入入口（例如离线）：按钮随之消失，文字仍在
    offerLocalImport(null);
    await harness.fixture.whenStable();
    expect(root.querySelector('[data-testid="space-empty-import"]')).toBeNull();
    expect(root.querySelector('[data-testid="space-empty-state"]')).not.toBeNull();
  });

  it('只读成员：写明有编辑权的成员可以添加，没有动作', async () => {
    enterWorkbench('viewer', ['read']);
    offerLocalImport(vi.fn());
    counting.total = 0;
    const { root } = await page('/entities/assets/Asset');
    const empty = root.querySelector<HTMLElement>('[data-testid="space-empty-state"]')!;
    expect(empty.textContent).toContain('space.emptyReadonly');
    expect(empty.querySelector('button')).toBeNull();
  });

  it.each([
    { case: '有记录', total: 2, inWorkbench: true, url: '/entities/assets/Asset' },
    { case: '还没数完', total: null, inWorkbench: true, url: '/entities/assets/Asset' },
    { case: '本机数据子树里', total: 0, inWorkbench: false, url: '/local/entities/assets/Asset' }
  ])('$case时没有空态', async ({ total, inWorkbench, url }) => {
    if (inWorkbench) enterWorkbench('editor', ['read', 'edit']);
    counting.total = total;
    const { root } = await page(url);
    expect(root.querySelector('[data-testid="entity-list-probe"]')).not.toBeNull();
    expect(root.querySelector('[data-testid="space-empty-state"]')).toBeNull();
  });
});
