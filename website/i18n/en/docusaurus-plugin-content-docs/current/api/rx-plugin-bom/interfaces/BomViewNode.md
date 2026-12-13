# BomViewNode

Defined in: [packages/rx-plugin-bom/src/view-types.ts:27](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L27)

一个可见路径节点；相同物料在不同路径上有不同的 key。

## Extends

- [`ExpansionNode`](/api/rx-plugin-bom/interfaces/ExpansionNode.md)

## Properties

### depth \{#depth\}

```ts
depth: number;
```

Defined in: [packages/rx-plugin-bom/src/resolve/expansion.ts:61](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/expansion.ts#L61)

距根的发生项边数（根 = 0；反查时距被查子件的边数，一级使用方 = 1）。

#### Inherited from

[`ExpansionNode`](/api/rx-plugin-bom/interfaces/ExpansionNode.md).[`depth`](/api/rx-plugin-bom/interfaces/ExpansionNode.md#depth)

---

### description \{#description\}

```ts
description: string | null;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:30](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L30)

---

### effectiveFrom \{#effectivefrom\}

```ts
effectiveFrom: Date | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/expansion.ts:73](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/expansion.ts#L73)

到达本节点发生项的生效起点；根节点为 null。

#### Inherited from

[`ExpansionNode`](/api/rx-plugin-bom/interfaces/ExpansionNode.md).[`effectiveFrom`](/api/rx-plugin-bom/interfaces/ExpansionNode.md#effectivefrom)

---

### effectiveTo \{#effectiveto\}

```ts
effectiveTo: Date | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/expansion.ts:75](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/expansion.ts#L75)

到达本节点发生项的生效终点（开区间）；根节点为 null。

#### Inherited from

[`ExpansionNode`](/api/rx-plugin-bom/interfaces/ExpansionNode.md).[`effectiveTo`](/api/rx-plugin-bom/interfaces/ExpansionNode.md#effectiveto)

---

### expanded \{#expanded\}

```ts
expanded: boolean;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:33](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L33)

---

### hasChildren \{#haschildren\}

```ts
hasChildren: boolean;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:32](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L32)

---

### itemId \{#itemid\}

```ts
itemId: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/expansion.ts:63](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/expansion.ts#L63)

本节点物料 id（下钻 = 子件；反查 = 使用方父件）。

#### Inherited from

[`ExpansionNode`](/api/rx-plugin-bom/interfaces/ExpansionNode.md).[`itemId`](/api/rx-plugin-bom/interfaces/ExpansionNode.md#itemid)

---

### itemNo \{#itemno\}

```ts
itemNo: string;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:29](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L29)

---

### key \{#key\}

```ts
key: string;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:28](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L28)

---

### lineNo \{#lineno\}

```ts
lineNo: number | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/expansion.ts:71](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/expansion.ts#L71)

到达本节点发生项所在逻辑行的位号；根节点为 null。

#### Inherited from

[`ExpansionNode`](/api/rx-plugin-bom/interfaces/ExpansionNode.md).[`lineNo`](/api/rx-plugin-bom/interfaces/ExpansionNode.md#lineno)

---

### occurrenceId \{#occurrenceid\}

```ts
occurrenceId: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/expansion.ts:67](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/expansion.ts#L67)

到达本节点的发生项 id；根节点为 null。

#### Inherited from

[`ExpansionNode`](/api/rx-plugin-bom/interfaces/ExpansionNode.md).[`occurrenceId`](/api/rx-plugin-bom/interfaces/ExpansionNode.md#occurrenceid)

---

### path \{#path\}

```ts
path: string[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/expansion.ts:59](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/expansion.ts#L59)

行发生项 id 序列；下钻为根→本节点，反查为当前使用方→被查子件，根节点为空数组。

#### Inherited from

[`ExpansionNode`](/api/rx-plugin-bom/interfaces/ExpansionNode.md).[`path`](/api/rx-plugin-bom/interfaces/ExpansionNode.md#path)

---

### qty \{#qty\}

```ts
qty: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/expansion.ts:69](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/expansion.ts#L69)

到达本节点发生项的用量；根节点与公式行为 null。

#### Inherited from

[`ExpansionNode`](/api/rx-plugin-bom/interfaces/ExpansionNode.md).[`qty`](/api/rx-plugin-bom/interfaces/ExpansionNode.md#qty)

---

### quantity \{#quantity\}

```ts
quantity: PlannedQuantity | null;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:31](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L31)

---

### revisionId \{#revisionid\}

```ts
revisionId: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/expansion.ts:65](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/expansion.ts#L65)

解析所得修订 id（反查 = 头的父修订）；下钻 imprecise 且评估日前无已发布修订时为 null（叶子，不下钻）。

#### Inherited from

[`ExpansionNode`](/api/rx-plugin-bom/interfaces/ExpansionNode.md).[`revisionId`](/api/rx-plugin-bom/interfaces/ExpansionNode.md#revisionid)
