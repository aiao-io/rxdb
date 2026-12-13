# toExclusionViolationError()

```ts
function toExclusionViolationError(cause, metadata): unknown;
```

Defined in: [packages/rx/src/system/exclusion-violation.ts:286](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/exclusion-violation.ts#L286)

把区间排他违约的原始错误归一成 [AiaoRxExclusionViolationError](/api/rx/classes/AiaoRxExclusionViolationError.md)。

## Parameters

| Parameter  | Type                                                       | Description                                                  |
| ---------- | ---------------------------------------------------------- | ------------------------------------------------------------ |
| `cause`    | `unknown`                                                  | 适配器抛出的原始错误；不是本实体声明的区间排他违约时原样返回 |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) | 写入实体的元数据                                             |

## Returns

`unknown`

归一后的错误，或原错误
