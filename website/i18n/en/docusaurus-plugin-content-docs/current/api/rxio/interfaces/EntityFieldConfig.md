# ~~Interface: EntityFieldConfig~~

Defined in: [rxio/src/entity/entity-field.utils.ts:57](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-field.utils.ts#L57)

## Deprecated

用 [EntityFieldDescriptor](/api/rxio/type-aliases/EntityFieldDescriptor.md) 取代。本接口的布尔标志全是可选的，
「没声明」与「声明为 false」不可区分，且完全没有 `encrypted` / `format` / `options`。

## Properties

### ~~displayName~~ \{#displayname\}

```ts
displayName: string;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-field.utils.ts#L59)

---

### ~~enumValues?~~ \{#enumvalues\}

```ts
enumValues?: readonly string[];
```

Defined in: [rxio/src/entity/entity-field.utils.ts:65](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-field.utils.ts#L65)

---

### ~~field~~ \{#field\}

```ts
field: string;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:58](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-field.utils.ts#L58)

---

### ~~keyValueSchema?~~ \{#keyvalueschema\}

```ts
keyValueSchema?: Record<string, KeyValueSchemaEntry>;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:66](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-field.utils.ts#L66)

---

### ~~nullable?~~ \{#nullable\}

```ts
nullable?: boolean;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:62](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-field.utils.ts#L62)

---

### ~~readonly?~~ \{#readonly\}

```ts
readonly?: boolean;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:61](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-field.utils.ts#L61)

---

### ~~relatedEntityName?~~ \{#relatedentityname\}

```ts
relatedEntityName?: string;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:67](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-field.utils.ts#L67)

---

### ~~relatedNamespace?~~ \{#relatednamespace\}

```ts
relatedNamespace?: string;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:68](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-field.utils.ts#L68)

---

### ~~required?~~ \{#required\}

```ts
required?: boolean;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:63](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-field.utils.ts#L63)

---

### ~~type~~ \{#type\}

```ts
type: EntityFieldType;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:60](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-field.utils.ts#L60)

---

### ~~unique?~~ \{#unique\}

```ts
unique?: boolean;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:64](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-field.utils.ts#L64)
