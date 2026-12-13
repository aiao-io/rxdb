# ResolutionContext

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:21](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L21)

解析上下文：类型、组织、评估日与备选选择。

## Remarks

`asOfDate` 必填——缺失即拒绝，不读系统时钟、不默认今天（US-508 AC#7/#8）。
[US-512] 的替代组选择、[US-517] 的配置与 [US-518] 的序列/批次在各自落地时扩入同一上下文，
不另开第二套入参。

## Extended by

- [`CostRollupContext`](/api/rx-plugin-bom/interfaces/CostRollupContext.md)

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

---

### asOfDate \{#asofdate\}

```ts
asOfDate: Date;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:24](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L24)

---

### bomType \{#bomtype\}

```ts
bomType: BomType;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:22](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L22)

---

### configSelection? \{#configselection\}

```ts
configSelection?: Record<string, string[]>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:26](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L26)

配置选择（US-517）：特征 code → 选中值集合；未给的特征按「未选择」求值。

---

### lot? \{#lot\}

```ts
lot?: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:30](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L30)

批次（US-518）：精确匹配；未给 = 全部批次。

---

### orgId \{#orgid\}

```ts
orgId: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:23](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L23)

---

### substituteAvailabilities? \{#substituteavailabilities\}

```ts
substituteAvailabilities?: Record<string, {
  uom: string;
  value: string;
}>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:53](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L53)

priority 组的成员可用量上限（US-512 AC#4）：只在 priority 且最高者不足时起作用；
值 + 单位按十进制值合同承载，键 = 成员物料 id。

---

### substituteSelections? \{#substituteselections\}

```ts
substituteSelections?: Record<string, {
  allocation?: Record<string, string>;
  memberKey?: string;
}>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:48](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L48)

替代组的手动选择 / 分配（US-512，键 = 组 ID；兼容按组 code 选择，ID 优先）：
`memberKey` = 唯一选择（manual × allow_mix=false）；`allocation` = 按成员物料 id 的
primary 需求分配（manual × allow_mix=true）。未给且组 strategy=manual → unresolved。

---

### unit? \{#unit\}

```ts
unit?: number;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:28](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L28)

序列号（US-518）：整数；未给且行有按序列区分的多候选时标 `unresolved`。
