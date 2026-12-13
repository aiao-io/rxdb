# validateExportReady()

```ts
function validateExportReady(expansion, unresolved): void;
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:206](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L206)

校验展开结果是否可导出（US-521 AC#8）：标 `truncated` 或存在 `unresolved` 即拒绝，
错误点名原因与涉及的行 / 组——截断或未解析的结构交给 MRP 就是一份看起来正常的错误需求。

## Parameters

| Parameter             | Type                                                       | Description                         |
| --------------------- | ---------------------------------------------------------- | ----------------------------------- |
| `expansion`           | \{ `truncated`: \| \{ `reason`: `string`; \} \| `null`; \} | 展开结果（截断标记；`null` = 完整） |
| `expansion.truncated` | \| \{ `reason`: `string`; \} \| `null`                     | -                                   |
| `unresolved`          | `object`[]                                                 | 未解析行（各含候选集合）            |

## Returns

`void`

## Throws

[BomExportRejectedError](/api/rx-plugin-bom/classes/BomExportRejectedError.md) 结构不完整（truncated / unresolved 齐备时一次全部点名）
