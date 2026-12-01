import { useI18n } from '@aiao/rxdb-i18n-react';
import { EntityList } from '@aiao/rxdb-model-react';
import { useRxDB } from '@aiao/rxdb-react';
import {
  parseSpacePath,
  reportSpaceUnsaved,
  roleLabel,
  sameSpace,
  shellLocation
} from '@rxdb-admin-template/collaboration/auth';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { findWorkbenchEntity } from '../entities/entity-registry';

/**
 * 实体列表页：路由参数命名的实体经 rxdb-model 的 `EntityList` 渲染，
 * 未注册或不可见的实体给出失败态（US-526 AC 的「失败态」落点）。
 *
 * @remarks
 * 空间子树里（ADMIN-US-238）同一个页面读写空间库：列表按实体重建；`EntityList` 的未保存状态报给协作界面
 * （拦下推送、切换与离开空间，离开页面前提示），根元素带 `data-unsaved-input`；授权已知且没有编辑权时，列表上方常驻一句只读说明。
 */
export default function EntityListPage() {
  const { t } = useI18n();
  const rxdb = useRxDB();
  const location = useLocation();
  const { namespace = '', name = '' } = useParams();
  const found = findWorkbenchEntity(rxdb.config.entities, namespace, name);
  const inSpace = parseSpacePath(location.pathname);
  const here = useSyncExternalStore(shellLocation.subscribe.bind(shellLocation), () => shellLocation.value);
  const [dirty, setDirty] = useState(false);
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

  const space = inSpace && here.kind === 'space' && sameSpace(here, inSpace.space) ? here : null;
  // 授权已知（有角色）且没有编辑权：常驻只读说明；授权未知时由 EntityList 的「还没取到授权」提示条负责
  const readonly = space?.role && !space.permissions.includes('edit') ? space.role : null;
  return (
    <div className='page-host' data-unsaved-input={inSpace && dirty ? 'true' : undefined}>
      {readonly && (
        <p className='alert alert-info alert-soft mx-4 mt-2 text-sm' role='status' data-testid='space-entity-readonly'>
          {t('space.entityReadonly', { role: t(`collaboration.${roleLabel(readonly)}`) })}
        </p>
      )}
      <EntityList
        key={inSpace ? `${namespace}/${name}` : undefined}
        namespace={namespace}
        name={name}
        onDirtyChange={inSpace ? setDirty : undefined}
      />
    </div>
  );
}
