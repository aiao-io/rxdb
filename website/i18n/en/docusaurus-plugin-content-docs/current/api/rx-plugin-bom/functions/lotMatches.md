# lotMatches()

```ts
function lotMatches(lotCodes, lot): boolean;
```

Defined in: [rx-plugin-bom/src/resolve/unit-lot.ts:97](https://github.com/aiao-io/rx/blob/da799daec8cebad164b93593b42ca9bf3e33f362/packages/rx-plugin-bom/src/resolve/unit-lot.ts#L97)

批次号是否命中批次集合（精确匹配）。

## Parameters

| Parameter  | Type                    | Description                       |
| ---------- | ----------------------- | --------------------------------- |
| `lotCodes` | `string`[] \| `null`    | 批次集合；NULL = 全部批次         |
| `lot`      | `string` \| `undefined` | 查询批次；未给 = 全部批次（恒真） |

## Returns

`boolean`
