# KVSchemaEntry

Defined in: [rxio-model/src/entity-table/columns/column-utils.ts:102](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/column-utils.ts#L102)

keyValue 模式中单个键的属性描述

## Properties

### label? \{#label\}

```ts
label?: string;
```

Defined in: [rxio-model/src/entity-table/columns/column-utils.ts:104](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/column-utils.ts#L104)

显示标签（默认用键名）

---

### nullable? \{#nullable\}

```ts
nullable?: boolean;
```

Defined in: [rxio-model/src/entity-table/columns/column-utils.ts:110](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/column-utils.ts#L110)

是否可以为 null

---

### required? \{#required\}

```ts
required?: boolean;
```

Defined in: [rxio-model/src/entity-table/columns/column-utils.ts:108](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/column-utils.ts#L108)

是否必填

---

### type? \{#type\}

```ts
type?: "string" | "number" | "boolean" | "date" | "integer";
```

Defined in: [rxio-model/src/entity-table/columns/column-utils.ts:106](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/column-utils.ts#L106)

值类型（用于输入验证）
