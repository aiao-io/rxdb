# isImageType()

```ts
function isImageType(filename): boolean;
```

Defined in: [utils/src/file/index.ts:70](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/utils/src/file/index.ts#L70)

判断文件是否为图片。

只看扩展名，不读文件内容，也不做 MIME 嗅探。

## Parameters

| Parameter  | Type     | Description  |
| ---------- | -------- | ------------ |
| `filename` | `string` | 文件名或路径 |

## Returns

`boolean`

扩展名属于图片则为 `true`，否则 `false`
