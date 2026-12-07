# rxDBColumnTypeToPGliteType()

```ts
function rxDBColumnTypeToPGliteType(property): PGliteDataType;
```

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:231](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/pglite.utils.ts#L231)

将 RxDB 属性类型转换为 PGlite 数据类型

加密列无论声明的是哪种 `PropertyType`，实际都物化为 `text`——落盘的是不透明的信封字符串。

## Parameters

| Parameter  | Type                                                                         |
| ---------- | ---------------------------------------------------------------------------- |
| `property` | [`EntityPropertyMetadata`](/api/rxio/type-aliases/EntityPropertyMetadata.md) |

## Returns

`PGliteDataType`
