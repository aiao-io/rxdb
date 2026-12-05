import { RxDBUniqueViolationError, type EntityMetadata } from '@aiao/rxdb';
import type { FormFieldConfig } from '../entity-form/interfaces.js';
import { modelText, type ModelI18n } from '../i18n.js';

/** 用表单显示名解释当前实体的唯一字段冲突，其余写入错误保留原文。 */
export function formatEntitySaveError(
  error: unknown,
  metadata: Pick<EntityMetadata, 'namespace' | 'name'> | undefined,
  fields: readonly FormFieldConfig[],
  i18n?: ModelI18n
): string {
  let reason = error instanceof Error ? error.message : String(error);
  if (
    error instanceof RxDBUniqueViolationError &&
    error.entity === metadata?.name &&
    error.namespace === metadata.namespace
  ) {
    const field = fields.find(candidate => candidate.field === error.field && !candidate.hidden && !candidate.readonly);
    if (field) reason = modelText('detail.uniqueFieldConflict', { field: field.displayName }, i18n);
  }
  return modelText('text.6ba723c9e6', { p0: reason }, i18n);
}
