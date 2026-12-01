import { recordIdsFilter, recordListSearch } from '@rxdb-admin-template/collaboration/auth';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp, defineComponent, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter, RouterView, type Router } from 'vue-router';
import EntityListPage from './entity-list-page.vue';

vi.mock('@aiao/rxdb-i18n-vue', () => ({
  useI18n: () => ({ t: (key: string, values?: object) => (values ? `${key}:${JSON.stringify(values)}` : key) })
}));
vi.mock('@aiao/rxdb-vue', () => ({ useRxDB: () => ({ config: { entities: [] } }) }));
vi.mock('../entities/entity-registry', () => ({ findWorkbenchEntity: () => ({}) }));
/** 实体列表的替身：把收到的初始筛选与固定条件写出来。 */
vi.mock('@aiao/rxdb-model-vue', async () => {
  const { defineComponent: define, h: render } = await import('vue');
  return {
    EntityList: define({
      props: ['namespace', 'name', 'initialFilter', 'fixedQuery'],
      emits: ['dirty-change'],
      setup: props => () =>
        render(
          'pre',
          { 'data-testid': 'entity-list-probe' },
          JSON.stringify({ initialFilter: props['initialFilter'] ?? null, fixedQuery: props['fixedQuery'] ?? null })
        )
    })
  };
});

/** 400 个记录标识：编码后超过放进地址的阈值。 */
const many = Array.from({ length: 400 }, (_, index) => `record-${index}`);

describe('实体页的记录清单与筛选入参（ADMIN-US-238 AC#5、AC#10）', () => {
  let app: App | undefined;
  let container: HTMLElement;
  let router: Router;
  afterEach(() => {
    app?.unmount();
    container.remove();
  });

  /** 导航到实体页并挂载。 */
  async function page(url: string) {
    container = document.body.appendChild(document.createElement('div'));
    router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/s/:space/entities/:namespace/:name', component: EntityListPage }]
    });
    await router.push(url);
    app = createApp(defineComponent(() => () => h(RouterView)));
    app.use(router);
    app.mount(container);
    await nextTick();
  }

  /** 实体列表收到的入参。 */
  function probe(): { initialFilter: string | null; fixedQuery: unknown } {
    return JSON.parse(container.querySelector('[data-testid="entity-list-probe"]')?.textContent ?? '{}');
  }

  it('地址的 filter 参数原样作为列表的初始筛选，没有固定条件与记录清单的说明', async () => {
    await page(`/s/a~app/entities/assets/Asset${recordListSearch(['a', 'missing'])}`);
    expect(probe()).toEqual({ initialFilter: JSON.stringify(recordIdsFilter(['a', 'missing'])), fixedQuery: null });
    expect(container.querySelector('[data-testid="space-entity-record-list"]')).toBeNull();
  });

  it('经内核暂存的记录清单：只列出清单里的记录并写明条数；点「显示全部」去掉清单，列出全部记录', async () => {
    await page(`/s/a~app/entities/assets/Asset${recordListSearch(many, () => 'spec-key')}`);
    expect(probe().fixedQuery).toEqual(recordIdsFilter(many));
    const notice = container.querySelector('[data-testid="space-entity-record-list"]');
    expect(notice?.getAttribute('role')).toBe('status');
    expect(notice?.textContent).toContain('"count":400');
    container.querySelector<HTMLButtonElement>('[data-testid="space-entity-show-all"]')?.click();
    await vi.waitFor(() => expect(router.currentRoute.value.fullPath).toBe('/s/a~app/entities/assets/Asset'));
    await nextTick();
    expect(container.querySelector('[data-testid="space-entity-record-list"]')).toBeNull();
    expect(probe().fixedQuery).toBeNull();
  });

  it('刷新后（暂存里已没有这份清单）列出全部记录，并提示这份记录清单已失效', async () => {
    await page('/s/a~app/entities/assets/Asset?records=gone');
    expect(probe().fixedQuery).toBeNull();
    expect(container.querySelector('[data-testid="space-entity-record-list-expired"]')?.textContent?.trim()).toBe(
      'space.recordListExpired'
    );
    expect(container.querySelector('[data-testid="space-entity-show-all"]')).toBeNull();
  });
});
