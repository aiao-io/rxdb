/**
 * 「导出修改清单」的轻量入口（ADMIN-US-234 AC#1、AC#4、AC#5）：退出确认与「此设备上的数据」在首屏的账号菜单里，不能为了导出去加载
 * 协作包其余部分。同步工作台内核接上控制器时在这里登记导出函数（逐条切到有未推送修改的分支读清单、读完切回、在浏览器本地生成文件
 * 下载），入口按钮只调用它。
 *
 * @remarks
 * 本页没有加载内核、或还没进入工作台时没有登记：按钮保留、可聚焦但停用，经 `aria-describedby` 读出原因（同同步按钮的停用写法）。
 */
import { button, element } from './elements.js';

/** 导出函数：交回导出的分支条数（0 表示没有可导出的修改）。 */
export type UnpushedExporter = () => Promise<number>;

let current: UnpushedExporter | undefined;
const listeners = new Set<() => void>();

/**
 * 登记导出函数（同步工作台内核接上控制器时）。
 *
 * @param exporter - 导出函数
 * @returns 撤销登记（只撤自己登记的那一个）
 */
export function registerUnpushedExporter(exporter: UnpushedExporter): () => void {
  current = exporter;
  for (const listener of [...listeners]) listener();
  return () => {
    if (current !== exporter) return;
    current = undefined;
    for (const listener of [...listeners]) listener();
  };
}

/**
 * 订阅登记的变化（打开应用时的提醒条早于内核出现：内核登记之后换上可用的按钮）。
 *
 * @param listener - 登记或撤销时调用
 * @returns 取消订阅
 */
export function subscribeUnpushedExporter(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** 停用原因的标识计数（同一页可能同时有几个导出按钮）。 */
let reasons = 0;

/**
 * 导出按钮（`unpushed-export`）：覆盖工作台全部有未推送修改的分支，一个文件。
 *
 * @param failed - 导出失败时交回可读原因
 * @returns 按钮，停用时连同原因一起放在一个容器里
 */
export function unpushedExportButton(failed: (message: string) => void): HTMLElement {
  const exporter = current;
  const node = button(
    '导出修改清单',
    async () => {
      if (!exporter) return;
      await exporter().catch((error: unknown) => failed(error instanceof Error ? error.message : '操作失败'));
    },
    false,
    { tone: 'ghost', icon: 'download', testid: 'unpushed-export' }
  );
  if (exporter) return node;
  // 本页没有开着工作台：保留、可聚焦但停用，读出原因
  const reason = element('span', '进入工作台后才能导出修改清单', 'sr-only');
  reason.id = `unpushed-export-reason-${++reasons}`;
  node.setAttribute('aria-disabled', 'true');
  node.setAttribute('aria-describedby', reason.id);
  node.classList.add('btn-disabled');
  const wrapper = element('span', '', 'contents');
  wrapper.append(node, reason);
  return wrapper;
}
