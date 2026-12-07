---
sidebar_label: 'SqliteRepositoryConstructor⟨T⟩'
---

# SqliteRepositoryConstructor`<T>`

```ts
type SqliteRepositoryConstructor<T> = new (adapter, EntityType) => T;
```

Defined in: [rxio-adapter-wa-sqlite/src/sqlite.interface.ts:71](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-wa-sqlite/src/sqlite.interface.ts#L71)

SQLite 仓库构造函数类型。

## Type Parameters

| Type Parameter                                                                                                             |
| -------------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`RepositoryBase`](/api/rxio/classes/RepositoryBase.md)&lt;`AnyEntityType`&gt; |

## Parameters

| Parameter    | Type                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------ |
| `adapter`    | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md) |
| `EntityType` | [`EntityType`](/api/rxio/type-aliases/EntityType.md)                                       |

## Returns

`T`
