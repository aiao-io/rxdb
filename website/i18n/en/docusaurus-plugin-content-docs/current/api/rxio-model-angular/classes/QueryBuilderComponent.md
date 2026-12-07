---
sidebar_label: 'QueryBuilderComponent⟨T⟩'
---

# QueryBuilderComponent`<T>`

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:131](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L131)

Angular Query Builder 主组件

## Description

提供可视化的查询条件构建界面，支持：

- 传入 SchemaInfo 或 FieldMetadata[] 定义可用字段
- 拖拽重排规则和分组
- 嵌套分组（最大 5 层）
- 实时验证

## Example

```html
<rxio-query-builder (queryChange)="onQueryChange($event)" [schema]="schema" />
```

## Type Parameters

| Type Parameter                                       |
| ---------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ `object` |

## Implements

- `OnDestroy`

## Constructors

### Constructor

```ts
new QueryBuilderComponent<T>(): QueryBuilderComponent<T>;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:229](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L229)

#### Returns

`QueryBuilderComponent`&lt;`T`&gt;

## Properties

### dragDropHandler \{#dragdrophandler\}

```ts
readonly dragDropHandler: QueryDragDropHandler;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:181](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L181)

---

### enableCollapse \{#enablecollapse\}

```ts
readonly enableCollapse: InputSignal<boolean>;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:179](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L179)

是否开启分组展开/收起功能（默认开启）

---

### enableDrag \{#enabledrag\}

```ts
readonly enableDrag: InputSignal<boolean>;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:174](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L174)

是否开启拖拽排序功能（默认开启）

---

### fields \{#fields\}

```ts
readonly fields: InputSignal<FieldMetadata[]>;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:154](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L154)

字段列表（直接传入，优先于 schema）

---

### fieldsComputed \{#fieldscomputed\}

```ts
readonly fieldsComputed: Signal<FieldMetadata[]>;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:194](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L194)

计算后的字段列表

---

### hasRules \{#hasrules\}

```ts
readonly hasRules: Signal<boolean | undefined>;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:217](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L217)

是否有规则

---

### height \{#height\}

```ts
readonly height: InputSignal<string>;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:169](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L169)

内容区域最大高度（超出后滚动），支持任意 CSS 长度值，如 `'400px'`、`'50vh'`

---

### initialQuery \{#initialquery\}

```ts
readonly initialQuery: InputSignal<
  | RxDBQueryOutput<T>
  | undefined>;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:159](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L159)

初始查询条件（可选）

---

### maxDepth \{#maxdepth\}

```ts
readonly maxDepth: InputSignal<number>;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:164](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L164)

最大嵌套层级（默认 5）

---

### queryChange \{#querychange\}

```ts
readonly queryChange: OutputEmitterRef<RxDBQueryOutput<T>>;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:186](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L186)

查询条件变更事件

---

### rootGroup \{#rootgroup\}

```ts
readonly rootGroup: Signal<UIRuleGroup | undefined>;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:206](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L206)

根规则组

---

### schema \{#schema\}

```ts
readonly schema: InputSignal<SchemaInfo | undefined>;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:149](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L149)

Schema 信息，包含字段定义

---

### validationChange \{#validationchange\}

```ts
readonly validationChange: OutputEmitterRef<ValidationResult>;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:191](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L191)

验证状态变更事件

---

### validationErrors \{#validationerrors\}

```ts
readonly validationErrors: Signal<ValidationError[]>;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:211](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L211)

验证错误列表

## Accessors

### modelI18n \{#modeli18n\}

#### Get Signature

```ts
get modelI18n(): ModelI18n;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:225](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L225)

##### Returns

[`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md)

---

### t \{#t\}

#### Get Signature

```ts
get t(): (key, params?) => string;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:222](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L222)

##### Returns

(`key`, `params?`) => `string`

## Methods

### addFirstRule() \{#addfirstrule\}

```ts
addFirstRule(): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:285](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L285)

添加第一个规则

#### Returns

`void`

---

### clearAll() \{#clearall\}

```ts
clearAll(): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:300](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L300)

清空所有规则

#### Returns

`void`

---

### ngOnDestroy() \{#ngondestroy\}

```ts
ngOnDestroy(): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:280](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L280)

销毁服务

#### Returns

`void`

#### Implementation of

`OnDestroy.ngOnDestroy`

---

### onAddGroup() \{#onaddgroup\}

```ts
onAddGroup(parentId): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:311](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L311)

添加子组到指定组

#### Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `parentId` | `string` |

#### Returns

`void`

---

### onAddRule() \{#onaddrule\}

```ts
onAddRule(event): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:305](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L305)

添加规则到指定组

#### Parameters

| Parameter        | Type                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------------- |
| `event`          | \{ `parentId`: `string`; `rule`: `Omit`&lt;[`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md), `"id"`&gt;; \} |
| `event.parentId` | `string`                                                                                                            |
| `event.rule`     | `Omit`&lt;[`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md), `"id"`&gt;                                      |

#### Returns

`void`

---

### onKeyDown() \{#onkeydown\}

```ts
onKeyDown(event): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:332](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L332)

键盘快捷键处理

#### Parameters

| Parameter | Type            |
| --------- | --------------- |
| `event`   | `KeyboardEvent` |

#### Returns

`void`

---

### onRemoveItem() \{#onremoveitem\}

```ts
onRemoveItem(id): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:317](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L317)

删除规则或组

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `id`      | `string` |

#### Returns

`void`

---

### onUpdateCombinator() \{#onupdatecombinator\}

```ts
onUpdateCombinator(event): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:327](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L327)

更新组合器

#### Parameters

| Parameter          | Type                                                   |
| ------------------ | ------------------------------------------------------ |
| `event`            | \{ `combinator`: `"and"` \| `"or"`; `id`: `string`; \} |
| `event.combinator` | `"and"` \| `"or"`                                      |
| `event.id`         | `string`                                               |

#### Returns

`void`

---

### onUpdateRule() \{#onupdaterule\}

```ts
onUpdateRule(event): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts:322](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-builder/query-builder.component.ts#L322)

更新规则

#### Parameters

| Parameter       | Type                                                                                                        |
| --------------- | ----------------------------------------------------------------------------------------------------------- |
| `event`         | \{ `id`: `string`; `updates`: `Partial`&lt;[`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md)&gt;; \} |
| `event.id`      | `string`                                                                                                    |
| `event.updates` | `Partial`&lt;[`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md)&gt;                                   |

#### Returns

`void`
