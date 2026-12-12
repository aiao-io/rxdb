# CostRollupResult

Defined in: [rx-plugin-bom/src/quantity/cost.ts:147](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L147)

卷算结果：根节点明细树（金额均为规范十进制串，币种由上下文给出）。

## Properties

### context \{#context\}

```ts
context: CostRollupContext;
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:148](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L148)

---

### jointManifest? \{#jointmanifest\}

```ts
jointManifest?: object;
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:151](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L151)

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

Defined in: [rx-plugin-bom/src/quantity/cost.ts:149](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L149)
