# CostRollupBudgets

Defined in: [rx-plugin-bom/src/quantity/cost.ts:77](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/quantity/cost.ts#L77)

成本明细树预算；每条共享 DAG 边在结果树中都算一个节点。

## Properties

### depth? \{#depth\}

```ts
depth?: number;
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:79](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/quantity/cost.ts#L79)

根为 0 的最大明细深度，默认复用数量展开的 128。

***

### nodes? \{#nodes\}

```ts
nodes?: number;
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:81](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/quantity/cost.ts#L81)

返回明细节点总数，默认复用数量展开的 100,000。
