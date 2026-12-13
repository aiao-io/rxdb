# HistoryBatchInput

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:184](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L184)

一次历史装载的输入：批次号由调用方给定，同一输入装载两遍批次号逐字相同（AC#18）。

## Properties

### batchNo \{#batchno\}

```ts
batchNo: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:185](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L185)

---

### createdAt? \{#createdat\}

```ts
createdAt?: Date;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:211](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L211)

---

### ecns? \{#ecns\}

```ts
ecns?: HistoryEcnInput[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:188](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L188)

ECN 变更单（US-515 阶段 C 种子）：draft 装载 + 发布转移，盖批次号跳过追溯检查。

---

### headerOverlays? \{#headeroverlays\}

```ts
headerOverlays?: object[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:190](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L190)

既有头的行操作：批次开放期间执行，所有非空 ECN 引用须在本批装载；草稿头仍可不挂 ECN。

#### cutoffs?

```ts
cutoffs?: object[];
```

截止标记：行发生项 → 截止它的 ECN（effective_to 由 ECN 生效日派生）。

#### headerId

```ts
headerId: string;
```

#### headerPatch?

```ts
headerPatch?: object;
```

头字段补丁（US-514 阶段 D 种子补 cost_lot_qty / routing_id；open 批次期间放行）。

##### headerPatch.costLotQty?

```ts
costLotQty?: string | null;
```

##### headerPatch.routingId?

```ts
routingId?: string | null;
```

#### lines?

```ts
lines?: object[];
```

追加行（挂 ECN；矩阵在 open 批次下放行 released 历史 ECN）。

#### occurrenceAdds?

```ts
occurrenceAdds?: object[];
```

既有逻辑行上追加发生项（改量 / 改版 = 截止 + 同逻辑行引入）。

---

### headers \{#headers\}

```ts
headers: HistoryHeaderInput[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:208](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L208)

---

### id? \{#id\}

```ts
id?: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:210](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L210)

确定性装载的显式批次行 id 与固定审计时间戳（US-525 种子）；缺省走默认值。

---

### revisions \{#revisions\}

```ts
revisions: HistoryRevisionInput[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:186](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L186)

---

### updatedAt? \{#updatedat\}

```ts
updatedAt?: Date;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-loader.ts:212](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-loader.ts#L212)
