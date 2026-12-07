# KVSchemaEntry

Defined in: [rxio-model/dist/entity-table/columns/column-utils.d.ts:69](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/columns/column-utils.d.ts#L69)

keyValue 模式中单个键的属性描述

## Properties

### label? \{#label\}

```ts
label?: string;
```

Defined in: [rxio-model/dist/entity-table/columns/column-utils.d.ts:71](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/columns/column-utils.d.ts#L71)

显示标签（默认用键名）

---

### nullable? \{#nullable\}

```ts
nullable?: boolean;
```

Defined in: [rxio-model/dist/entity-table/columns/column-utils.d.ts:77](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/columns/column-utils.d.ts#L77)

是否可以为 null

---

### required? \{#required\}

```ts
required?: boolean;
```

Defined in: [rxio-model/dist/entity-table/columns/column-utils.d.ts:75](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/columns/column-utils.d.ts#L75)

是否必填

---

### type? \{#type\}

```ts
type?: "string" | "number" | "boolean" | "date" | "integer";
```

Defined in: [rxio-model/dist/entity-table/columns/column-utils.d.ts:73](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/columns/column-utils.d.ts#L73)

值类型（用于输入验证）
