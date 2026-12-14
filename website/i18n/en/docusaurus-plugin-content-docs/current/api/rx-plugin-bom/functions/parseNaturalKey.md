# parseNaturalKey()

```ts
function parseNaturalKey(key): object;
```

Defined in: [rx-plugin-bom/src/resolve/import-contract.ts:222](https://github.com/aiao-io/rx/blob/da799daec8cebad164b93593b42ca9bf3e33f362/packages/rx-plugin-bom/src/resolve/import-contract.ts#L222)

把自然键文本解析回层与标识列段（[naturalKeyFor](/api/rx-plugin-bom/functions/naturalKeyFor.md) 的逆操作；
判环时从库内键集还原物料边用）。

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `key`     | `string` | 自然键文本  |

## Returns

`object`

层与标识列段（不含层名本身）

### kind

```ts
kind:
  | "item"
  | "revision"
  | "header"
  | "line"
  | "designator"
  | "occurrence"
  | "substitute_group"
  | "operation_split";
```

### parts

```ts
parts: string[];
```

## Throws

[BomImportContractError](/api/rx-plugin-bom/classes/BomImportContractError.md) 不是本契约产出的自然键文本
