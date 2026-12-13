# readFirst()

```ts
function readFirst<T>(query): Promise<T[]>;
```

Defined in: [packages/rx-plugin-board/src/query.ts:33](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/query.ts#L33)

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
