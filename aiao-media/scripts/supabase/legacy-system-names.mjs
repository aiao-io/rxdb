/**
 * 改名前（`rxdb_*`）的平台对象名：只给 schema 30 之前的升级包与模拟旧库的测试用。
 *
 * 0.0.29 把平台参考 SQL 的表、函数、触发器、索引、策略、GUC 与频道从 `rxdb` 改成了 `rx`，产品迁移源码随之改成新名，
 * 服务于新装。schema 30 之前的已部署库在执行 `030-rx-rename-upgrade.sql` 之前一直是旧名：这之前的升级包要对旧名库执行，
 * 所以生成时把源码里的新名换回旧名。换名规则是改名 codemod 的逆运算，只认平台对象的命名形态，不碰产品对象。
 * 本模块不进生产初始化包，旧名只在这里出现。
 */

/** 第一个以新名运行的 schema：它的迁移（030）把旧名库改成新名。更早的升级包都对旧名库执行。 */
export const renameSchemaVersion = 30;

/** @type {ReadonlyArray<[RegExp, string]>} */
const legacyRules = [
  // 表、函数、触发器、序列、策略：rx_change → rxdb_change（前面不能是标识符字符，`public.rx_x` 与 `'rx_x'` 都算）
  [/(?<![A-Za-z0-9_$])rx_(?=[a-z])/g, 'rxdb_'],
  // 嵌在派生名中间：idx_rx_change_entity、update_rx_change_updated_at
  [/(?<=[A-Za-z0-9])_rx_(?=[a-z])/g, '_rxdb_'],
  // 事务级 GUC：rx.sync_enabled 等
  [/(?<![A-Za-z0-9_$])rx\.(?=(?:sync_enabled|captured_deletes|insert_changes|transaction_id|branch_id)\b)/g, 'rxdb.'],
  // Realtime 频道与报错前缀：'rx:changes'、'rx: bucketed entity …'
  [/(?<=['"])rx:/g, 'rxdb:'],
  // 咨询锁命名空间：hashtext('rx')
  [/(['"])rx\1/g, '$1rxdb$1']
];

/**
 * 把新名写成的 SQL 换回改名前的旧名
 *
 * @param {string} sql - 新名 SQL
 * @returns {string} 旧名 SQL
 */
export function toLegacySystemNames(sql) {
  return legacyRules.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), sql);
}
