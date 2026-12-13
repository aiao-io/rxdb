# advancedIndexStatements()

```ts
function advancedIndexStatements(metadata, dialect, tableRef, resolveIndexName?): string[];
```

Defined in: [packages/rx/src/entity/storage-ddl.ts:22](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/storage-ddl.ts#L22)

生成当前方言生效的高级索引 DDL。

## Parameters

| Parameter           | Type                                                       | Description                            |
| ------------------- | ---------------------------------------------------------- | -------------------------------------- |
| `metadata`          | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) | 实体存储元数据                         |
| `dialect`           | [`StorageDialect`](/api/rx/type-aliases/StorageDialect.md) | 目标方言                               |
| `tableRef`          | `string`                                                   | 适配器提供的物理表引用                 |
| `resolveIndexName?` | (`name`) => `string`                                       | 索引物理名解析；默认保持主表集的逻辑名 |

## Returns

`string`[]

当前方言的索引建表语句
