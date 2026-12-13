# ExpansionBudgets

Defined in: [packages/rx-plugin-bom/src/resolve/expansion.ts:40](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/expansion.ts#L40)

展开 / 反查预算（US-510 AC#1/#10）：深度、展开数、返回路径数，任一触顶即截断。
数量展开（`explodeBom`）复用同一结算，节点即它生成的路径节点（需求行与虚拟件穿透）。

## Properties

### depth? \{#depth\}

```ts
depth?: number;
```

Defined in: [packages/rx-plugin-bom/src/resolve/expansion.ts:42](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/expansion.ts#L42)

结果节点距根的最大边数（根 = 0），默认 128。

---

### expansions? \{#expansions\}

```ts
expansions?: number;
```

Defined in: [packages/rx-plugin-bom/src/resolve/expansion.ts:44](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/expansion.ts#L44)

展开次数（每生成一个非根节点计一次，根不计），默认 100,000。

---

### paths? \{#paths\}

```ts
paths?: number;
```

Defined in: [packages/rx-plugin-bom/src/resolve/expansion.ts:46](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/expansion.ts#L46)

返回节点数：结果里的全部节点（下钻含根；反查没有根节点），默认 100,000。
