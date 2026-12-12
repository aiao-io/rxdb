import type { RxDB, TransactionExecutor } from '@aiao/rxdb';

import type { DataSeed } from '../../data/seeds';
import { FontFamily } from './font-book.entities';

/** [字体族, font-family 声明, 字重说明]，次序即 Family 列表的次序。 */
const FONT_SEEDS = [
  ['SF Pro', '-apple-system,BlinkMacSystemFont,sans-serif', 'Regular · Medium · Semibold · Bold'],
  ['Arial', 'Arial,sans-serif', 'Regular · Bold · Italic'],
  ['Helvetica Neue', '"Helvetica Neue",Helvetica,sans-serif', 'Regular · Bold · Italic'],
  ['Georgia', 'Georgia,serif', 'Regular · Italic · Bold'],
  ['Times New Roman', '"Times New Roman",Times,serif', 'Regular · Bold'],
  ['Menlo', 'Menlo,ui-monospace,monospace', 'Regular · Bold'],
  ['Courier New', '"Courier New",monospace', 'Regular · Bold'],
  ['Impact', 'Impact,sans-serif', 'Regular']
] as const;

/** 2026-12-01（P1-2）移除 Google Fonts 后，Inter 与 JetBrains Mono 不再是已加载字体，替换为真实系统字体。 */
const FONT_REPLACEMENTS = [
  ['Inter', { name: 'Arial', stack: 'Arial,sans-serif', styles: 'Regular · Bold · Italic' }],
  ['JetBrains Mono', { name: 'Menlo', stack: 'Menlo,ui-monospace,monospace', styles: 'Regular · Bold' }]
] as const;
const SF_PRO_STACK = '-apple-system,BlinkMacSystemFont,sans-serif';

/** 字体册的初始数据：八个字体族。 */
export const FONT_BOOK_SEED: DataSeed = {
  domain: 'fontbook',
  version: 2,
  async run(executor: TransactionExecutor, rxdb: RxDB): Promise<void> {
    const families = executor.getRepository(FontFamily);
    for (const [position, [name, stack, styles]] of FONT_SEEDS.entries()) {
      await families.create(rxdb.entityManager.instantiate(FontFamily, { name, stack, styles, position }));
    }
  },
  async migrate(executor: TransactionExecutor, fromVersion: number): Promise<void> {
    if (fromVersion !== 1) return;
    const families = executor.getRepository(FontFamily);
    const rows = await families.find({ where: { combinator: 'and' as const, rules: [] } });
    for (const row of rows) {
      const replacement = FONT_REPLACEMENTS.find(([from]) => from === row.name);
      if (replacement) await families.update(row, { ...replacement[1], position: row.position });
      if (row.name === 'SF Pro' && row.stack.includes('Inter')) await families.update(row, { stack: SF_PRO_STACK });
    }
  }
};
