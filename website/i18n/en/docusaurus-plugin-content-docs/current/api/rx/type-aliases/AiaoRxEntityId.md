# AiaoRxEntityId

```ts
type AiaoRxEntityId = string | number | bigint;
```

Defined in: [packages/rx/src/entity/entity.interface.ts:61](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity.interface.ts#L61)

AiaoRx 实体主键的公共运行时类型。

`bigint` 主键必须位于有符号 64 位范围内，并仅由支持该类型的本地 adapter
持久化。binary 不允许作为主键。
