# useCountNeighbors()

```ts
function useCountNeighbors<T>(EntityType, options): AiaoRxResource<number>;
```

Defined in: [packages/rx-angular/src/hooks.ts:277](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-angular/src/hooks.ts#L277)

统计图结构中的邻接数量

## Type Parameters

| Type Parameter                                                                                                        |
| --------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`GraphEntityType`](/api/rx-plugin-graph/type-aliases/GraphEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                                  | Description |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `EntityType` | `T`                                                                                                                                                                   | 实体类      |
| `options`    | [`UseOptions`](/api/rx-angular/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rx/type-aliases/EntityStaticType.md)&lt;`T`, `"findNeighborsOptions"`&gt;&gt; | 图查询参数  |

## Returns

[`AiaoRxResource`](/api/rx-angular/interfaces/AiaoRxResource.md)&lt;`number`&gt;

返回包含数量的资源 signal
