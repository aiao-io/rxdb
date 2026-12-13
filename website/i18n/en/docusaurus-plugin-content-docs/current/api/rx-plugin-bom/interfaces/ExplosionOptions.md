# ExplosionOptions

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:71](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L71)

数量展开选项。

## Properties

### budgets? \{#budgets\}

```ts
budgets?: ExpansionBudgets;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:80](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L80)

预算，与 `expandBom` 同一结算（取消 → 深度 → 返回路径数 → 展开数），触顶标 truncated：路径节点是需求行与
虚拟件穿透，返回路径数含根。产出行（副产 / 废料 / 联产品）、未命中的阶梯行、未分摊的替代成员及其下的子树
不是数量遍历的路径节点、不计预算，这类结构上展开可能先于数量展开截断。

---

### params? \{#params\}

```ts
params?: Record<string, string>;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:74](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L74)

公式参数（公式行按语法版本求值用）。

---

### plannedQty \{#plannedqty\}

```ts
plannedQty: PlannedQuantity;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:72](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L72)

---

### signal? \{#signal\}

```ts
signal?: AbortSignal;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:81](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L81)
