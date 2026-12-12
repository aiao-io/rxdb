# rx_adapter_mutations()

```ts
function rx_adapter_mutations<T>(adapter, mutations): Promise<InstanceType<T>[]>;
```

Defined in: [rx-adapter-sqlite-core/src/rx\_adapter\_mutations.ts:29](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-sqlite-core/src/rx_adapter_mutations.ts#L29)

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
