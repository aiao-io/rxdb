# QueryGroupProps

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:137](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L137)

[QueryGroup](/api/rxio-model-react/functions/QueryGroup.md) 的 props。

## Properties

### allowCollapse? \{#allowcollapse\}

```ts
allowCollapse?: boolean;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:151](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L151)

是否允许展开/收起组，缺省 `true`。

---

### depth? \{#depth\}

```ts
depth?: number;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:145](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L145)

嵌套深度，缺省 `0`。

---

### dragDropHandler? \{#dragdrophandler\}

```ts
dragDropHandler?: QueryDragDropHandler;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:149](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L149)

拖拽状态管理器；缺省时不渲染拖拽手柄。

---

### errors? \{#errors\}

```ts
errors?: ValidationError[];
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:143](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L143)

校验错误列表。

---

### fields \{#fields\}

```ts
fields: FieldMetadata[];
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:141](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L141)

字段列表。

---

### group \{#group\}

```ts
group: UIRuleGroup;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:139](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L139)

规则组。

---

### maxDepth? \{#maxdepth\}

```ts
maxDepth?: number;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:147](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L147)

最大嵌套层级，缺省 `5`。

---

### onAddGroup? \{#onaddgroup\}

```ts
onAddGroup?: (parentId) => void;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:155](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L155)

添加子组。

#### Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `parentId` | `string` |

#### Returns

`void`

---

### onAddRule? \{#onaddrule\}

```ts
onAddRule?: (event) => void;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:153](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L153)

添加规则。

#### Parameters

| Parameter        | Type                                                                                                              |
| ---------------- | ----------------------------------------------------------------------------------------------------------------- |
| `event`          | \{ `parentId`: `string`; `rule`: `Omit`&lt;[`UIRule`](/api/rxio-model-react/interfaces/UIRule.md), `"id"`&gt;; \} |
| `event.parentId` | `string`                                                                                                          |
| `event.rule`     | `Omit`&lt;[`UIRule`](/api/rxio-model-react/interfaces/UIRule.md), `"id"`&gt;                                      |

#### Returns

`void`

---

### onRemoveItem? \{#onremoveitem\}

```ts
onRemoveItem?: (id) => void;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:157](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L157)

删除规则或组。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `id`      | `string` |

#### Returns

`void`

---

### onUpdateCombinator? \{#onupdatecombinator\}

```ts
onUpdateCombinator?: (event) => void;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:161](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L161)

更新组合器。

#### Parameters

| Parameter          | Type                                                   |
| ------------------ | ------------------------------------------------------ |
| `event`            | \{ `combinator`: `"and"` \| `"or"`; `id`: `string`; \} |
| `event.combinator` | `"and"` \| `"or"`                                      |
| `event.id`         | `string`                                               |

#### Returns

`void`

---

### onUpdateRule? \{#onupdaterule\}

```ts
onUpdateRule?: (event) => void;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:159](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L159)

更新规则。

#### Parameters

| Parameter       | Type                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------- |
| `event`         | \{ `id`: `string`; `updates`: `Partial`&lt;[`UIRule`](/api/rxio-model-react/interfaces/UIRule.md)&gt;; \} |
| `event.id`      | `string`                                                                                                  |
| `event.updates` | `Partial`&lt;[`UIRule`](/api/rxio-model-react/interfaces/UIRule.md)&gt;                                   |

#### Returns

`void`
