# naturalKeyFor()

```ts
function naturalKeyFor(kind, data): string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/import-contract.ts:198](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/import-contract.ts#L198)

按「父键 + 标识列」构造自然键（JSON 数组文本，如 `["revision","A001","RevA"]`）。

## Parameters

| Parameter | Type                                                                                                                                     | Description                      |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `kind`    | \| `"item"` \| `"revision"` \| `"header"` \| `"line"` \| `"designator"` \| `"occurrence"` \| `"substitute_group"` \| `"operation_split"` | 记录层                           |
| `data`    | `Record`&lt;`string`, `unknown`&gt;                                                                                                      | 记录数据（须携带本层全部标识列） |

## Returns

`string`

自然键文本

## Throws

[BomImportContractError](/api/rx-plugin-bom/classes/BomImportContractError.md) 标识列缺失或为空、批次集合不是字符串数组、生效日不是有效日期
（点名自然键与字段，不逃逸 TypeError / SyntaxError / RangeError）

## Remarks

库内已有键集（[ExistingBomKeySets](/api/rx-plugin-bom/interfaces/ExistingBomKeySets.md)）也用本函数构造，保证同口径可比。
