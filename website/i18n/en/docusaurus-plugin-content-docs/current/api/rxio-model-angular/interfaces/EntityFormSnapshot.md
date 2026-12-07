# EntityFormSnapshot

Defined in: [rxio-model/dist/entity-form/headless.d.ts:5](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-form/headless.d.ts#L5)

表单状态快照，消费方可以直接映射到自己的控件。

## Properties

### data \{#data\}

```ts
readonly data: EntityFormData;
```

Defined in: [rxio-model/dist/entity-form/headless.d.ts:13](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-form/headless.d.ts#L13)

当前表单值。

---

### dirty \{#dirty\}

```ts
readonly dirty: boolean;
```

Defined in: [rxio-model/dist/entity-form/headless.d.ts:21](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-form/headless.d.ts#L21)

数据是否相对最近一次输入发生变化。

---

### errors \{#errors\}

```ts
readonly errors: readonly FormFieldValidationError[];
```

Defined in: [rxio-model/dist/entity-form/headless.d.ts:17](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-form/headless.d.ts#L17)

当前字段错误。

---

### fields \{#fields\}

```ts
readonly fields: readonly FormFieldConfig[];
```

Defined in: [rxio-model/dist/entity-form/headless.d.ts:9](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-form/headless.d.ts#L9)

完整字段配置。

---

### fieldStates \{#fieldstates\}

```ts
readonly fieldStates: readonly EntityFormFieldSnapshot[];
```

Defined in: [rxio-model/dist/entity-form/headless.d.ts:11](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-form/headless.d.ts#L11)

每个字段当前值、错误、只读状态和默认展示文本。

---

### initialData \{#initialdata\}

```ts
readonly initialData: EntityFormData;
```

Defined in: [rxio-model/dist/entity-form/headless.d.ts:15](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-form/headless.d.ts#L15)

最近一次输入数据，用于取消。

---

### mode \{#mode\}

```ts
readonly mode: FormMode;
```

Defined in: [rxio-model/dist/entity-form/headless.d.ts:7](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-form/headless.d.ts#L7)

当前模式。

---

### readonly \{#readonly\}

```ts
readonly readonly: boolean;
```

Defined in: [rxio-model/dist/entity-form/headless.d.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-form/headless.d.ts#L23)

view 模式或字段只读时为 true。

---

### valid \{#valid\}

```ts
readonly valid: boolean;
```

Defined in: [rxio-model/dist/entity-form/headless.d.ts:19](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-form/headless.d.ts#L19)

当前数据是否通过校验。
