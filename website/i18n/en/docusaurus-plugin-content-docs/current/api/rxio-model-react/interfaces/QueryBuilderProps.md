---
sidebar_label: 'QueryBuilderProps⟨T⟩'
---

# QueryBuilderProps`<T>`

Defined in: [rxio-model-react/src/query-builder/query-builder/query-builder.tsx:39](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-builder/query-builder.tsx#L39)

[QueryBuilder](/api/rxio-model-react/functions/QueryBuilder.md) 的 props。

## Type Parameters

| Type Parameter                                       | Default type                        |
| ---------------------------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ `object` | `Record`&lt;`string`, `unknown`&gt; |

## Properties

### enableCollapse? \{#enablecollapse\}

```ts
enableCollapse?: boolean;
```

Defined in: [rxio-model-react/src/query-builder/query-builder/query-builder.tsx:53](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-builder/query-builder.tsx#L53)

是否开启分组展开/收起功能，缺省 `true`。

---

### enableDrag? \{#enabledrag\}

```ts
enableDrag?: boolean;
```

Defined in: [rxio-model-react/src/query-builder/query-builder/query-builder.tsx:51](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-builder/query-builder.tsx#L51)

是否开启拖拽排序功能，缺省 `true`。

---

### fields? \{#fields\}

```ts
fields?: FieldMetadata[];
```

Defined in: [rxio-model-react/src/query-builder/query-builder/query-builder.tsx:43](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-builder/query-builder.tsx#L43)

字段列表（直接传入，优先于 schema）。

---

### height? \{#height\}

```ts
height?: string;
```

Defined in: [rxio-model-react/src/query-builder/query-builder/query-builder.tsx:49](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-builder/query-builder.tsx#L49)

内容区域最大高度（超出后滚动），支持任意 CSS 长度值，如 `'400px'`、`'50vh'`，缺省 `'80vh'`。

---

### initialQuery? \{#initialquery\}

```ts
initialQuery?: RxDBQueryOutput<T>;
```

Defined in: [rxio-model-react/src/query-builder/query-builder/query-builder.tsx:45](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-builder/query-builder.tsx#L45)

初始查询条件（可选）。

---

### maxDepth? \{#maxdepth\}

```ts
maxDepth?: number;
```

Defined in: [rxio-model-react/src/query-builder/query-builder/query-builder.tsx:47](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-builder/query-builder.tsx#L47)

最大嵌套层级，缺省 `5`。

---

### onQueryChange? \{#onquerychange\}

```ts
onQueryChange?: (query) => void;
```

Defined in: [rxio-model-react/src/query-builder/query-builder/query-builder.tsx:55](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-builder/query-builder.tsx#L55)

查询条件变更事件。

#### Parameters

| Parameter | Type                                                                                |
| --------- | ----------------------------------------------------------------------------------- |
| `query`   | [`RxDBQueryOutput`](/api/rxio-model-react/interfaces/RxDBQueryOutput.md)&lt;`T`&gt; |

#### Returns

`void`

---

### onValidationChange? \{#onvalidationchange\}

```ts
onValidationChange?: (result) => void;
```

Defined in: [rxio-model-react/src/query-builder/query-builder/query-builder.tsx:57](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-builder/query-builder.tsx#L57)

验证状态变更事件。

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `result`  | [`ValidationResult`](/api/rxio-model-react/interfaces/ValidationResult.md) |

#### Returns

`void`

---

### schema? \{#schema\}

```ts
schema?: SchemaInfo;
```

Defined in: [rxio-model-react/src/query-builder/query-builder/query-builder.tsx:41](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-builder/query-builder.tsx#L41)

Schema 信息，包含字段定义。
