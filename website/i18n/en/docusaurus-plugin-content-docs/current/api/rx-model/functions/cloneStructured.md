# cloneStructured()

```ts
function cloneStructured<T>(value, seen?): T;
```

Defined in: [packages/rx-model/src/structural-equal.ts:15](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/structural-equal.ts#L15)

深复制模型状态中的结构化值，保留日期、字节序列和循环引用。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                 |
| --------- | ------------------------------------ |
| `value`   | `T`                                  |
| `seen?`   | `WeakMap`&lt;`object`, `unknown`&gt; |

## Returns

`T`
