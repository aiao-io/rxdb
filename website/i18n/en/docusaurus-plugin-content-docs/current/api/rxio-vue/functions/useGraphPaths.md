# useGraphPaths()

```ts
function useGraphPaths<T>(EntityType, options): RxDBResource<GraphQueryResult<GraphPath<T>>>;
```

Defined in: [rxio-vue/src/hooks.ts:439](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-vue/src/hooks.ts#L439)

查找图中两个实体之间的路径

## Type Parameters

| Type Parameter                                                                                                          |
| ----------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`GraphEntityType`](/api/rxio-plugin-graph/type-aliases/GraphEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                              | Description                               |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `EntityType` | `T`                                                                                                                                                               | 实体类                                    |
| `options`    | [`UseOptions`](/api/rxio-vue/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"findPathsOptions"`&gt;&gt; | 路径查询选项（fromId、toId、maxDepth 等） |

## Returns

[`RxDBResource`](/api/rxio-vue/interfaces/RxDBResource.md)&lt;[`GraphQueryResult`](/api/rxio-vue/type-aliases/GraphQueryResult.md)&lt;[`GraphPath`](/api/rxio-vue/interfaces/GraphPath.md)&lt;`T`&gt;&gt;&gt;

包含路径的响应式资源对象

## Example

```typescript
// 整体持有：resource 是 reactive 对象，解构会拿到一次性快照（见 RxDBResource）
const paths = useGraphPaths(User, {
  fromId: 'user-1',
  toId: 'user-2',
  maxDepth: 5
});
// 模板里用 paths.value / paths.isLoading
```
