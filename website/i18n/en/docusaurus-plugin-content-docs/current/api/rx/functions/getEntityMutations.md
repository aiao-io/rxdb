# getEntityMutations()

```ts
function getEntityMutations<T>(options): RxDBMutationsMap<T>;
```

Defined in: [rx/src/entity/entity.utils.ts:469](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/entity.utils.ts#L469)

获取实体变更映射

## Type Parameters

| Type Parameter                                                                                 | Default type                                       |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) | [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter | Type                                                                                |
| --------- | ----------------------------------------------------------------------------------- |
| `options` | [`EntityMutationsOptions`](/api/rx/interfaces/EntityMutationsOptions.md)&lt;`T`&gt; |

## Returns

[`RxDBMutationsMap`](/api/rx/interfaces/RxDBMutationsMap.md)&lt;`T`&gt;
