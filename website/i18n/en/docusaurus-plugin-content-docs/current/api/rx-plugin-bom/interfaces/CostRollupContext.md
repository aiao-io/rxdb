# CostRollupContext

Defined in: [packages/rx-plugin-bom/src/quantity/cost.ts:63](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/cost.ts#L63)

成本卷算的上下文：评估日 + 币种 + 费率日（与 as_of_date 一并进缓存键）。

## Extends

- [`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md)

## Properties

### alternativeNo? \{#alternativeno\}

```ts
alternativeNo?: number;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:42](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L42)

根修订的备选方案选择（US-508 AC#3/#11），四个引擎同一口径：

- **只裁决根修订**的备选头：一个编号无法对任意子装配做有意义的选择（同 SAP CS11）；
- 指定且命中 → 用该备选；指定但根修订在上下文下没有该编号 → 解析 / 展开 / 数量 / 成本
  全部显式拒绝（[BomResolutionError](/api/rx-plugin-bom/classes/BomResolutionError.md)，字段 `alternativeNo`；成本经 BomCostError 包装），不返回空结果；
- 未指定且根有多个已发布备选 → 解析与展开标 `unresolved` 列候选、不展开也不合并任何备选的发生项，
  数量与成本拒绝；
- 子装配修订有多个已发布备选头 → 展开对该子节点标 `unresolved`、不下钻，数量与成本拒绝
  （本字段不裁决子头，须先消除子装配的歧义）。where-used 反查不受本字段约束（列出全部备选中的使用）。

#### Inherited from

[`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md).[`alternativeNo`](/api/rx-plugin-bom/interfaces/ResolutionContext.md#alternativeno)

---

### asOfDate \{#asofdate\}

```ts
asOfDate: Date;
```

Defined in: [packages/rx-plugin-bom/src/quantity/cost.ts:66](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/cost.ts#L66)

#### Overrides

[`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md).[`asOfDate`](/api/rx-plugin-bom/interfaces/ResolutionContext.md#asofdate)

---

### bomType \{#bomtype\}

```ts
bomType: 'ebom' | 'mbom' | 'sales';
```

Defined in: [packages/rx-plugin-bom/src/quantity/cost.ts:64](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/cost.ts#L64)

#### Overrides

[`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md).[`bomType`](/api/rx-plugin-bom/interfaces/ResolutionContext.md#bomtype)

---

### configSelection? \{#configselection\}

```ts
configSelection?: Record<string, string[]>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:26](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L26)

配置选择（US-517）：特征 code → 选中值集合；未给的特征按「未选择」求值。

#### Inherited from

[`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md).[`configSelection`](/api/rx-plugin-bom/interfaces/ResolutionContext.md#configselection)

---

### currency \{#currency\}

```ts
currency: string;
```

Defined in: [packages/rx-plugin-bom/src/quantity/cost.ts:67](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/cost.ts#L67)

---

### formulaParams? \{#formulaparams\}

```ts
formulaParams?: Record<string, string>;
```

Defined in: [packages/rx-plugin-bom/src/quantity/cost.ts:69](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/cost.ts#L69)

---

### jointCostSources? \{#jointcostsources\}

```ts
jointCostSources?: Readonly<Record<string, string>>;
```

Defined in: [packages/rx-plugin-bom/src/quantity/cost.ts:71](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/cost.ts#L71)

已解析输出修订到生产头的显式联产成本来源。

---

### lot? \{#lot\}

```ts
lot?: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:30](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L30)

批次（US-518）：精确匹配；未给 = 全部批次。

#### Inherited from

[`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md).[`lot`](/api/rx-plugin-bom/interfaces/ResolutionContext.md#lot)

---

### orgId \{#orgid\}

```ts
orgId: string;
```

Defined in: [packages/rx-plugin-bom/src/quantity/cost.ts:65](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/cost.ts#L65)

#### Overrides

[`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md).[`orgId`](/api/rx-plugin-bom/interfaces/ResolutionContext.md#orgid)

---

### rateDate \{#ratedate\}

```ts
rateDate: Date;
```

Defined in: [packages/rx-plugin-bom/src/quantity/cost.ts:68](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/cost.ts#L68)

---

### substituteAvailabilities? \{#substituteavailabilities\}

```ts
substituteAvailabilities?: Record<string, {
  uom: string;
  value: string;
}>;
```

Defined in: [packages/rx-plugin-bom/src/quantity/cost.ts:73](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/cost.ts#L73)

priority 组的成员可用量上限（US-512 AC#4）：只在 priority 且最高者不足时起作用；
值 + 单位按十进制值合同承载，键 = 成员物料 id。

#### Overrides

[`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md).[`substituteAvailabilities`](/api/rx-plugin-bom/interfaces/ResolutionContext.md#substituteavailabilities)

---

### substituteSelections? \{#substituteselections\}

```ts
substituteSelections?: Record<string, {
  allocation?: Record<string, string>;
  memberKey?: string;
}>;
```

Defined in: [packages/rx-plugin-bom/src/quantity/cost.ts:72](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/cost.ts#L72)

替代组的手动选择 / 分配（US-512，键 = 组 ID；兼容按组 code 选择，ID 优先）：
`memberKey` = 唯一选择（manual × allow_mix=false）；`allocation` = 按成员物料 id 的
primary 需求分配（manual × allow_mix=true）。未给且组 strategy=manual → unresolved。

#### Overrides

[`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md).[`substituteSelections`](/api/rx-plugin-bom/interfaces/ResolutionContext.md#substituteselections)

---

### unit? \{#unit\}

```ts
unit?: number;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:28](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L28)

序列号（US-518）：整数；未给且行有按序列区分的多候选时标 `unresolved`。

#### Inherited from

[`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md).[`unit`](/api/rx-plugin-bom/interfaces/ResolutionContext.md#unit)
