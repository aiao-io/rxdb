# ValueInputProps

Defined in: [rxio-model-react/src/query-builder/value-input/value-input.tsx:31](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/query-builder/value-input/value-input.tsx#L31)

[ValueInput](/api/rxio-model-react/functions/ValueInput.md) 的 props。

## Properties

### enumOptions? \{#enumoptions\}

```ts
enumOptions?: unknown[];
```

Defined in: [rxio-model-react/src/query-builder/value-input/value-input.tsx:39](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/query-builder/value-input/value-input.tsx#L39)

枚举选项列表。

---

### errorMessage? \{#errormessage\}

```ts
errorMessage?: string;
```

Defined in: [rxio-model-react/src/query-builder/value-input/value-input.tsx:45](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/query-builder/value-input/value-input.tsx#L45)

校验错误提示（显示为 tooltip 与错误样式）。

---

### fieldType? \{#fieldtype\}

```ts
fieldType?: string;
```

Defined in: [rxio-model-react/src/query-builder/value-input/value-input.tsx:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/query-builder/value-input/value-input.tsx#L33)

字段类型，缺省 `'string'`。

---

### onValueChange? \{#onvaluechange\}

```ts
onValueChange?: (value) => void;
```

Defined in: [rxio-model-react/src/query-builder/value-input/value-input.tsx:47](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/query-builder/value-input/value-input.tsx#L47)

值变更回调。

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `value`   | `unknown` |

#### Returns

`void`

---

### onWhereChange? \{#onwherechange\}

```ts
onWhereChange?: (where) => void;
```

Defined in: [rxio-model-react/src/query-builder/value-input/value-input.tsx:49](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/query-builder/value-input/value-input.tsx#L49)

子查询变更回调。

#### Parameters

| Parameter | Type                                                                                                                                              |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `where`   | \| [`QueryBuilderRuleGroup`](/api/rxio-model-react/interfaces/QueryBuilderRuleGroup.md)&lt;`Record`&lt;`string`, `unknown`&gt;&gt; \| `undefined` |

#### Returns

`void`

---

### operator? \{#operator\}

```ts
operator?: string;
```

Defined in: [rxio-model-react/src/query-builder/value-input/value-input.tsx:35](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/query-builder/value-input/value-input.tsx#L35)

操作符，缺省 `'='`。

---

### relationFields? \{#relationfields\}

```ts
relationFields?: FieldMetadata[];
```

Defined in: [rxio-model-react/src/query-builder/value-input/value-input.tsx:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/query-builder/value-input/value-input.tsx#L41)

关系字段的目标字段列表（exists 子查询用）。

---

### value? \{#value\}

```ts
value?: unknown;
```

Defined in: [rxio-model-react/src/query-builder/value-input/value-input.tsx:37](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/query-builder/value-input/value-input.tsx#L37)

当前值，缺省 `''`。

---

### where? \{#where\}

```ts
where?: QueryBuilderRuleGroup<Record<string, unknown>>;
```

Defined in: [rxio-model-react/src/query-builder/value-input/value-input.tsx:43](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/query-builder/value-input/value-input.tsx#L43)

exists 规则的 where 子查询。
