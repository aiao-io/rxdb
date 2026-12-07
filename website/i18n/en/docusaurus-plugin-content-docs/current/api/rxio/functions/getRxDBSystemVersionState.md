# getRxDBSystemVersionState()

```ts
function getRxDBSystemVersionState(migrationNames): RxDBSystemVersionState;
```

Defined in: [rxio/src/system/migration.ts:283](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/migration.ts#L283)

从迁移名集合里解出两个版本号。

## Parameters

| Parameter        | Type                       | Description                                 |
| ---------------- | -------------------------- | ------------------------------------------- |
| `migrationNames` | `Iterable`&lt;`string`&gt; | `rxdb_migration` 全表的 `name` 列，顺序无关 |

## Returns

[`RxDBSystemVersionState`](/api/rxio/interfaces/RxDBSystemVersionState.md)

两个号各自的最大值；没有对应水位行时为 `0`

## Throws

[UnsupportedRxDBSystemVersionError](/api/rxio/classes/UnsupportedRxDBSystemVersionError.md) 任一水位行的版本段畸形时

## Remarks

取 `max` 而不是「最后一条」：水位行是历次迁移累积下来的，一个升到 6 的库里
`__rxdb_system_schema__:4` 那行仍在（迁移记录不删，删了等于丢掉执行历史），
而迁移表的读取顺序不保证。

用户自己的迁移名一律被跳过（前缀不匹配即 `undefined`），不会误判成水位。
