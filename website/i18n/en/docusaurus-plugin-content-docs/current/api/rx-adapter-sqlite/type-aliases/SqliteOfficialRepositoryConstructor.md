---
sidebar_label: 'SqliteOfficialRepositoryConstructor⟨T⟩'
---

# SqliteOfficialRepositoryConstructor`<T>`

```ts
type SqliteOfficialRepositoryConstructor<T> = new (adapter, EntityType) => T;
```

Defined in: [packages/rx-adapter-sqlite/src/sqlite-official.interface.ts:45](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite/src/sqlite-official.interface.ts#L45)

自定义 Repository 类的构造器签名。

## Type Parameters

| Type Parameter                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`RepositoryBase`](/api/rx/classes/RepositoryBase.md)&lt;`AnyEntityType`&gt; |

## Parameters

| Parameter    | Type                                                                                      |
| ------------ | ----------------------------------------------------------------------------------------- |
| `adapter`    | [`AiaoRxAdapterSqliteBase`](/api/rx-adapter-sqlite/interfaces/AiaoRxAdapterSqliteBase.md) |
| `EntityType` | [`EntityType`](/api/rx/type-aliases/EntityType.md)                                        |

## Returns

`T`
