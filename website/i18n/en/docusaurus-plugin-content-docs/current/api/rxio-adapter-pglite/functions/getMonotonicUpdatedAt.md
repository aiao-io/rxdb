# getMonotonicUpdatedAt()

```ts
function getMonotonicUpdatedAt<T>(entity, preferred?): Date;
```

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:64](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.utils.ts#L64)

保证 updatedAt 单调递增：
同一毫秒内多次 update 时递增 1ms，避免同步端按 updatedAt 比较失效。

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter    | Type                      |
| ------------ | ------------------------- |
| `entity`     | `InstanceType`&lt;`T`&gt; |
| `preferred?` | `Date`                    |

## Returns

`Date`
