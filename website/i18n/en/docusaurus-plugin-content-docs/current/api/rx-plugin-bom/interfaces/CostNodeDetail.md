# CostNodeDetail

Defined in: [rx-plugin-bom/src/quantity/cost.ts:128](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L128)

一个成本节点的明细（逐层可展开）。

## Properties

### baseUom \{#baseuom\}

```ts
baseUom: string;
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:132](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L132)

---

### batchCost \{#batchcost\}

```ts
batchCost: string;
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:134](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L134)

---

### batchQty \{#batchqty\}

```ts
batchQty: string;
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:131](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L131)

---

### children \{#children\}

```ts
children: CostNodeDetail[];
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:141](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L141)

---

### costLotQty \{#costlotqty\}

```ts
costLotQty: string;
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:133](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L133)

---

### credits \{#credits\}

```ts
credits: CostCreditLine[];
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:140](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L140)

---

### headerId \{#headerid\}

```ts
headerId: string;
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:129](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L129)

---

### itemId \{#itemid\}

```ts
itemId: string;
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:130](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L130)

---

### jointCost? \{#jointcost\}

```ts
jointCost?: JointCostSummary;
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:143](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L143)

仅联产数据提供过程净成本与各主产物分配明细。

---

### material \{#material\}

```ts
material: CostMaterialLine[];
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:136](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L136)

---

### overhead \{#overhead\}

```ts
overhead: string;
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:138](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L138)

---

### overheadReason \{#overheadreason\}

```ts
overheadReason: '按工时计' | '无路线' | '工作中心未声明制费';
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:139](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L139)

---

### processing \{#processing\}

```ts
processing: CostProcessingLine[];
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:137](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L137)

---

### unitCost \{#unitcost\}

```ts
unitCost: string;
```

Defined in: [rx-plugin-bom/src/quantity/cost.ts:135](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/cost.ts#L135)
