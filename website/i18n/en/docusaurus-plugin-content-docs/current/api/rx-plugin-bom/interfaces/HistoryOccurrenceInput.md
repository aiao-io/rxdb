# HistoryOccurrenceInput

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:73](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L73)

一条历史行发生项输入（子件须为已存在的物料）。

## Properties

### childItemId \{#childitemid\}

```ts
childItemId: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:74](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L74)

---

### childRevisionId? \{#childrevisionid\}

```ts
childRevisionId?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:75](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L75)

---

### componentScrap? \{#componentscrap\}

```ts
componentScrap?: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:87](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L87)

---

### componentScrapConvention? \{#componentscrapconvention\}

```ts
componentScrapConvention?: "additive" | "yield";
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:88](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L88)

---

### componentScrapFixed? \{#componentscrapfixed\}

```ts
componentScrapFixed?: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:89](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L89)

---

### createdAt? \{#createdat\}

```ts
createdAt?: Date;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:100](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L100)

固定审计时间戳（US-525 AC#1）；缺省走系统时钟。

---

### designatorManaged? \{#designatormanaged\}

```ts
designatorManaged?: boolean;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:92](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L92)

---

### designators? \{#designators\}

```ts
designators?: HistoryDesignatorInput[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:96](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L96)

位号清单（US-507 阶段 C：随发生项 draft 装载，发布转移校验位号数 = qty）。

---

### ecnInId? \{#ecninid\}

```ts
ecnInId?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:114](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L114)

ECN 引入 / 截止（US-515 阶段 C 种子）：区间须与 ECN 生效日一致（派生校验照常）。

---

### ecnOutId? \{#ecnoutid\}

```ts
ecnOutId?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:115](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L115)

---

### effectiveFrom \{#effectivefrom\}

```ts
effectiveFrom: Date;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:78](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L78)

---

### effectiveTo? \{#effectiveto\}

```ts
effectiveTo?: Date | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:79](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L79)

---

### equivQty? \{#equivqty\}

```ts
equivQty?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:112](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L112)

---

### ext? \{#ext\}

```ts
ext?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:123](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L123)

扩展属性（US-519）：JSON 文本。

---

### flowDirection? \{#flowdirection\}

```ts
flowDirection?: "consume" | "by_product" | "scrap_out" | "produce";
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:103](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L103)

物料流方向（US-513，默认 consume）。

---

### formulaGrammarVersion? \{#formulagrammarversion\}

```ts
formulaGrammarVersion?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:82](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L82)

---

### id? \{#id\}

```ts
id?: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:98](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L98)

确定性装载的显式 id（US-525 种子）。

---

### isFixedQty? \{#isfixedqty\}

```ts
isFixedQty?: boolean;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:83](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L83)

---

### jointCostShare? \{#jointcostshare\}

```ts
jointCostShare?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:105](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L105)

联产品的显式固定成本份额，其他方向留空。

---

### lotCodes? \{#lotcodes\}

```ts
lotCodes?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:119](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L119)

---

### lotsizeFrom? \{#lotsizefrom\}

```ts
lotsizeFrom?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:85](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L85)

---

### lotsizeTo? \{#lotsizeto\}

```ts
lotsizeTo?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:86](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L86)

---

### operationSeq? \{#operationseq\}

```ts
operationSeq?: number | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:107](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L107)

投料工序（US-520）。

---

### phantomOverride? \{#phantomoverride\}

```ts
phantomOverride?: boolean | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:91](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L91)

---

### qty? \{#qty\}

```ts
qty?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:77](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L77)

规范十进制串（US-511 阶段 A 后可为公式行：省略 qty 时必给 qtyFormula）。

---

### qtyFormula? \{#qtyformula\}

```ts
qtyFormula?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:81](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L81)

---

### selectionConditionId? \{#selectionconditionid\}

```ts
selectionConditionId?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:121](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L121)

配置选择条件（US-517）：行发生项挂条件 id。

---

### substitutePriority? \{#substitutepriority\}

```ts
substitutePriority?: number | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:110](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L110)

---

### substituteRole? \{#substituterole\}

```ts
substituteRole?: "primary" | "substitute" | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:109](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L109)

替代组成员（US-512）：role / probability / equiv_qty；组装载见 HistoryHeaderInput.substituteGroups。

---

### supplyToVendor? \{#supplytovendor\}

```ts
supplyToVendor?: boolean;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:94](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L94)

委外供料标记（US-521）。

---

### tierGroupNo? \{#tiergroupno\}

```ts
tierGroupNo?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:84](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L84)

---

### unitFrom? \{#unitfrom\}

```ts
unitFrom?: number | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:117](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L117)

序列 / 批次有效性（US-518）：三维有效域 = 日期 × 序列 × 批次。

---

### unitTo? \{#unitto\}

```ts
unitTo?: number | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:118](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L118)

---

### uom? \{#uom\}

```ts
uom?: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:80](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L80)

---

### uomConversion? \{#uomconversion\}

```ts
uomConversion?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:90](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L90)

---

### updatedAt? \{#updatedat\}

```ts
updatedAt?: Date;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:101](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L101)

---

### usageProbability? \{#usageprobability\}

```ts
usageProbability?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:111](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L111)
