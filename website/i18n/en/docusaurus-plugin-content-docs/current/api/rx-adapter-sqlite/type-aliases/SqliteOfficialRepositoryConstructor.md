---
sidebar_label: 'SqliteOfficialRepositoryConstructor⟨T⟩'
---

# SqliteOfficialRepositoryConstructor`<T>`

```ts
type SqliteOfficialRepositoryConstructor<T> = new (adapter, EntityType) => T;
```

Defined in: [rx-adapter-sqlite/src/sqlite-official.interface.ts:45](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite/src/sqlite-official.interface.ts#L45)

自定义 Repository 类的构造器签名。

## Type Parameters

| Type Parameter                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`RepositoryBase`](/api/rx/classes/RepositoryBase.md)&lt;`AnyEntityType`&gt; |

## Parameters

| Parameter    | Type                                                                                  |
| ------------ | ------------------------------------------------------------------------------------- |
| `adapter`    | [`RxDBAdapterSqliteBase`](/api/rx-adapter-sqlite/interfaces/RxDBAdapterSqliteBase.md) |
| `EntityType` | [`EntityType`](/api/rx/type-aliases/EntityType.md)                                    |

## Returns

`T`
