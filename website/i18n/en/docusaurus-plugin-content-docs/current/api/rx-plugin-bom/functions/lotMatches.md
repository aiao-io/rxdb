# lotMatches()

```ts
function lotMatches(lotCodes, lot): boolean;
```

Defined in: [rx-plugin-bom/src/resolve/unit-lot.ts:97](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/resolve/unit-lot.ts#L97)

批次号是否命中批次集合（精确匹配）。

## Parameters

| Parameter  | Type                    | Description                       |
| ---------- | ----------------------- | --------------------------------- |
| `lotCodes` | `string`[] \| `null`    | 批次集合；NULL = 全部批次         |
| `lot`      | `string` \| `undefined` | 查询批次；未给 = 全部批次（恒真） |

## Returns

`boolean`
