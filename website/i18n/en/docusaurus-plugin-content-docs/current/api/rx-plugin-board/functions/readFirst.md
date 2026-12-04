# readFirst()

```ts
function readFirst<T>(query): Promise<T[]>;
```

Defined in: [rx-plugin-board/src/query.ts:33](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-plugin-board/src/query.ts#L33)

读取查询的首个快照，返回数组拷贝（门面活查询与 executor 仓储查询通用）。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                         |
| --------- | ------------------------------------------------------------ |
| `query`   | `Observable`&lt;readonly `T`[]&gt; \| `Promise`&lt;`T`[]&gt; |

## Returns

`Promise`&lt;`T`[]&gt;
