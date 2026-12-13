# isFunction()

```ts
function isFunction<T>(value): value is T & CallablePart<T>;
```

Defined in: [packages/utils/src/types/isFunction.ts:6](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/utils/src/types/isFunction.ts#L6)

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
