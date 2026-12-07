# EntityFieldConfig

Defined in: [rxio-model/dist/entity-field.utils.d.ts:24](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-field.utils.d.ts#L24)

实体字段配置

## Properties

### displayName \{#displayname\}

```ts
displayName: string;
```

Defined in: [rxio-model/dist/entity-field.utils.d.ts:28](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-field.utils.d.ts#L28)

显示名称

---

### encrypted? \{#encrypted\}

```ts
encrypted?: boolean;
```

Defined in: [rxio-model/dist/entity-field.utils.d.ts:61](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-field.utils.d.ts#L61)

是否为加密列
仅在元数据声明 `encrypted: true` 时输出该键

---

### enumValues? \{#enumvalues\}

```ts
enumValues?: readonly string[];
```

Defined in: [rxio-model/dist/entity-field.utils.d.ts:40](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-field.utils.d.ts#L40)

枚举类型的可选值

---

### field \{#field\}

```ts
field: string;
```

Defined in: [rxio-model/dist/entity-field.utils.d.ts:26](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-field.utils.d.ts#L26)

字段名

---

### format? \{#format\}

```ts
format?: FieldFormat;
```

Defined in: [rxio-model/dist/entity-field.utils.d.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-field.utils.d.ts#L51)

字段语义标注（只影响展示与控件选择，不改变运行时值类型）
仅在元数据声明 `format` 时输出该键

---

### keyValueSchema? \{#keyvalueschema\}

```ts
keyValueSchema?: Record<string, KeyValueSchemaEntry>;
```

Defined in: [rxio-model/dist/entity-field.utils.d.ts:42](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-field.utils.d.ts#L42)

键值类型字段的 Schema

---

### nullable? \{#nullable\}

```ts
nullable?: boolean;
```

Defined in: [rxio-model/dist/entity-field.utils.d.ts:34](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-field.utils.d.ts#L34)

是否可为空

---

### options? \{#options\}

```ts
options?: Readonly<Record<string, FieldOptionDisplay>>;
```

Defined in: [rxio-model/dist/entity-field.utils.d.ts:56](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-field.utils.d.ts#L56)

枚举/多选值的展示元数据（label / color / disabled），键是 `enum` 的子集
仅在元数据声明 `options` 时输出该键

---

### readonly? \{#readonly\}

```ts
readonly?: boolean;
```

Defined in: [rxio-model/dist/entity-field.utils.d.ts:32](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-field.utils.d.ts#L32)

是否只读

---

### relatedEntityName? \{#relatedentityname\}

```ts
relatedEntityName?: string;
```

Defined in: [rxio-model/dist/entity-field.utils.d.ts:44](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-field.utils.d.ts#L44)

关系字段关联的实体名

---

### relatedNamespace? \{#relatednamespace\}

```ts
relatedNamespace?: string;
```

Defined in: [rxio-model/dist/entity-field.utils.d.ts:46](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-field.utils.d.ts#L46)

关系字段关联实体的命名空间

---

### required? \{#required\}

```ts
required?: boolean;
```

Defined in: [rxio-model/dist/entity-field.utils.d.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-field.utils.d.ts#L36)

是否必填

---

### type \{#type\}

```ts
type: EntityFieldType;
```

Defined in: [rxio-model/dist/entity-field.utils.d.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-field.utils.d.ts#L30)

字段类型

---

### unique? \{#unique\}

```ts
unique?: boolean;
```

Defined in: [rxio-model/dist/entity-field.utils.d.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-field.utils.d.ts#L38)

是否唯一
