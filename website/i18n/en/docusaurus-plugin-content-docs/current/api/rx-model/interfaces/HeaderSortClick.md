# HeaderSortClick

Defined in: [packages/rx-model/src/entity-table/vtable/table-operations.ts:39](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/table-operations.ts#L39)

列头排序点击时 VTable 交出的状态

## Properties

### field \{#field\}

```ts
readonly field: unknown;
```

Defined in: [packages/rx-model/src/entity-table/vtable/table-operations.ts:41](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/table-operations.ts#L41)

被点击列的字段

---

### order \{#order\}

```ts
readonly order: unknown;
```

Defined in: [packages/rx-model/src/entity-table/vtable/table-operations.ts:43](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/table-operations.ts#L43)

点击后的排序方向：`asc` → `desc` → `normal` 轮转
