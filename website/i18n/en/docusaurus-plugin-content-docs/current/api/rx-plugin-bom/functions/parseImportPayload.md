# parseImportPayload()

```ts
function parseImportPayload(payload): ImportRecord[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/import-contract.ts:264](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/import-contract.ts#L264)

解析并结构校验导入载荷（已 `JSON.parse` 的 JSON 值）。

结构校验：记录数组；`kind` 合法；`source_ref` 必带（稳定源记录标识，诊断按它点名，
不按行号）；自然键标识列必填（数值列须是有限整数或文本）；十进制字段（[DECIMAL\_FIELDS](/api/rx-plugin-bom/variables/DECIMAL_FIELDS.md)）
收到 JSON number / boolean 等非字符串即拒绝，`null` 放行（可空字段）；生效区间两端须是有效日期
（importDate）；批次集合须是字符串数组。
字符串值原样保留、不做规范化——规范判定只来自存储层触发器，应用层不复刻（US-521 技术笔记）。

## Parameters

| Parameter | Type      | Description                  |
| --------- | --------- | ---------------------------- |
| `payload` | `unknown` | 已解析的 JSON 值（记录数组） |

## Returns

[`ImportRecord`](/api/rx-plugin-bom/interfaces/ImportRecord.md)[]

已校验的导入记录

## Throws

[BomImportContractError](/api/rx-plugin-bom/classes/BomImportContractError.md) 结构违约（点名记录下标与字段）
