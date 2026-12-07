---
sidebar_label: 'WaSqliteMiniProgramRepositoryConstructor⟨T⟩'
---

# WaSqliteMiniProgramRepositoryConstructor`<T>`

```ts
type WaSqliteMiniProgramRepositoryConstructor<T> = new (adapter, EntityType) => T;
```

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:199](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L199)

小程序 adapter 可替换的仓库构造器。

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
