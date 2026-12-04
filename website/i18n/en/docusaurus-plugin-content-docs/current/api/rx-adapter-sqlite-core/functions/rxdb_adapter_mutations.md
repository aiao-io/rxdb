# rxdb_adapter_mutations()

```ts
function rxdb_adapter_mutations<T>(adapter, mutations): Promise<InstanceType<T>[]>;
```

Defined in: [packages/rx-adapter-sqlite-core/src/rxdb\_adapter\_mutations.ts:28](https://github.com/aiao-io/rxdb/blob/b5232040240cf1ccfbab0ebf9ba882a4af8268a0/packages/rx-adapter-sqlite-core/src/rxdb_adapter_mutations.ts#L28)

## Type Parameters

| Type Parameter                                                                                  | Default type                                        |
| ----------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](../../rx/type-aliases/EntityType.md) | [`EntityType`](../../rx/type-aliases/EntityType.md) |

## Parameters

| Parameter   | Type                                                                     |
| ----------- | ------------------------------------------------------------------------ |
| `adapter`   | [`RxDBAdapterSqliteBase`](../classes/RxDBAdapterSqliteBase.md)           |
| `mutations` | [`RxDBMutationsMap`](../../rx/interfaces/RxDBMutationsMap.md)&lt;`T`&gt; |

## Returns

`Promise`&lt;`InstanceType`&lt;`T`&gt;[]&gt;
