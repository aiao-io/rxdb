# ExplosionSteps

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:91](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L91)

一条需求行的七步中间值（US-525 算式面板的展示输入；面板只展示、不重算）。

## Properties

### assemblyScrapped \{#assemblyscrapped\}

```ts
assemblyScrapped: ExplosionStepValue;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:95](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L95)

第 2 步 P'：装配损耗后。

---

### componentScrapped \{#componentscrapped\}

```ts
componentScrapped: ExplosionStepValue;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:99](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L99)

第 4 步 G'：组件损耗后（含固定损耗）。

---

### converted \{#converted\}

```ts
converted: ExplosionStepValue;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:103](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L103)

第 6 步 D：换算到子件库存单位。

---

### gross \{#gross\}

```ts
gross: ExplosionStepValue;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:97](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L97)

第 3 步 G：组件毛需求（行 UoM；定量 / 公式 / 阶梯命中行）。

---

### operationScrapped \{#operationscrapped\}

```ts
operationScrapped: ExplosionStepValue | null;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:101](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L101)

第 5 步 G″：工序损耗（从投料工序含至末工序逐道累乘；无工序行为 null）。

---

### phantom \{#phantom\}

```ts
phantom: object;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:105](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L105)

本行自身的 phantom 判定（COALESCE(phantom_override, default_phantom)）。

#### revisionId

```ts
revisionId: string | null;
```

#### source

```ts
source: 'override' | 'revision' | 'fallback';
```

#### value

```ts
value: boolean;
```

---

### planned \{#planned\}

```ts
planned: ExplosionStepValue;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion.ts:93](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion.ts#L93)

第 1 步 P：父计划量（头基准单位，已由上层归一）。
