# useGraphNeighbors()

```ts
function useGraphNeighbors<T>(EntityType, options): RxDBResource<GraphQueryResult<NeighborResult<T, EdgeInfo>>>;
```

Defined in: [rxio-angular/src/hooks.ts:259](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-angular/src/hooks.ts#L259)

查找图结构中的邻接实体

## Type Parameters

| Type Parameter                                                                                                          |
| ----------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`GraphEntityType`](/api/rxio-plugin-graph/type-aliases/GraphEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                                      | Description                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `EntityType` | `T`                                                                                                                                                                       | 实体类                               |
| `options`    | [`UseOptions`](/api/rxio-angular/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"findNeighborsOptions"`&gt;&gt; | 图查询参数（entityId、方向、层级等） |

## Returns

[`RxDBResource`](/api/rxio-angular/interfaces/RxDBResource.md)&lt;[`GraphQueryResult`](/api/rxio-angular/type-aliases/GraphQueryResult.md)&lt;[`NeighborResult`](/api/rxio-angular/interfaces/NeighborResult.md)&lt;`T`, [`EdgeInfo`](/api/rxio-plugin-graph/interfaces/EdgeInfo.md)&gt;&gt;&gt;

返回包含邻居实体的资源 signal

## Example

```typescript
const friends = useGraphNeighbors(User, {
  entityId: 'user-1',
  direction: 'out',
  level: 1
});
```
