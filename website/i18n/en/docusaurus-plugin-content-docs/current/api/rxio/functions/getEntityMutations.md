# getEntityMutations()

```ts
function getEntityMutations<T>(options): RxDBMutationsMap<T>;
```

Defined in: [rxio/src/entity/entity.utils.ts:469](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity.utils.ts#L469)

获取实体变更映射

## Type Parameters

| Type Parameter                                                                                   | Default type                                         |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) | [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter | Type                                                                                  |
| --------- | ------------------------------------------------------------------------------------- |
| `options` | [`EntityMutationsOptions`](/api/rxio/interfaces/EntityMutationsOptions.md)&lt;`T`&gt; |

## Returns

[`RxDBMutationsMap`](/api/rxio/interfaces/RxDBMutationsMap.md)&lt;`T`&gt;
