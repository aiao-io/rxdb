import { useI18n } from '@aiao/rxdb-i18n-react';
import { useRxDB } from '@aiao/rxdb-react';
import { useCallback, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { BackupController, restoreFailureMessage } from '../backup/backup-controller';
import { backupErrorMessage } from '../backup/backup-ops';

/**
 * 备份 / 恢复页（US-527）：备份产出可下载归档；恢复只支持空工作台
 * （引擎契约：恢复必须在 connect 之前、只写空目标，已有数据时报 target_busy），
 * 失败给出可读原因并保留当前数据。状态机与 Angular / Vue 共用同一份 {@link BackupController}，本页只做接线。
 */
export default function BackupPage() {
  const db = useRxDB();
  const { t, formatNumber } = useI18n();
  const [controller] = useState(() => new BackupController(db, { t }));
  const subscribe = useCallback(
    (notify: () => void) => {
      const subscription = controller.state.subscribe(notify);
      return () => subscription.unsubscribe();
    },
    [controller]
  );
  const { backup, restore, busy } = useSyncExternalStore(subscribe, () => controller.state.value);

  return (
    <div className='page-host gap-4 overflow-auto p-6' aria-busy={busy}>
      <h2 className='text-base font-semibold'>{t('backup.title')}</h2>
      <section className='bg-base-200 rounded-box flex flex-col gap-2 p-4'>
        <p className='text-sm opacity-80'>{t('backup.description')}</p>
        <button
          className='btn btn-primary w-fit'
          disabled={busy}
          onClick={() => void controller.backup()}
          data-testid='backup-start'
        >
          {backup.kind === 'running' ?
            <>
              <span className='loading loading-spinner loading-sm'></span>
              {t('backup.running')}
            </>
          : t('backup.download')}
        </button>
        <div data-testid='backup-result'>
          {backup.kind === 'success' && (
            <span className='text-success'>
              {t('backup.success', { bytes: formatNumber(backup.bytes), sha256: backup.sha256 })}
            </span>
          )}
          {backup.kind === 'failed' && (
            <span className='text-error' role='alert'>
              {backupErrorMessage(backup.error, t)}
            </span>
          )}
        </div>
      </section>

      <h2 className='text-base font-semibold'>{t('backup.restoreTitle')}</h2>
      <section className='bg-base-200 rounded-box flex flex-col gap-2 p-4'>
        <p className='text-sm opacity-80'>{t('backup.restoreDescription')}</p>
        <input
          disabled={busy}
          type='file'
          className='file-input file-input-bordered w-full max-w-sm'
          data-testid='restore-input'
          aria-label={t('backup.selectArchive')}
          onChange={event => {
            const file = event.target.files?.[0];
            // 清空 value：同一归档再次选择才会再次触发 change
            event.target.value = '';
            void controller.restore(file);
          }}
        />
        <div data-testid='restore-result'>
          {restore.kind === 'running' && (
            <span>
              <span className='loading loading-spinner loading-sm'></span>
              {t('backup.processing')}
            </span>
          )}
          {restore.kind === 'success' && (
            <span className='text-success'>
              {t('backup.restored', { sha256: restore.sha256 })}
              <Link className='link' to='/local/entities'>
                {t('backup.continue')}
              </Link>
            </span>
          )}
          {restore.kind === 'failed' && (
            <span className='text-error' role='alert'>
              {restoreFailureMessage(restore.failure, t)}
            </span>
          )}
        </div>
        {restore.kind === 'failed' && restore.needsCleanup && (
          <button
            className='btn btn-outline btn-warning w-fit'
            disabled={busy}
            onClick={() => void controller.cleanup()}
            data-testid='restore-cleanup'
          >
            {t('backup.cleanup')}
          </button>
        )}
      </section>
    </div>
  );
}
