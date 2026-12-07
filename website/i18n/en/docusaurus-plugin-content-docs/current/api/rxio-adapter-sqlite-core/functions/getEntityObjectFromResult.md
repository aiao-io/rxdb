# getEntityObjectFromResult()

```ts
function getEntityObjectFromResult<T>(metadata, columns, rows, opts?): Promise<T>;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.utils.ts:644](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/sqlite-core.utils.ts#L644)

从查询结果行创建实体对象

## Type Parameters

| Type Parameter                                       | Default type                                         |
| ---------------------------------------------------- | ---------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ `object` | [`EntityData`](/api/rxio/type-aliases/EntityData.md) |

## Parameters

| Parameter  | Type                                                                                           | Description |
| ---------- | ---------------------------------------------------------------------------------------------- | ----------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                                   | 实体元数据  |
| `columns`  | `string`[]                                                                                     | 列名数组    |
| `rows`     | [`SQLiteCompatibleType`](/api/rxio-adapter-sqlite-core/type-aliases/SQLiteCompatibleType.md)[] | 行数据数组  |
| `opts?`    | [`EncryptionContext`](/api/rxio-adapter-sqlite-core/interfaces/EncryptionContext.md)           | -           |

## Returns

`Promise`&lt;`T`&gt;

实体对象，键为 JS 属性名
