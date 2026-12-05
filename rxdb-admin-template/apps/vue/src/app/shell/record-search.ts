import type { RxDB } from '@aiao/rxdb';
import type { PaletteItem, PaletteSource } from '@aiao/rxdb-admin';
import type { I18n } from '@aiao/rxdb-i18n';
import { filter, firstValueFrom } from 'rxjs';
import { entityDisplayName, fieldDisplayName } from '../entities/entity-labels';
import { visibleEntityEntries } from '../entities/entity-registry';

const ADAPTER = 'sqlite-wasm';
const MAX_RECORDS = 8;

/**
 * 命令面板的「数据记录」来源：对接全文搜索插件，命中后跳到该记录所属实体的列表。
 *
 * @remarks
 * 只在本地适配器已连接时搜索——查询会触发自动连接，而空库恢复流程（/backup 先恢复后连接）
 * 要求连接前不能有任何查询，面板不能破坏这个前置。等待连接期间查询已被中止时直接返回空结果，不再创建搜索句柄；
 * 查询在途被中止、或查询词不可编译（如只有标点）时同样返回空结果，句柄总会被销毁。
 * @param rxdb - 工作台的 RxDB 实例。
 * @param navigate - 路由跳转。
 * @param translate - 当前应用的翻译函数。
 * @returns 异步来源。
 */
export function createRecordSearchSource(
  rxdb: RxDB,
  navigate: (url: string) => void,
  translate?: I18n['t']
): PaletteSource {
  const entries = visibleEntityEntries(rxdb.config.entities);
  return {
    id: 'records',
    groupLabelKey: 'palette.group.records',
    minQueryLength: 1,
    search: async (query, signal) => {
      if (!(await firstValueFrom(rxdb.adapterConnected$(ADAPTER)))) return [];
      if (signal.aborted) return [];
      const handle = rxdb.search('', { debounce: 0, pageSize: MAX_RECORDS, snippetLength: 48 });
      const abandon = (): void => handle.destroy();
      signal.addEventListener('abort', abandon, { once: true });
      try {
        // 零防抖下 setQuery 同步开查：可编译的查询停在 loading；不可编译的被状态机短路回 idle 且不再发射，此刻的 idle 就是终态。
        // 中止会销毁句柄、完成状态流——没有终态即中止，按约定返回空结果，而不是把 EmptyError 当成搜索失败抛出。
        handle.setQuery(query);
        const settled = await firstValueFrom(handle.state$.pipe(filter(state => state !== 'loading')), {
          defaultValue: 'idle' as const
        });
        if (settled === 'error') throw new Error(translate?.('search.recordFailed') ?? 'Record search failed');
        if (settled !== 'success') return [];
        // state$ 与 results$ 派生自同一份快照：状态到达的瞬间 results$ 还可能是旧值，结算后再单独取最新结果
        const results = await firstValueFrom(handle.results$);
        return results.map<PaletteItem>(result => {
          const entry = entries.find(candidate => candidate.name === result.entity);
          const entityLabel = entry ? entityDisplayName(entry, translate) : result.entity;
          const fieldLabel =
            entry && translate ? fieldDisplayName(entry, result.matchedField, translate) : result.matchedField;
          return {
            id: `record:${result.collection}:${result.id}`,
            label: result.snippet,
            sublabel: `${entityLabel} · ${fieldLabel}`,
            run: () => entry && navigate(`/local/entities/${entry.namespace}/${entry.name}`)
          };
        });
      } finally {
        signal.removeEventListener('abort', abandon);
        handle.destroy();
      }
    }
  };
}
