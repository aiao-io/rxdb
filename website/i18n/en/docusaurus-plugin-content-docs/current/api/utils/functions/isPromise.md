# isPromise()

```ts
function isPromise<T>(value): value is Promise<T>;
```

Defined in: [utils/src/types/isPromise.ts:4](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/utils/src/types/isPromise.ts#L4)

检查值是否包含可调用的 then 方法。

## Type Parameters

| Type Parameter                    | Default type |
| --------------------------------- | ------------ |
| <a id="type-parameter-t"></a> `T` | `unknown`    |

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `value`   | `unknown` |

## Returns

`value is Promise<T>`
