# rx_adapter_mutations()

```ts
function rx_adapter_mutations<T>(adapter, mutations): Promise<InstanceType<T>[]>;
```

Defined in: [packages/rx-adapter-sqlite-core/src/rx\_adapter\_mutations.ts:29](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/rx_adapter_mutations.ts#L29)

## Type Parameters

| Type Parameter                                                                                 | Default type                                       |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) | [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter   | Type                                                                                        |
| ----------- | ------------------------------------------------------------------------------------------- |
| `adapter`   | [`AiaoRxAdapterSqliteBase`](/api/rx-adapter-sqlite-core/classes/AiaoRxAdapterSqliteBase.md) |
| `mutations` | [`AiaoRxMutationsMap`](/api/rx/interfaces/AiaoRxMutationsMap.md)&lt;`T`&gt;                 |

## Returns

`Promise`&lt;`InstanceType`&lt;`T`&gt;[]&gt;
