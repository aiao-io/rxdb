# CONSTRAINT_NAME_MAX_BYTES

```ts
const CONSTRAINT_NAME_MAX_BYTES: 63 = 63;
```

Defined in: [packages/rx/src/entity/constraint-name.ts:27](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/constraint-name.ts#L27)

约束名总长上限（UTF-8 字节数）：PG 标识符上限 63 字节，SQLite 不受限但两边要对齐。
