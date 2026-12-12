# parseLotCodes()

```ts
function parseLotCodes(raw): string[] | null;
```

Defined in: [rx-plugin-bom/src/resolve/unit-lot.ts:58](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/unit-lot.ts#L58)

解析批次集合存储文本（JSON 字符串数组）。

## Parameters

| Parameter | Type               | Description                 |
| --------- | ------------------ | --------------------------- |
| `raw`     | `string` \| `null` | 存储列原文；NULL = 全部批次 |

## Returns

`string`[] \| `null`

批次集合；NULL 原样返回

## Throws

[BomResolutionError](/api/rx-plugin-bom/classes/BomResolutionError.md) 坏 JSON 或非字符串数组
