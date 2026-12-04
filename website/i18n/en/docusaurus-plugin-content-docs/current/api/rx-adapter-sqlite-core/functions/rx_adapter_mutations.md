# rx_adapter_mutations()

```ts
function rx_adapter_mutations<T>(adapter, mutations): Promise<InstanceType<T>[]>;
```

Defined in: [rx-adapter-sqlite-core/src/rx\_adapter\_mutations.ts:28](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/rx_adapter_mutations.ts#L28)

## Type Parameters

| Type Parameter                                                                                 | Default type                                       |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) | [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter   | Type                                                                                    |
| ----------- | --------------------------------------------------------------------------------------- |
| `adapter`   | [`RxDBAdapterSqliteBase`](/api/rx-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `mutations` | [`RxDBMutationsMap`](/api/rx/interfaces/RxDBMutationsMap.md)&lt;`T`&gt;                 |

## Returns

`Promise`&lt;`InstanceType`&lt;`T`&gt;[]&gt;
