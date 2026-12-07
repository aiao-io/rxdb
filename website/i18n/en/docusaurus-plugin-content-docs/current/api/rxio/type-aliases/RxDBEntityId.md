# RxDBEntityId

```ts
type RxDBEntityId = string | number | bigint;
```

Defined in: [rxio/src/entity/entity.interface.ts:61](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity.interface.ts#L61)

RxDB 实体主键的公共运行时类型。

`bigint` 主键必须位于有符号 64 位范围内，并仅由支持该类型的本地 adapter
持久化。binary 不允许作为主键。
