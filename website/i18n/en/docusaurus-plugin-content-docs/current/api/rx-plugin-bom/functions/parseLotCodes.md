# parseLotCodes()

```ts
function parseLotCodes(raw): string[] | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/unit-lot.ts:58](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/unit-lot.ts#L58)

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
