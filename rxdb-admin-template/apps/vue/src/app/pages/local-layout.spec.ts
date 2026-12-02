import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp, defineComponent, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import LocalLayout from './local-layout.vue';

/** 横幅宿主的替身：布局只负责把它摆在页面出口的上方（横幅自己的用例在 `shell/local-data-banner.spec.ts`）。 */
vi.mock('../shell/local-data-banner.vue', async () => {
  const { defineComponent: define, h: render } = await import('vue');
  return { default: define({ render: () => render('div', { 'data-testid': 'banner-stub' }) }) };
});

describe('本机数据（未同步）子树的布局（ADMIN-US-237 步骤二）', () => {
  let app: App | undefined;
  let container: HTMLElement;

  afterEach(() => {
    app?.unmount();
    app = undefined;
    container.remove();
  });

  /** 在 `/local` 子树里挂载：布局是父路由，页面是子路由。 */
  async function mountAt(address: string) {
    container = document.body.appendChild(document.createElement('div'));
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: '/local',
          component: LocalLayout,
          children: [
            { path: '', component: { render: () => h('p', { 'data-testid': 'start' }) } },
            { path: 'backup', component: { render: () => h('p', { 'data-testid': 'backup' }) } }
          ]
        }
      ]
    });
    await router.push(address);
    app = createApp(defineComponent(() => () => h(RouterView)));
    app.use(router);
    app.mount(container);
    await nextTick();
    return router;
  }

  it('页面出口上方常驻横幅，每个页面顶部都是同一条', async () => {
    const router = await mountAt('/local');
    const layout = container.querySelector('[data-testid="local-data-layout"]');
    expect([...(layout?.children ?? [])].map(child => child.getAttribute('data-testid'))).toEqual([
      'banner-stub',
      'start'
    ]);

    const banner = container.querySelector('[data-testid="banner-stub"]');
    await router.push('/local/backup');
    await nextTick();
    expect([...(layout?.children ?? [])].map(child => child.getAttribute('data-testid'))).toEqual([
      'banner-stub',
      'backup'
    ]);
    // 换页时横幅不重建
    expect(container.querySelector('[data-testid="banner-stub"]')).toBe(banner);
  });

  it('布局是纵向弹性容器，页面出口占满横幅之外的高度', async () => {
    await mountAt('/local');
    const layout = container.querySelector('[data-testid="local-data-layout"]');
    expect(layout?.className).toContain('flex-col');
    expect(layout?.className).toContain('flex-1');
  });
});
