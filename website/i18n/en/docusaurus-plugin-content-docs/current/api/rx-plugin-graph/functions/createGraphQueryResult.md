# createGraphQueryResult()

```ts
function createGraphQueryResult<T>(items, truncated): GraphQueryResult<T>;
```

Defined in: [packages/rx-plugin-graph/src/graph-query-result.ts:4](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-graph/src/graph-query-result.ts#L4)

给数组附加不可枚举的截断状态，保持既有数组比较与序列化行为。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter   | Type      |
| ----------- | --------- |
| `items`     | `T`[]     |
| `truncated` | `boolean` |

## Returns

[`GraphQueryResult`](/api/rx-plugin-graph/type-aliases/GraphQueryResult.md)&lt;`T`&gt;
