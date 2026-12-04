# SubqueryBuilderProps

Defined in: [rx-model-react/src/query-builder/subquery-builder/subquery-builder.tsx:26](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-react/src/query-builder/subquery-builder/subquery-builder.tsx#L26)

[SubqueryBuilder](/api/rx-model-react/functions/SubqueryBuilder.md) 的 props。

## Properties

### fields \{#fields\}

```ts
fields: FieldMetadata[];
```

Defined in: [rx-model-react/src/query-builder/subquery-builder/subquery-builder.tsx:28](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-react/src/query-builder/subquery-builder/subquery-builder.tsx#L28)

字段列表。

---

### initialQuery? \{#initialquery\}

```ts
initialQuery?: QueryBuilderRuleGroup<Record<string, unknown>>;
```

Defined in: [rx-model-react/src/query-builder/subquery-builder/subquery-builder.tsx:30](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-react/src/query-builder/subquery-builder/subquery-builder.tsx#L30)

初始查询（只应用一次）。

---

### maxDepth? \{#maxdepth\}

```ts
maxDepth?: number;
```

Defined in: [rx-model-react/src/query-builder/subquery-builder/subquery-builder.tsx:32](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-react/src/query-builder/subquery-builder/subquery-builder.tsx#L32)

最大嵌套层级，缺省 `3`。

---

### onQueryChange? \{#onquerychange\}

```ts
onQueryChange?: (query) => void;
```

Defined in: [rx-model-react/src/query-builder/subquery-builder/subquery-builder.tsx:34](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-react/src/query-builder/subquery-builder/subquery-builder.tsx#L34)

查询变更事件（无规则时输出 undefined）。

#### Parameters

| Parameter | Type                                                                           |
| --------- | ------------------------------------------------------------------------------ |
| `query`   | \| \{ `combinator`: `"and"` \| `"or"`; `rules`: `unknown`[]; \} \| `undefined` |

#### Returns

`void`

---

### onValidationChange? \{#onvalidationchange\}

```ts
onValidationChange?: (result) => void;
```

Defined in: [rx-model-react/src/query-builder/subquery-builder/subquery-builder.tsx:36](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-react/src/query-builder/subquery-builder/subquery-builder.tsx#L36)

验证状态变更事件。

#### Parameters

| Parameter | Type                                                                     |
| --------- | ------------------------------------------------------------------------ |
| `result`  | [`ValidationResult`](/api/rx-model-react/interfaces/ValidationResult.md) |

#### Returns

`void`
