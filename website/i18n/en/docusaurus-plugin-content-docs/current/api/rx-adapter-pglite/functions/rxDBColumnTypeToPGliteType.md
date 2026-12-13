# rxDBColumnTypeToPGliteType()

```ts
function rxDBColumnTypeToPGliteType(property): PGliteDataType;
```

Defined in: [rx-adapter-pglite/src/pglite.utils.ts:244](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-pglite/src/pglite.utils.ts#L244)

将 RxDB 属性类型转换为 PGlite 数据类型

加密列无论声明的是哪种 `PropertyType`，实际都物化为 `text`——落盘的是不透明的信封字符串。

## Parameters

| Parameter  | Type                                                                       |
| ---------- | -------------------------------------------------------------------------- |
| `property` | [`EntityPropertyMetadata`](/api/rx/type-aliases/EntityPropertyMetadata.md) |

## Returns

`PGliteDataType`
