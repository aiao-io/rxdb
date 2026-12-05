import { featureCatalog } from './feature-catalog';

export const DISK_UTILITY_EN = {
  'error.backup.incompatibleVersion': 'This backup requires a matching version of Aiao Desktop.',
  'error.backup.invalidArchive': 'The backup is invalid or damaged. Export a new backup and try again.',
  'error.backup.nativeWriteDenied':
    'Cannot write to the installed workspace. Check the application data folder permissions, then try again.',
  'error.backup.storageFull': 'Storage is full. Free up space, then try again.'
} as const;

export const DISK_UTILITY_ZH = {
  'error.backup.incompatibleVersion': '请使用与该备份匹配的 Aiao Desktop 版本恢复。',
  'error.backup.invalidArchive': '备份无效或已损坏。请重新导出备份后再试。',
  'error.backup.nativeWriteDenied': '无法写入安装版工作区。请检查应用数据文件夹的权限，然后重试。',
  'error.backup.storageFull': '存储空间不足。释放空间后重试。'
} satisfies Record<keyof typeof DISK_UTILITY_EN, string>;

export const useDiskUtilityI18n = featureCatalog(DISK_UTILITY_EN, DISK_UTILITY_ZH);
