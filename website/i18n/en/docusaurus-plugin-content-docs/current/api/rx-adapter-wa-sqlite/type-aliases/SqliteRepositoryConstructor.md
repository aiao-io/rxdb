---
sidebar_label: 'SqliteRepositoryConstructor⟨T⟩'
---

# SqliteRepositoryConstructor`<T>`

```ts
type SqliteRepositoryConstructor<T> = new (adapter, EntityType) => T;
```

Defined in: [packages/rx-adapter-wa-sqlite/src/sqlite.interface.ts:71](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/sqlite.interface.ts#L71)

SQLite 仓库构造函数类型。

## Type Parameters

| Type Parameter                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`RepositoryBase`](/api/rx/classes/RepositoryBase.md)&lt;`AnyEntityType`&gt; |

## Parameters

| Parameter    | Type                                                                                         |
| ------------ | -------------------------------------------------------------------------------------------- |
| `adapter`    | [`AiaoRxAdapterSqliteBase`](/api/rx-adapter-wa-sqlite/interfaces/AiaoRxAdapterSqliteBase.md) |
| `EntityType` | [`EntityType`](/api/rx/type-aliases/EntityType.md)                                           |

## Returns

`T`
