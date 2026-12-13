# ListFixedQuery

Defined in: [packages/rx-model/src/entity-list/manual-order-list.ts:22](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-list/manual-order-list.ts#L22)

列表的固定查询（详情页关系标签传入），结构同查询构建器的规则组

## Properties

### combinator \{#combinator\}

```ts
readonly combinator: "and" | "or";
```

Defined in: [packages/rx-model/src/entity-list/manual-order-list.ts:24](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-list/manual-order-list.ts#L24)

规则组合方式

---

### rules \{#rules\}

```ts
readonly rules: readonly unknown[];
```

Defined in: [packages/rx-model/src/entity-list/manual-order-list.ts:26](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-list/manual-order-list.ts#L26)

规则；嵌套规则组视为不能钉住排序域
