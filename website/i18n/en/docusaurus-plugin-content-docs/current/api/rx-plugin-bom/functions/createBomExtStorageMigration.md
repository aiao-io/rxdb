# createBomExtStorageMigration()

```ts
function createBomExtStorageMigration(name, dialect, declarations): MigrationType;
```

Defined in: [packages/rx-plugin-bom/src/ext-storage.ts:219](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/ext-storage.ts#L219)

先审计原始 JSON 与待补热键的类型，再在既有用户迁移事务内补齐缺失的存储声明。

## Parameters

| Parameter      | Type                                                                              |
| -------------- | --------------------------------------------------------------------------------- |
| `name`         | `string`                                                                          |
| `dialect`      | [`StorageDialect`](/api/rx/type-aliases/StorageDialect.md)                        |
| `declarations` | readonly [`EntityStorageOverride`](/api/rx/interfaces/EntityStorageOverride.md)[] |

## Returns

[`MigrationType`](/api/rx/interfaces/MigrationType.md)

## Remarks

只下发目录中缺失的托管列与索引：声明可增量演进（新迁移名 + 声明全集）；尚无表的实体
跳过审计与 DDL，由缺表补建按声明建表。
