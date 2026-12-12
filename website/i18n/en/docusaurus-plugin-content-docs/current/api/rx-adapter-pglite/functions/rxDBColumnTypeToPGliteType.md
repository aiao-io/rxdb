# rxDBColumnTypeToPGliteType()

```ts
function rxDBColumnTypeToPGliteType(property): PGliteDataType;
```

Defined in: [rx-adapter-pglite/src/pglite.utils.ts:244](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-pglite/src/pglite.utils.ts#L244)

将 RxDB 属性类型转换为 PGlite 数据类型

加密列无论声明的是哪种 `PropertyType`，实际都物化为 `text`——落盘的是不透明的信封字符串。

## Parameters

| Parameter  | Type                                                                       |
| ---------- | -------------------------------------------------------------------------- |
| `property` | [`EntityPropertyMetadata`](/api/rx/type-aliases/EntityPropertyMetadata.md) |

## Returns

`PGliteDataType`
