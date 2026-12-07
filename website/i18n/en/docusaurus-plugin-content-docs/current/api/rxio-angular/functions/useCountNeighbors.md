# useCountNeighbors()

```ts
function useCountNeighbors<T>(EntityType, options): RxDBResource<number>;
```

Defined in: [rxio-angular/src/hooks.ts:277](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-angular/src/hooks.ts#L277)

统计图结构中的邻接数量

## Type Parameters

| Type Parameter                                                                                                          |
| ----------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`GraphEntityType`](/api/rxio-plugin-graph/type-aliases/GraphEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                                      | Description |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `EntityType` | `T`                                                                                                                                                                       | 实体类      |
| `options`    | [`UseOptions`](/api/rxio-angular/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"findNeighborsOptions"`&gt;&gt; | 图查询参数  |

## Returns

[`RxDBResource`](/api/rxio-angular/interfaces/RxDBResource.md)&lt;`number`&gt;

返回包含数量的资源 signal
