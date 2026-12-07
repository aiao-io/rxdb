# SubqueryBuilderComponent

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:68](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L68)

子查询构建器组件

## Description

用于 EXISTS/NOT EXISTS 操作符的嵌套查询条件。
支持：

- 添加子条件
- 嵌套规则组
- 清空子条件

## Implements

- `OnDestroy`

## Constructors

### Constructor

```ts
new SubqueryBuilderComponent(): SubqueryBuilderComponent;
```

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:114](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L114)

#### Returns

`SubqueryBuilderComponent`

## Properties

### fields \{#fields\}

```ts
readonly fields: InputSignal<FieldMetadata[]>;
```

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:82](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L82)

字段列表

---

### hasRules \{#hasrules\}

```ts
readonly hasRules: Signal<boolean | undefined>;
```

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:102](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L102)

是否有规则

---

### initialQuery \{#initialquery\}

```ts
readonly initialQuery: InputSignal<
  | QueryBuilderRuleGroup<Record<string, unknown>>
  | undefined>;
```

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:85](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L85)

初始查询

---

### maxDepth \{#maxdepth\}

```ts
readonly maxDepth: InputSignal<number>;
```

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:88](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L88)

最大嵌套层级

---

### queryChange \{#querychange\}

```ts
readonly queryChange: OutputEmitterRef<
  | {
  combinator: "and" | "or";
  rules: unknown[];
}
  | undefined>;
```

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:91](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L91)

查询变更事件

---

### rootGroup \{#rootgroup\}

```ts
readonly rootGroup: Signal<UIRuleGroup | undefined>;
```

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:97](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L97)

根规则组

---

### validationChange \{#validationchange\}

```ts
readonly validationChange: OutputEmitterRef<ValidationResult>;
```

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:94](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L94)

验证变更事件

## Accessors

### modelI18n \{#modeli18n\}

#### Get Signature

```ts
get modelI18n(): ModelI18n;
```

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:110](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L110)

##### Returns

[`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md)

---

### t \{#t\}

#### Get Signature

```ts
get t(): (key, params?) => string;
```

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:107](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L107)

##### Returns

(`key`, `params?`) => `string`

## Methods

### handleAddFirstRule() \{#handleaddfirstrule\}

```ts
handleAddFirstRule(): void;
```

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:177](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L177)

添加第一条规则

#### Returns

`void`

---

### handleClear() \{#handleclear\}

```ts
handleClear(): void;
```

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:192](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L192)

清空所有规则

#### Returns

`void`

---

### ngOnDestroy() \{#ngondestroy\}

```ts
ngOnDestroy(): void;
```

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:172](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L172)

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

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:202](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L202)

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

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:197](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L197)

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

### onRemoveItem() \{#onremoveitem\}

```ts
onRemoveItem(id): void;
```

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:207](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L207)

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

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:217](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L217)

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

Defined in: [rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts:212](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/subquery-builder/subquery-builder.component.ts#L212)

更新规则

#### Parameters

| Parameter       | Type                                                                                                        |
| --------------- | ----------------------------------------------------------------------------------------------------------- |
| `event`         | \{ `id`: `string`; `updates`: `Partial`&lt;[`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md)&gt;; \} |
| `event.id`      | `string`                                                                                                    |
| `event.updates` | `Partial`&lt;[`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md)&gt;                                   |

#### Returns

`void`
