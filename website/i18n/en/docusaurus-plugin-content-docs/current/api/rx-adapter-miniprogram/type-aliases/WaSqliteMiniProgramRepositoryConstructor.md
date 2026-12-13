---
sidebar_label: 'WaSqliteMiniProgramRepositoryConstructor⟨T⟩'
---

# WaSqliteMiniProgramRepositoryConstructor`<T>`

```ts
type WaSqliteMiniProgramRepositoryConstructor<T> = new (adapter, EntityType) => T;
```

Defined in: [packages/rx-adapter-miniprogram/src/mini-program.interface.ts:199](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L199)

小程序 adapter 可替换的仓库构造器。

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
