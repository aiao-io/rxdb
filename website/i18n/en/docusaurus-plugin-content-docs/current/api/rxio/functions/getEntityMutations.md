# getEntityMutations()

```ts
function getEntityMutations<T>(options): RxDBMutationsMap<T>;
```

Defined in: [rxio/src/entity/entity.utils.ts:469](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity.utils.ts#L469)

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
