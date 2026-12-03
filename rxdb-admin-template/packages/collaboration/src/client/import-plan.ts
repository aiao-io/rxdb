/**
 * 从本机数据导入的预览与写入计划（ADMIN-US-239 步骤三）：把本机数据里读出的记录与工作台当前分支比对，分出新记录、同标识记录与内容
 * 完全相同的记录，算出按实体的条数、要写的变更与批次。全部是纯函数，读库与写库在 `TeamTasks` 与控制器里。
 *
 * @remarks
 * 比对对象是当前分支（用户正在看的数据，含未推送的修改），离线可用。内容完全相同的记录不算同标识记录：不列出、不写入，所以中途失败
 * 之后再导入一遍时，已写入的批次自然被跳过，预览只列剩余的记录。完整性检查把当前分支的全部记录与要导入的记录合在一起查（沿用
 * `checkRecords()`），只列出、不拦确认：冲突进入分支之后由服务端检查拦在合并之前。
 */
import { checkRecords } from '../checks.js';
import type { Check, Records, SchemaManifest, Value } from '../model.js';
import type { LocalRecords } from './import-anonymous.js';
import type { RecordChange } from './team-database.js';
import { testLimit } from './test-points.js';

/** 同标识记录的处置：覆盖（采用本机数据的取值）或跳过。 */
export type ImportChoice = 'overwrite' | 'skip';

/** 每条同标识记录选了什么；没选的不在里面。 */
export type ImportChoices = Readonly<Record<string, ImportChoice>>;

/** 每批写入的记录数：批次只为显示进度、中途失败后续做与让单次本机写入的事务不至过大。 */
export const importBatchSize = 500;

/** 此刻每批写入的记录数：浏览器用例可经测试上限 `import-batch-size` 调小（见 `test-points.ts`），生产里是 {@link importBatchSize}。 */
export const importBatchLimit = (): number => testLimit('import-batch-size', importBatchSize);

/** 导入的预览。 */
export interface ImportPlan {
  /** 当前分支上没有的记录（原记录标识），按本机数据读出的顺序 */
  readonly fresh: readonly string[];
  /** 当前分支上有、内容不同的记录：要逐条选覆盖或跳过 */
  readonly duplicates: readonly string[];
  /** 与当前分支完全相同、不列出也不写入的记录数 */
  readonly identical: number;
  /** 本机数据里有、工作台里没有因而不导入的实体与条数 */
  readonly skipped: LocalRecords['skipped'];
  /** 导入之后当前分支上的完整性冲突：只列出，合并之前要改正 */
  readonly checks: readonly Check[];
}

/** 一次导入的预览连同它的输入（控制器读出，预览对话框与写入共用）。 */
export interface LocalImport {
  /** 工作台的数据模式清单（离线时读落盘的） */
  readonly schema: SchemaManifest;
  /** 本机数据里读出的记录与被跳过的实体 */
  readonly local: LocalRecords;
  /** 当前分支上清单里各实体的全部记录 */
  readonly current: Records;
  /** 预览 */
  readonly plan: ImportPlan;
}

/**
 * 比对本机数据与当前分支，得出预览。
 *
 * @param local - 本机数据里读出的记录与被跳过的实体
 * @param current - 当前分支上清单里各实体的全部记录
 * @param schema - 工作台的数据模式清单
 * @returns 预览
 */
export function planImport(local: LocalRecords, current: Records, schema: SchemaManifest): ImportPlan {
  const fresh: string[] = [];
  const duplicates: string[] = [];
  let identical = 0;
  for (const [id, row] of Object.entries(local.records)) {
    const existing = current[id];
    if (!existing) fresh.push(id);
    else if (differing(row.fields, existing.fields).length) duplicates.push(id);
    else identical++;
  }
  return {
    fresh,
    duplicates,
    identical,
    skipped: local.skipped,
    checks: checkRecords(schema, { ...current, ...local.records })
  };
}

/**
 * 按实体的条数：新记录加上选了覆盖的同标识记录，按清单里的实体顺序，没有记录的实体不列。
 *
 * @param plan - 预览
 * @param records - 本机数据里读出的记录
 * @param schema - 数据模式清单（决定顺序）
 * @param choices - 同标识记录的处置
 * @returns 每个实体将导入的条数
 */
export function importCounts(
  plan: ImportPlan,
  records: Records,
  schema: SchemaManifest,
  choices: ImportChoices
): { readonly entity: string; readonly count: number }[] {
  const counts = new Map<string, number>();
  for (const id of written(plan, choices)) {
    const entity = records[id]!.entity;
    counts.set(entity, (counts.get(entity) ?? 0) + 1);
  }
  return schema.entities.flatMap(({ entity }) => {
    const count = counts.get(entity);
    return count ? [{ entity, count }] : [];
  });
}

/**
 * 要写进当前分支的变更：新记录整条新增，选了覆盖的同标识记录只改取值不同的字段，跳过的与没选的都不写。
 *
 * @param plan - 预览
 * @param records - 本机数据里读出的记录
 * @param current - 当前分支上的记录
 * @param choices - 同标识记录的处置
 * @returns 变更，新增在前
 */
export function importChanges(
  plan: ImportPlan,
  records: Records,
  current: Records,
  choices: ImportChoices
): RecordChange[] {
  const inserts = plan.fresh.map(id => ({
    operation: 'insert' as const,
    entity: records[id]!.entity,
    id,
    fields: records[id]!.fields
  }));
  const updates = plan.duplicates
    .filter(id => choices[id] === 'overwrite')
    .map(id => {
      const fields = records[id]!.fields;
      const changed = differing(fields, current[id]!.fields);
      return {
        operation: 'update' as const,
        entity: records[id]!.entity,
        id,
        fields: Object.fromEntries(changed.map(field => [field, fields[field]!]))
      };
    });
  return [...inserts, ...updates];
}

/**
 * 按记录数切批（纯函数）：每批至多 `size` 条，保持原顺序。
 *
 * @param items - 要写的项
 * @param size - 每批的上限
 * @returns 批次
 */
export function importBatches<T>(items: readonly T[], size: number = importBatchLimit()): T[][] {
  const batches: T[][] = [];
  for (let start = 0; start < items.length; start += size) batches.push(items.slice(start, start + size));
  return batches;
}

/** 会写进分支的记录：新记录与选了覆盖的同标识记录。 */
function written(plan: ImportPlan, choices: ImportChoices): string[] {
  return [...plan.fresh, ...plan.duplicates.filter(id => choices[id] === 'overwrite')];
}

/** 本机数据的取值与当前分支不同的字段（只看本机数据里有的字段）。 */
function differing(local: Readonly<Record<string, Value>>, existing: Readonly<Record<string, Value>>): string[] {
  return Object.keys(local).filter(field => (local[field] ?? null) !== (existing[field] ?? null));
}
