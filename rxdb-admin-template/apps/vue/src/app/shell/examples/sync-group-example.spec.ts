import { I18N } from '@aiao/rxdb-i18n-vue';
import {
  assertSyncGroupContract,
  installSyncGroupFixture,
  resetSyncWorkbenches
} from '@rxdb-admin-template/collaboration/testing';
import { mount, type VueWrapper } from '@vue/test-utils';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { createWorkbenchI18n } from '../../i18n/workbench-i18n';
import SyncGroupExample from './sync-group-example.vue';

/**
 * 视口宽度替身：在任何模块求值之前换掉 `window.matchMedia`，按当前宽度回答 `max-width` 查询并在匹配变化时通知。
 * 外壳的移动端判定（`workbenchShell.isMobile`，`max-width: 768px`）与示例的级别 1 判定（`max-width: 1023.98px`）都读它。
 */
const viewport = vi.hoisted(() => {
  type Listener = (event: { matches: boolean }) => void;
  const lists = new Set<{ readonly query: string; readonly listeners: Set<Listener> }>();
  let width = 1280;
  const matches = (query: string): boolean => {
    const limit = /\(max-width:\s*([\d.]+)px\)/.exec(query);
    return limit ? width <= Number(limit[1]) : false;
  };
  window.matchMedia = (query: string) => {
    const entry = { query, listeners: new Set<Listener>() };
    lists.add(entry);
    const list = {
      media: query,
      get matches() {
        return matches(query);
      },
      addEventListener: (_type: 'change', listener: Listener) => void entry.listeners.add(listener),
      removeEventListener: (_type: 'change', listener: Listener) => void entry.listeners.delete(listener)
    };
    return list as unknown as MediaQueryList;
  };
  return {
    resize(next: number): void {
      const before = new Map([...lists].map(entry => [entry, matches(entry.query)]));
      width = next;
      for (const [entry, was] of before) {
        const now = matches(entry.query);
        if (now !== was) for (const listener of [...entry.listeners]) listener({ matches: now });
      }
    }
  };
});

/** AC#3 的三种视口宽：1280、1000、760 像素依次为折叠级别 0、1、2。 */
const widths = { 0: 1280, 1: 1000, 2: 760 } as const;

/** 应用的 `src/` 目录（本文件 → examples → shell → app → src）。 */
const srcRoot = resolve(import.meta.dirname, '../../..');

/** 示例自身与本单测（相对 `src/`）。 */
const ownFiles = new Set([
  'app/shell/examples/sync-group-example.vue',
  'app/shell/examples/sync-group-example.spec.ts'
]);

describe('Vue 同步组替换示例（ADMIN-US-227 AC#6）', () => {
  const runtimes: ReturnType<typeof createWorkbenchI18n>[] = [];
  const wrappers: VueWrapper[] = [];

  /** 装好 i18n，渲染示例并挂进文档（原因文本经 `getElementById` 查找，焦点要在文档里）；返回容器。 */
  function renderExample(): HTMLElement {
    const runtime = createWorkbenchI18n();
    runtimes.push(runtime);
    const host = document.createElement('div');
    document.body.append(host);
    wrappers.push(
      mount(SyncGroupExample, { attachTo: host, global: { plugins: [app => app.provide(I18N, runtime)] } })
    );
    return host;
  }

  afterEach(() => {
    for (const wrapper of wrappers.splice(0)) wrapper.unmount();
    document.body.replaceChildren();
    resetSyncWorkbenches();
    viewport.resize(widths[0]);
    for (const runtime of runtimes.splice(0)) runtime.destroy();
  });

  it('通过 testid 契约用例的五组断言：标识与属性、停用标记与原因、轮次、折叠级别、键盘可达', async () => {
    const fixture = installSyncGroupFixture();
    const host = renderExample();
    await assertSyncGroupContract({
      host,
      fixture,
      settle: () => nextTick(),
      setCollapse: level => viewport.resize(widths[level])
    });
  });

  it('级别 2 收成一个按钮：徽标为待推送数，可访问名称读出两个数，展开后组内部件可达', async () => {
    installSyncGroupFixture();
    viewport.resize(widths[2]);
    const host = renderExample();
    const q = (testid: string) => host.querySelector<HTMLElement>(`[data-testid="${testid}"]`);
    const collapsed = q('sync-collapsed')!;
    expect(collapsed.getAttribute('aria-label')).toBe('推送与拉取：待推送 3 条记录，待拉取尚未检查');
    expect(collapsed.textContent?.trim()).toBe('3');
    expect(q('sync-push')).toBeNull();
    collapsed.click();
    await nextTick();
    expect(collapsed.getAttribute('aria-expanded')).toBe('true');
    for (const testid of ['sync-status', 'sync-pull', 'sync-push']) expect(q(testid)).not.toBeNull();
  });

  it('示例不被任何路由或根组件引用：src 下除示例自身与本单测外没有文件提到它', () => {
    const referrers = readdirSync(srcRoot, { recursive: true, encoding: 'utf8' })
      .map(path => path.split(sep).join('/'))
      .filter(path => /\.(?:[cm]?[jt]sx?|vue|html)$/.test(path) && !ownFiles.has(path))
      .filter(path => readFileSync(join(srcRoot, path), 'utf8').includes('sync-group-example'));
    expect(referrers).toEqual([]);
  });
});
