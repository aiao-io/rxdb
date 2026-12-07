# FieldMetadata

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:112](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L112)

字段元数据

## Properties

### description? \{#description\}

```ts
description?: string;
```

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:128](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L128)

字段描述

---

### displayName \{#displayname\}

```ts
displayName: string;
```

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:120](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L120)

显示名称

---

### enum? \{#enum\}

```ts
enum?: unknown[];
```

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:140](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L140)

枚举值（如果适用）

---

### isRelation? \{#isrelation\}

```ts
isRelation?: boolean;
```

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:148](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L148)

是否是关系字段

---

### keyValueFields? \{#keyvaluefields\}

```ts
keyValueFields?: FieldMetadata[];
```

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:164](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L164)

keyValue 子属性字段列表（用于嵌套属性查询）

---

### name \{#name\}

```ts
name: string;
```

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:116](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L116)

字段名称

---

### nullable? \{#nullable\}

```ts
nullable?: boolean;
```

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:136](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L136)

是否可空

---

### pattern? \{#pattern\}

```ts
pattern?: string;
```

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:144](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L144)

正则验证（字符串类型）

---

### relationFields? \{#relationfields\}

```ts
relationFields?: FieldMetadata[];
```

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:160](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L160)

关系目标实体的字段列表（用于 EXISTS 子查询）

---

### relationKind? \{#relationkind\}

```ts
relationKind?: "1:1" | "1:m" | "m:1" | "m:n";
```

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:156](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L156)

关系类型（1:1, 1:m, m:1, m:n）

---

### relationTarget? \{#relationtarget\}

```ts
relationTarget?: string;
```

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:152](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L152)

关系目标实体名称

---

### required? \{#required\}

```ts
required?: boolean;
```

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:132](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L132)

是否必填

---

### type \{#type\}

```ts
type: PropertyType;
```

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:124](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L124)

字段类型
