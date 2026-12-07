# useGraphNeighbors()

```ts
function useGraphNeighbors<T>(EntityType, options): RxDBResource<GraphQueryResult<NeighborResult<T, EdgeInfo>>>;
```

Defined in: [rxio-vue/src/hooks.ts:397](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-vue/src/hooks.ts#L397)

查找图结构中的邻居实体

## Type Parameters

| Type Parameter                                                                                                          |
| ----------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`GraphEntityType`](/api/rxio-plugin-graph/type-aliases/GraphEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                                  | Description                                 |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `EntityType` | `T`                                                                                                                                                                   | 实体类                                      |
| `options`    | [`UseOptions`](/api/rxio-vue/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"findNeighborsOptions"`&gt;&gt; | 图查询选项（entityId、direction、level 等） |

## Returns

[`RxDBResource`](/api/rxio-vue/interfaces/RxDBResource.md)&lt;[`GraphQueryResult`](/api/rxio-vue/type-aliases/GraphQueryResult.md)&lt;[`NeighborResult`](/api/rxio-vue/interfaces/NeighborResult.md)&lt;`T`, [`EdgeInfo`](/api/rxio-plugin-graph/interfaces/EdgeInfo.md)&gt;&gt;&gt;

包含邻居实体的响应式资源对象

## Example

```typescript
// 整体持有：resource 是 reactive 对象，解构会拿到一次性快照（见 RxDBResource）
const friends = useGraphNeighbors(User, {
  entityId: 'user-1',
  direction: 'out',
  level: 1
});
// 模板里用 friends.value / friends.isLoading
```
