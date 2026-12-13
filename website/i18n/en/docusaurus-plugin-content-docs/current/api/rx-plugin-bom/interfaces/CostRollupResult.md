# CostRollupResult

Defined in: [packages/rx-plugin-bom/src/quantity/cost.ts:147](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/cost.ts#L147)

卷算结果：根节点明细树（金额均为规范十进制串，币种由上下文给出）。

## Properties

### context \{#context\}

```ts
context: CostRollupContext;
```

Defined in: [packages/rx-plugin-bom/src/quantity/cost.ts:148](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/cost.ts#L148)

---

### jointManifest? \{#jointmanifest\}

```ts
jointManifest?: object;
```

Defined in: [packages/rx-plugin-bom/src/quantity/cost.ts:151](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/cost.ts#L151)

仅实际消费联产来源时记录本快照的选择依据。

#### sources

```ts
sources: readonly JointCostSourceUse[];
```

---

### root \{#root\}

```ts
root: CostNodeDetail;
```

Defined in: [packages/rx-plugin-bom/src/quantity/cost.ts:149](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/cost.ts#L149)
