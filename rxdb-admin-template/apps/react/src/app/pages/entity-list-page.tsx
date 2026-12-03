import type { EntityType } from '@aiao/rxdb';
import { useI18n } from '@aiao/rxdb-i18n-react';
import type { RelationFieldActionContext } from '@aiao/rxdb-model';
import { EntityList } from '@aiao/rxdb-model-react';
import { useCount, useRxDB } from '@aiao/rxdb-react';
import {
  isLocalDataPath,
  localImportEntry,
  locationGrants,
  recordFilterParam,
  recordListOf,
  reportSpaceUnsaved,
  roleLabel,
  shellLocation,
  showAllSearch,
  spaceEmptyState,
  spaceFeatureState,
  type ShellLocation
} from '@rxdb-admin-template/collaboration/auth';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { findWorkbenchEntity } from '../entities/entity-registry';
import { AssetCategoryCreate } from './asset-category-create';

const renderAssetCategoryAction = ({ field, select }: RelationFieldActionContext) =>
  field.field === 'categoryId' ? <AssetCategoryCreate select={select} /> : null;

/** 不带条件的计数：因筛选而没有结果时不算空。 */
const ALL_RECORDS = { where: { combinator: 'and' as const, rules: [] } };

/**
 * 工作台实体页的空态（ADMIN-US-240 AC#2）：该实体一条记录都没有时在列表上方写明还没有记录；编辑者写明用列表的「+ 新增」录入，并给出
 * 「从本机数据导入…」（与上下文区的入口同一个出现条件、同一个打开函数），只读成员写明有编辑权的成员可以添加。判定见 `spaceEmptyState()`。
 */
function SpaceEmptyState({ entity, here }: { readonly entity: EntityType; readonly here: ShellLocation }) {
  const { t } = useI18n();
  const count = useCount(entity, ALL_RECORDS);
  const importOpen = useSyncExternalStore(
    localImportEntry.subscribe.bind(localImportEntry),
    () => localImportEntry.value
  );
  const empty = spaceEmptyState(here, count.hasValue ? count.value : null, importOpen);
  if (!empty) return null;
  return (
    <div
      className='alert alert-soft mx-4 mt-2 flex flex-wrap items-center text-sm'
      role='status'
      data-testid='space-empty-state'
    >
      <span className='font-medium'>{t('space.emptyTitle')}</span>
      <span>{t(empty.canAdd ? 'space.emptyAdd' : 'space.emptyReadonly')}</span>
      {empty.canImport && importOpen && (
        <button type='button' className='btn btn-ghost btn-xs' data-testid='space-empty-import' onClick={importOpen}>
          {t('space.emptyImport')}
        </button>
      )}
    </div>
  );
}

/**
 * 实体列表页：路由参数命名的实体经 rxdb-model 的 `EntityList` 渲染，
 * 未注册或不可见的实体给出失败态（US-526 AC 的「失败态」落点）。
 *
 * @remarks
 * 工作台路由里（ADMIN-US-238）同一个页面读写工作台库：列表按实体重建；`EntityList` 的未保存状态报给协作界面
 * （拦下推送、切换与离开空间，离开页面前提示），根元素带 `data-unsaved-input`；授权已知且没有编辑权时，列表上方常驻一句只读说明。
 * 地址的 `filter` 参数原样作为初始筛选（用户可以清除）；`records` 参数是暂存的记录清单的键，只列出清单里的记录、写明并给出「显示全部」，
 * 清单已失效（刷新过）时列出全部并提示。该实体一条记录都没有时列表上方有产品空态（ADMIN-US-240）。
 */
export default function EntityListPage() {
  const { t } = useI18n();
  const rxdb = useRxDB();
  const location = useLocation();
  const navigate = useNavigate();
  const { namespace = '', name = '' } = useParams();
  const found = findWorkbenchEntity(rxdb.config.entities, namespace, name);
  // 工作台路由里（不在本机数据子树里）：未保存状态报给协作界面，只读说明按工作台的授权快照
  const inSpace = !isLocalDataPath(location.pathname);
  const here = useSyncExternalStore(shellLocation.subscribe.bind(shellLocation), () => shellLocation.value);
  const [dirty, setDirty] = useState(false);
  const initialFilter = new URLSearchParams(location.search).get(recordFilterParam) ?? undefined;
  // 同一个查询串读出同一份清单：交给列表的固定条件不随重绘变化
  const records = useMemo(() => recordListOf(location.search), [location.search]);
  useEffect(() => {
    if (!inSpace) return;
    reportSpaceUnsaved(dirty);
  }, [dirty, inSpace]);
  // 离开这个页面：未保存的输入随页面一起作废
  useEffect(() => () => reportSpaceUnsaved(false), []);

  if (found === null) {
    return (
      <div className='page-host items-center justify-center gap-2 p-8' data-testid='entity-load-failed' role='alert'>
        <span className='text-error font-semibold'>{t('entity.loadFailed')}</span>
        <span>{t('entity.notFound', { namespace, name })}</span>
      </div>
    );
  }

  const space = inSpace && here.kind === 'space' ? here : null;
  // 「写数据」行判为缺权限（ADMIN-US-242：查功能权限表）：常驻只读说明，写明角色；授权未知时由 EntityList 的「还没取到授权」提示条负责
  const write = space ? spaceFeatureState('write', locationGrants(space)) : null;
  const readonly = write?.state !== 'available' && write?.reason === 'missing-permission' ? space?.role : null;
  return (
    <div className='page-host' data-unsaved-input={inSpace && dirty ? 'true' : undefined}>
      {records.kind === 'list' && (
        <p
          className='alert alert-info alert-soft mx-4 mt-2 text-sm'
          role='status'
          data-testid='space-entity-record-list'
        >
          <span>{t('space.recordList', { count: records.ids.length })}</span>
          <button
            type='button'
            className='btn btn-ghost btn-xs'
            data-testid='space-entity-show-all'
            onClick={() => void navigate(`${location.pathname}${showAllSearch(location.search)}`)}
          >
            {t('space.showAll')}
          </button>
        </p>
      )}
      {records.kind === 'expired' && (
        <p
          className='alert alert-warning alert-soft mx-4 mt-2 text-sm'
          role='status'
          data-testid='space-entity-record-list-expired'
        >
          {t('space.recordListExpired')}
        </p>
      )}
      {readonly && (
        <p className='alert alert-info alert-soft mx-4 mt-2 text-sm' role='status' data-testid='space-entity-readonly'>
          {t('space.entityReadonly', { role: t(`collaboration.${roleLabel(readonly)}`) })}
        </p>
      )}
      {space && <SpaceEmptyState entity={found} here={space} />}
      <EntityList
        key={inSpace ? `${namespace}/${name}?${initialFilter ?? ''}` : undefined}
        namespace={namespace}
        name={name}
        initialFilter={initialFilter}
        fixedQuery={records.kind === 'list' ? records.filter : undefined}
        onDirtyChange={inSpace ? setDirty : undefined}
        relationFieldAction={namespace === 'assets' && name === 'Asset' ? renderAssetCategoryAction : undefined}
      />
    </div>
  );
}
