# HistoryHeaderInput

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:127](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L127)

一张历史头的输入：挂本批修订（按 `revisionIndex` 引用），含逻辑行与发生项。

## Properties

### alternativeNo? \{#alternativeno\}

```ts
alternativeNo?: number;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:131](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L131)

---

### assemblyScrap? \{#assemblyscrap\}

```ts
assemblyScrap?: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:134](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L134)

---

### assemblyScrapConvention? \{#assemblyscrapconvention\}

```ts
assemblyScrapConvention?: "additive" | "yield";
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:135](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L135)

---

### baseQty? \{#baseqty\}

```ts
baseQty?: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:133](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L133)

---

### baseUom? \{#baseuom\}

```ts
baseUom?: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:132](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L132)

---

### bomType \{#bomtype\}

```ts
bomType: BomType;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:129](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L129)

---

### costLotQty? \{#costlotqty\}

```ts
costLotQty?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:137](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L137)

标准成本批量（US-514）：以头 base_uom 计；卷算必填。

---

### createdAt? \{#createdat\}

```ts
createdAt?: Date;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:144](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L144)

---

### ext? \{#ext\}

```ts
ext?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:141](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L141)

扩展属性（US-519）：JSON 文本，与仓储同按 attr_def 校验（字典声明了头的必填属性时必须给出）。

---

### id? \{#id\}

```ts
id?: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:143](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L143)

确定性装载的显式 id（US-525 种子）。

---

### jointCostShare? \{#jointcostshare\}

```ts
jointCostShare?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:139](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L139)

第一主产物的固定成本份额，旧单产留空。

---

### lines \{#lines\}

```ts
lines: object[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:146](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L146)

#### createdAt?

```ts
createdAt?: Date;
```

#### ecnInId?

```ts
ecnInId?: string | null;
```

#### id?

```ts
id?: string;
```

#### lineNo

```ts
lineNo: number;
```

#### occurrences

```ts
occurrences: HistoryOccurrenceInput[];
```

#### updatedAt?

```ts
updatedAt?: Date;
```

---

### orgId \{#orgid\}

```ts
orgId: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:130](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L130)

---

### revisionIndex \{#revisionindex\}

```ts
revisionIndex: number;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:128](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L128)

---

### routing? \{#routing\}

```ts
routing?: object;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:170](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L170)

工艺路线（US-524/520，B 层种子）：工序与行的投料工序/分摊。

#### allocations

```ts
allocations: object[];
```

#### id?

```ts
id?: string;
```

#### operations

```ts
operations: object[];
```

#### workCenterCode

```ts
workCenterCode: string;
```

#### workCenterId?

```ts
workCenterId?: string;
```

---

### substituteGroups? \{#substitutegroups\}

```ts
substituteGroups?: object[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:155](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L155)

替代组（US-512，B 层种子）：成员按 occurrence 序号引用本头的行。

#### allowMix?

```ts
allowMix?: boolean;
```

#### code

```ts
code: string;
```

#### ecnInId?

```ts
ecnInId?: string | null;
```

#### id?

```ts
id?: string;
```

#### members

```ts
members: object[];
```

#### strategy

```ts
strategy: 'priority' | 'proportional' | 'manual';
```

---

### updatedAt? \{#updatedat\}

```ts
updatedAt?: Date;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:145](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L145)
