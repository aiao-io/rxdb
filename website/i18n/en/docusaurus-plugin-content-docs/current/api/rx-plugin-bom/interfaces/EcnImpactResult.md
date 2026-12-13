# EcnImpactResult

Defined in: [packages/rx-plugin-bom/src/resolve/ecn.ts:48](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ecn.ts#L48)

ECN 影响面结果（AC#1）：被改的父物料 + 按 where-used 走到顶的整机与路径。

## Properties

### affectedItemIds \{#affecteditemids\}

```ts
affectedItemIds: string[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/ecn.ts:54](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ecn.ts#L54)

被 ECN 改动的 BOM 的父物料（成员发生项归属头的父物料，去重）。

---

### ecnId \{#ecnid\}

```ts
ecnId: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/ecn.ts:49](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ecn.ts#L49)

---

### ecnNo \{#ecnno\}

```ts
ecnNo: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/ecn.ts:50](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ecn.ts#L50)

---

### effectiveDate \{#effectivedate\}

```ts
effectiveDate: Date;
```

Defined in: [packages/rx-plugin-bom/src/resolve/ecn.ts:52](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ecn.ts#L52)

---

### state \{#state\}

```ts
state: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/ecn.ts:51](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ecn.ts#L51)

---

### topItems \{#topitems\}

```ts
topItems: object[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/ecn.ts:56](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ecn.ts#L56)

顶层整机（在被改头的作用域内无父物料）与命中路径（行发生项 ID 序列，子件 → 整机；经不同路径到达各一条）。

#### itemId

```ts
itemId: string;
```

#### paths

```ts
paths: string[][];
```
