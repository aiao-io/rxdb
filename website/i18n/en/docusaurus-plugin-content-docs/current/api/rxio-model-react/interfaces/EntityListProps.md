# EntityListProps

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:161](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L161)

[EntityList](/api/rxio-model-react/functions/EntityList.md) 的 props。

## Properties

### alreadyLinkedIds? \{#alreadylinkedids\}

```ts
alreadyLinkedIds?: Set<string>;
```

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:187](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L187)

已关联的实体 ID 集合（选择模式下过滤掉）。

---

### creationChain? \{#creationchain\}

```ts
creationChain?: string[];
```

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:177](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L177)

创建链路中的实体类型（namespace:name），用于阻断循环创建。

---

### draftParentEntity? \{#draftparententity\}

```ts
draftParentEntity?: EntityInstance | null;
```

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:173](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L173)

草稿父实体（级联新增场景）。

---

### editChain? \{#editchain\}

```ts
editChain?: string[];
```

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:179](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L179)

已打开详情对话框的记录 id 栈（含祖先记录），防无限套娃。

---

### fixedFormData? \{#fixedformdata\}

```ts
fixedFormData?: EntityFormData;
```

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:171](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L171)

预填充的外键数据（级联新增时传递给子实体对话框）。

---

### fixedQuery? \{#fixedquery\}

```ts
fixedQuery?: FilterQuery;
```

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:167](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L167)

固定查询条件，与用户筛选条件做 AND 合并（用于关系属性过滤）。

---

### initialFilter? \{#initialfilter\}

```ts
initialFilter?: string;
```

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:169](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L169)

外部导航传入的初始筛选条件（JSON 字符串）。

---

### mode? \{#mode\}

```ts
mode?: "select" | "default";
```

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:185](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L185)

列表模式：default=普通列表, select=选择模式（带 checkbox 列）。

---

### name \{#name\}

```ts
name: string;
```

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:165](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L165)

实体名（必填）。

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:163](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L163)

实体命名空间（必填）。

---

### onSelectionCancelled? \{#onselectioncancelled\}

```ts
onSelectionCancelled?: () => void;
```

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:193](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L193)

选择模式：取消选择时触发。

#### Returns

`void`

---

### onSelectionConfirmed? \{#onselectionconfirmed\}

```ts
onSelectionConfirmed?: (entities) => void;
```

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:191](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L191)

选择模式：确认选择时触发，携带选中的实体实例。

#### Parameters

| Parameter  | Type                                                                       |
| ---------- | -------------------------------------------------------------------------- |
| `entities` | [`EntityInstance`](/api/rxio-model-react/type-aliases/EntityInstance.md)[] |

#### Returns

`void`

---

### onViewEntity? \{#onviewentity\}

```ts
onViewEntity?: (record) => void;
```

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:189](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L189)

点击「查看」按钮时触发，携带对应行记录。

#### Parameters

| Parameter | Type                                                                         |
| --------- | ---------------------------------------------------------------------------- |
| `record`  | [`EntityTableRecord`](/api/rxio-model-react/interfaces/EntityTableRecord.md) |

#### Returns

`void`

---

### parentEntity? \{#parententity\}

```ts
parentEntity?: EntityInstance | null;
```

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:183](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L183)

父实体实例（用于 M2M 关系操作）。

---

### parentRelationName? \{#parentrelationname\}

```ts
parentRelationName?: string;
```

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:175](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L175)

父实体上关系属性名（如 'children'）。

---

### relationKind? \{#relationkind\}

```ts
relationKind?: RelationKind;
```

Defined in: [rxio-model-react/src/entity-list/entity-list.tsx:181](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-list/entity-list.tsx#L181)

关系类型（MANY_TO_MANY 时启用选择模式入口）。
