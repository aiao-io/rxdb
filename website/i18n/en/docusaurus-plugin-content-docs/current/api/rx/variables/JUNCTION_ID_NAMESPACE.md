# JUNCTION_ID_NAMESPACE

```ts
const JUNCTION_ID_NAMESPACE: '9fb02b21-84d4-40f2-8847-bb5c3878b0e0' = '9fb02b21-84d4-40f2-8847-bb5c3878b0e0';
```

Defined in: [packages/rx/src/entity/many-to-many-entity.ts:36](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/many-to-many-entity.ts#L36)

关联行 id 的 uuid v5 命名空间（US-228）

## Remarks

协议常量，永不改变：改了它，已经落库、已经推上远端的关联行就和新算出来的 id 对不上，
同一对数据会出现两行（远端有成对唯一约束时推送报 23505）。
