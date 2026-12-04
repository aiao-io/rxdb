# toExclusionViolationError()

```ts
function toExclusionViolationError(cause, metadata): unknown;
```

Defined in: [rx/src/system/exclusion-violation.ts:286](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/system/exclusion-violation.ts#L286)

把区间排他违约的原始错误归一成 [RxDBExclusionViolationError](/api/rx/classes/RxDBExclusionViolationError.md)。

## Parameters

| Parameter  | Type                                                       | Description                                                  |
| ---------- | ---------------------------------------------------------- | ------------------------------------------------------------ |
| `cause`    | `unknown`                                                  | 适配器抛出的原始错误；不是本实体声明的区间排他违约时原样返回 |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) | 写入实体的元数据                                             |

## Returns

`unknown`

归一后的错误，或原错误
