# exclusionTriggerNames()

```ts
function exclusionTriggerNames(constraintName): readonly [string, string];
```

Defined in: [packages/rx/src/entity/exclusion-constraint.ts:278](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/exclusion-constraint.ts#L278)

SQLite 侧一条排他的两个触发器名：约束名加 `_i`（插入）/ `_u`（更新），仍以 `ex_` 起头、进漂移比对。

## Parameters

| Parameter        | Type     |
| ---------------- | -------- |
| `constraintName` | `string` |

## Returns

readonly \[`string`, `string`\]
