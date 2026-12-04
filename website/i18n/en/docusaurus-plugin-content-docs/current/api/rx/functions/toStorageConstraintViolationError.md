# toStorageConstraintViolationError()

```ts
function toStorageConstraintViolationError(cause, metadata, rows): unknown;
```

Defined in: [rx/src/system/exclusion-violation.ts:303](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/system/exclusion-violation.ts#L303)

写入路径的存储约束违约归一化：CHECK 归 [RxDBCheckViolationError](/api/rx/classes/RxDBCheckViolationError.md)、区间排他归
[RxDBExclusionViolationError](/api/rx/classes/RxDBExclusionViolationError.md)，其余原样返回。

## Parameters

| Parameter  | Type                                                             | Description                                                                         |
| ---------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `cause`    | `unknown`                                                        | 适配器抛出的原始错误                                                                |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)       | 写入实体的元数据                                                                    |
| `rows`     | readonly `Readonly`&lt;`Record`&lt;`string`, `unknown`&gt;&gt;[] | 适配器自己发出的行（CHECK 的冲突值只能取自它们，见 `toCheckViolationErrorForRows`） |

## Returns

`unknown`

归一后的错误，或原错误
