# rxio_adapter_mutations()

```ts
function rxio_adapter_mutations<T>(adapter, mutations): Promise<InstanceType<T>[]>;
```

Defined in: [rxio-adapter-sqlite-core/src/rxio\_adapter\_mutations.ts:28](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/rxio_adapter_mutations.ts#L28)

## Type Parameters

| Type Parameter                                                                                   | Default type                                         |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) | [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter   | Type                                                                                      |
| ----------- | ----------------------------------------------------------------------------------------- |
| `adapter`   | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `mutations` | [`RxDBMutationsMap`](/api/rxio/interfaces/RxDBMutationsMap.md)&lt;`T`&gt;                 |

## Returns

`Promise`&lt;`InstanceType`&lt;`T`&gt;[]&gt;
