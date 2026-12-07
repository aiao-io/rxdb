# ListFixedQuery

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:6](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L6)

列表的固定查询（详情页关系标签传入），结构同查询构建器的规则组

## Properties

### combinator \{#combinator\}

```ts
readonly combinator: "and" | "or";
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:8](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L8)

规则组合方式

---

### rules \{#rules\}

```ts
readonly rules: readonly unknown[];
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:10](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L10)

规则；嵌套规则组视为不能钉住排序域
