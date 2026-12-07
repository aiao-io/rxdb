---
sidebar_label: 'SqliteaiRepositoryConstructor⟨T⟩'
---

# SqliteaiRepositoryConstructor`<T>`

```ts
type SqliteaiRepositoryConstructor<T> = new (adapter, EntityType) => T;
```

Defined in: [rxio-adapter-sqliteai/src/sqliteai.interface.ts:43](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqliteai/src/sqliteai.interface.ts#L43)

自定义 Repository 类的构造器签名（用户可覆盖默认 Repository / TreeRepository）。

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
