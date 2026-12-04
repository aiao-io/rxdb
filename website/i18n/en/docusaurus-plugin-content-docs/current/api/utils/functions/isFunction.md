# isFunction()

```ts
function isFunction<T>(value): value is T & CallablePart<T>;
```

Defined in: [utils/src/types/isFunction.ts:6](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/utils/src/types/isFunction.ts#L6)

检查值是否为可调用函数，并保留已有函数签名。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type |
| --------- | ---- |
| `value`   | `T`  |

## Returns

`value is T & CallablePart<T>`
