/**
 * 顶栏同步组的 React 替换示例（ADMIN-US-227 AC#6）：用 React 原生组件实现与内置同步组同一份 testid 契约。
 *
 * @remarks
 * 状态与命令只经 `useSyncWorkbench()` 取；同步中心的面板登记点不在绑定的键里，直接读内核的 `centerPanel`。
 * 折叠级别与内置同步组相同：外壳判为移动端为 2，视口窄于 `syncGroupCollapseWidth` 为 1，其余为 0。
 * 文案沿用协作词条（`collaboration.<中文原文>`），经应用的 i18n 运行时翻译。
 * 本文件不被任何路由或根组件引用，因此不进生产包；要替换内置同步组时，把它放进 `AdminLayout` 的 `headerEnd`、排在账号菜单之前。
 */
import { useAdminStore } from '@aiao/rxdb-admin-react';
import { useI18n } from '@aiao/rxdb-i18n-react';
import {
  defaultSyncWorkbench,
  syncGroupCollapseWidth,
  type SyncCenterPanel,
  type SyncCommand,
  type SyncDisabledReason
} from '@rxdb-admin-template/collaboration';
import { CloudDownload, CloudUpload, LayoutDashboard, RefreshCw, X } from 'lucide-react';
import { Fragment, useCallback, useId, useMemo, useState, useSyncExternalStore } from 'react';
import { useSyncWorkbench } from '../sync-workbench';
import { workbenchShell } from '../workbench-shell';

/** 折叠级别 1 的媒体查询：视口宽小于 `syncGroupCollapseWidth`。 */
const narrowQuery = `(max-width: ${syncGroupCollapseWidth - 0.02}px)`;

/** 拉取、推送两个按钮各自的标识、文案与图标。 */
const commands = [
  { command: 'pull', testid: 'sync-pull', countTestid: 'sync-pullable-count', text: '拉取', Icon: CloudDownload },
  { command: 'push', testid: 'sync-push', countTestid: 'sync-pushable-count', text: '推送', Icon: CloudUpload }
] as const;

/** 级别 2 展开后的浮层。 */
const panelClass =
  'absolute right-0 top-full z-50 mt-1 flex items-center gap-1.5 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg';

/** 折叠级别：外壳判为移动端为 2，视口窄于 1024 像素为 1，其余为 0。 */
function useCollapseLevel(): 0 | 1 | 2 {
  const mobile = useAdminStore(workbenchShell.isMobile);
  const media = useMemo(() => window.matchMedia(narrowQuery), []);
  const subscribe = useCallback(
    (listener: () => void) => {
      media.addEventListener('change', listener);
      return () => media.removeEventListener('change', listener);
    },
    [media]
  );
  const narrow = useSyncExternalStore(subscribe, () => media.matches);
  if (mobile) return 2;
  return narrow ? 1 : 0;
}

/** 内核上登记的同步中心面板；没有登记时不渲染开关。 */
function useCenterPanel(): SyncCenterPanel | undefined {
  const workbench = defaultSyncWorkbench();
  const subscribe = useCallback((listener: () => void) => workbench.subscribe(listener), [workbench]);
  return useSyncExternalStore(subscribe, () => workbench.centerPanel);
}

/**
 * 顶栏同步组的 React 替换示例：状态标识、「拉取」、「推送」、同步中心开关（面板登记之后）与每轮的结果提示。
 *
 * @returns 同步组容器与结果提示
 */
export function SyncGroupExample() {
  const sync = useSyncWorkbench();
  const panel = useCenterPanel();
  const collapse = useCollapseLevel();
  const { t } = useI18n();
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const [dismissedRound, setDismissedRound] = useState(0);

  const label = (text: string, values: Record<string, unknown> = {}): string => t(`collaboration.${text}`, values);
  const reasonText = (reason: SyncDisabledReason): string =>
    label('{v0}。{v1}', { v0: reason.reason, v1: reason.next });
  const reasonOf = (command: SyncCommand) => (command === 'push' ? sync.pushDisabledReason : sync.pullDisabledReason);
  /** 点击时再按停用原因判一次：被拦下不调用命令。 */
  const run = (command: SyncCommand): void => {
    if (!reasonOf(command)) void sync[command]();
  };

  const status =
    sync.running ? '同步中'
    : sync.online ? '在线'
    : '离线';
  const total = sync.pushable + (sync.pullable ?? 0);
  const pending =
    sync.pullable === null ?
      label('推送与拉取：待推送 {v0} 条记录，待拉取尚未检查', { v0: sync.pushable })
    : label('推送与拉取：待推送 {v0} 条记录，待拉取 {v1} 个版本', { v0: sync.pushable, v1: sync.pullable });
  const result = sync.lastResult && !sync.running && sync.lastResult.round > dismissedRound ? sync.lastResult : null;

  return (
    <>
      <div
        data-testid='workbench-sync-group'
        role='group'
        aria-label={label('推送与拉取')}
        data-sync-round={sync.round}
        data-collapse={collapse}
        className='relative flex items-center gap-1.5'
      >
        {collapse === 2 && (
          <button
            type='button'
            data-testid='sync-collapsed'
            className='btn btn-sm btn-ghost btn-square gap-1.5 text-sm font-medium'
            aria-label={pending}
            aria-expanded={expanded}
            title={label('推送与拉取')}
            onClick={() => setExpanded(value => !value)}
          >
            <RefreshCw className='size-4' aria-hidden='true' />
            {total > 0 && <span className='badge badge-primary badge-sm'>{total}</span>}
          </button>
        )}
        {(collapse !== 2 || expanded) && (
          <div className={collapse === 2 ? panelClass : 'contents'}>
            <span data-testid='sync-status' role='status' className='badge badge-ghost badge-sm whitespace-nowrap'>
              {label(status)}
            </span>
            {commands.map(({ command, testid, countTestid, text, Icon }) => {
              const reason = reasonOf(command);
              const count = command === 'push' ? sync.pushable : sync.pullable;
              const reasonId = `${id}-${testid}-reason`;
              return (
                <Fragment key={testid}>
                  <button
                    type='button'
                    data-testid={testid}
                    className={`btn btn-sm btn-ghost gap-1.5 text-sm font-medium ${reason ? 'btn-disabled pointer-events-auto' : ''}`}
                    aria-disabled={reason ? true : undefined}
                    aria-describedby={reason ? reasonId : undefined}
                    title={reason ? reasonText(reason) : undefined}
                    onClick={() => run(command)}
                  >
                    <Icon className='size-4' aria-hidden='true' />
                    {label(text)}
                    {sync.running === command && <span className='loading loading-spinner loading-xs' />}
                    {!!count && (
                      <span data-testid={countTestid} className='badge badge-primary badge-sm'>
                        {count}
                      </span>
                    )}
                  </button>
                  {reason && (
                    <span id={reasonId} className='sr-only'>
                      {reasonText(reason)}
                    </span>
                  )}
                </Fragment>
              );
            })}
            {panel && (
              <button
                type='button'
                data-testid='sync-center-toggle'
                className='btn btn-sm btn-ghost gap-1.5 text-sm font-medium'
                aria-controls={panel.id}
                aria-expanded={sync.centerOpen}
                onClick={() => sync.toggleCenter()}
              >
                <LayoutDashboard className='size-4' aria-hidden='true' />
                {label('同步中心')}
              </button>
            )}
          </div>
        )}
      </div>
      {result && (
        <div
          data-testid='sync-result'
          data-source={`sync-round-${result.round}`}
          data-kind={result.kind}
          role={result.kind === 'success' ? 'status' : 'alert'}
          className={`alert alert-soft mt-1 flex items-start gap-2 text-sm ${result.kind === 'success' ? 'alert-success' : 'alert-error'}`}
        >
          <span className='min-w-0 flex-1'>{result.message}</span>
          <button
            type='button'
            className='btn btn-xs btn-ghost btn-square'
            aria-label={label('关闭')}
            title={label('关闭')}
            onClick={() => setDismissedRound(result.round)}
          >
            <X className='size-3.5' aria-hidden='true' />
          </button>
        </div>
      )}
    </>
  );
}
