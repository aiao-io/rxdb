# ResolvedLineOccurrence

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:57](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L57)

解析出的一行发生项（已按上下文过滤与修订解析）。

## Properties

### childItemId \{#childitemid\}

```ts
childItemId: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:61](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L61)

---

### childRevisionId \{#childrevisionid\}

```ts
childRevisionId: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:63](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L63)

precise 锁版；NULL = imprecise（跟随评估日已发布的最新修订）。

---

### effectiveFrom \{#effectivefrom\}

```ts
effectiveFrom: Date;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:75](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L75)

---

### effectiveTo \{#effectiveto\}

```ts
effectiveTo: Date | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:76](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L76)

---

### formulaGrammarVersion? \{#formulagrammarversion\}

```ts
formulaGrammarVersion?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:74](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L74)

公式行使用的语法版本。

---

### lineId \{#lineid\}

```ts
lineId: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:58](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L58)

---

### lineNo \{#lineno\}

```ts
lineNo: number;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:59](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L59)

---

### occurrenceId \{#occurrenceid\}

```ts
occurrenceId: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:60](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L60)

---

### qty \{#qty\}

```ts
qty: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:70](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L70)

规范十进制串；公式行的 qty 为空（US-511 阶段 A）。

---

### qtyFormula? \{#qtyformula\}

```ts
qtyFormula?: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:72](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L72)

公式行的表达式；普通数量行不增加此字段。

---

### resolvedChildRevisionId \{#resolvedchildrevisionid\}

```ts
resolvedChildRevisionId: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolution.ts:68](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolution.ts#L68)

imprecise 行解析所得的子件修订（precise 行与 `childRevisionId` 相同）；
imprecise 且评估日前无已发布修订时为 `null`（该子件按叶子处理，不再下钻）。
