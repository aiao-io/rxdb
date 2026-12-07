---
sidebar_label: 'QueryBuilderSnapshot⟨T⟩'
---

# QueryBuilderSnapshot`<T>`

Defined in: [rxio-model/dist/query-builder/services/headless.d.ts:6](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/headless.d.ts#L6)

查询构建器快照。

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Properties

### fields \{#fields\}

```ts
readonly fields: readonly FieldMetadata[];
```

Defined in: [rxio-model/dist/query-builder/services/headless.d.ts:8](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/headless.d.ts#L8)

---

### query \{#query\}

```ts
readonly query: RuleGroup<T>;
```

Defined in: [rxio-model/dist/query-builder/services/headless.d.ts:9](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/headless.d.ts#L9)

---

### readonly \{#readonly\}

```ts
readonly readonly: boolean;
```

Defined in: [rxio-model/dist/query-builder/services/headless.d.ts:12](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/headless.d.ts#L12)

---

### state \{#state\}

```ts
readonly state: QueryBuilderState<T>;
```

Defined in: [rxio-model/dist/query-builder/services/headless.d.ts:7](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/headless.d.ts#L7)

---

### valid \{#valid\}

```ts
readonly valid: boolean;
```

Defined in: [rxio-model/dist/query-builder/services/headless.d.ts:11](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/headless.d.ts#L11)

---

### validation \{#validation\}

```ts
readonly validation: ValidationResult;
```

Defined in: [rxio-model/dist/query-builder/services/headless.d.ts:10](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/headless.d.ts#L10)
