# HeaderSortClick

Defined in: [rxio-model/dist/entity-table/vtable/table-operations.d.ts:17](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/vtable/table-operations.d.ts#L17)

列头排序点击时 VTable 交出的状态

## Properties

### field \{#field\}

```ts
readonly field: unknown;
```

Defined in: [rxio-model/dist/entity-table/vtable/table-operations.d.ts:19](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/vtable/table-operations.d.ts#L19)

被点击列的字段

---

### order \{#order\}

```ts
readonly order: unknown;
```

Defined in: [rxio-model/dist/entity-table/vtable/table-operations.d.ts:21](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/vtable/table-operations.d.ts#L21)

点击后的排序方向：`asc` → `desc` → `normal` 轮转
