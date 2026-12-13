# EXPORT_TABLE_COLUMNS

```ts
const EXPORT_TABLE_COLUMNS: Record<ExportTable, readonly string[]>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:74](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L74)

各层的契约列序（祖先身份列铺平在前、本层数据列在后——与导入契约的扁平记录互逆，
导出体可直接重导）。十进制列 = 本清单与 [DECIMAL\_FIELDS](/api/rx-plugin-bom/variables/DECIMAL_FIELDS.md) 的交集。

- `occurrence` 的 `supply_to_vendor`（US-521 AC#3）：只多一个标记、不改展开的路径与
  数量，随行进入导出体，采购侧按它筛选即得委外供料清单；
- 引用列（如 `routingId`）按 US-521 口径导出：目标库须已有被引用对象，引用不到按依赖
  缺失失败（AC#13）；ECN 列与配置模型首期不经本契约（US-521 范围边界）。
