# createGraphQueryResult()

```ts
function createGraphQueryResult<T>(items, truncated): GraphQueryResult<T>;
```

Defined in: [rxio-plugin-graph/src/graph-query-result.ts:4](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/src/graph-query-result.ts#L4)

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

[`GraphQueryResult`](/api/rxio-plugin-graph/type-aliases/GraphQueryResult.md)&lt;`T`&gt;
