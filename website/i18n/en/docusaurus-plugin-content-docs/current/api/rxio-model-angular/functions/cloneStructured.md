# cloneStructured()

```ts
function cloneStructured<T>(value, seen?): T;
```

Defined in: [rxio-model/dist/structural-equal.d.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/structural-equal.d.ts#L12)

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
