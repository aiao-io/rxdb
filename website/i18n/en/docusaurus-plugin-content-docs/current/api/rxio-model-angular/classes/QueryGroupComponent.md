# QueryGroupComponent

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:310](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L310)

查询规则组组件（递归）

## Description

显示一组查询规则，支持：

- AND/OR 切换（Teable 风格：行内 conjunction 前缀）
- 添加规则/子组
- 删除组
- 递归嵌套显示

## Constructors

### Constructor

```ts
new QueryGroupComponent(): QueryGroupComponent;
```

#### Returns

`QueryGroupComponent`

## Properties

### addGroup \{#addgroup\}

```ts
readonly addGroup: OutputEmitterRef<string>;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:323](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L323)

---

### addRule \{#addrule\}

```ts
readonly addRule: OutputEmitterRef<{
  parentId: string;
  rule: Omit<UIRule, "id">;
}>;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:322](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L322)

---

### allowCollapse \{#allowcollapse\}

```ts
readonly allowCollapse: InputSignal<boolean>;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:320](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L320)

是否允许展开/收起组（默认开启）

---

### canAddGroup \{#canaddgroup\}

```ts
readonly canAddGroup: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:332](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L332)

是否可以添加子组（未达到最大深度）

---

### collapsed \{#collapsed\}

```ts
readonly collapsed: WritableSignal<boolean>;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:329](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L329)

当前组是否已折叠

---

### depth \{#depth\}

```ts
readonly depth: InputSignal<number>;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:316](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L316)

---

### dragDropHandler \{#dragdrophandler\}

```ts
readonly dragDropHandler: InputSignal<QueryDragDropHandler | undefined>;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:318](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L318)

---

### errors \{#errors\}

```ts
readonly errors: InputSignal<ValidationError[]>;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:315](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L315)

---

### fields \{#fields\}

```ts
readonly fields: InputSignal<FieldMetadata[]>;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:314](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L314)

---

### group \{#group\}

```ts
readonly group: InputSignal<UIRuleGroup>;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:313](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L313)

---

### maxDepth \{#maxdepth\}

```ts
readonly maxDepth: InputSignal<number>;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:317](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L317)

---

### nestingLimitHint \{#nestinglimithint\}

```ts
readonly nestingLimitHint: Signal<string>;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:335](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L335)

达到嵌套上限时展示给用户的原因（AC 要求「超过提示」，不能静默）

---

### removeItem \{#removeitem\}

```ts
readonly removeItem: OutputEmitterRef<string>;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:324](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L324)

---

### updateCombinator \{#updatecombinator\}

```ts
readonly updateCombinator: OutputEmitterRef<{
  combinator: "and" | "or";
  id: string;
}>;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:326](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L326)

---

### updateRule \{#updaterule\}

```ts
readonly updateRule: OutputEmitterRef<{
  id: string;
  updates: Partial<UIRule>;
}>;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:325](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L325)

## Accessors

### modelI18n \{#modeli18n\}

#### Get Signature

```ts
get modelI18n(): ModelI18n;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:341](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L341)

##### Returns

[`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md)

---

### t \{#t\}

#### Get Signature

```ts
get t(): (key, params?) => string;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:338](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L338)

切换折叠状态

##### Returns

(`key`, `params?`) => `string`

## Methods

### asRule() \{#asrule\}

```ts
asRule(item): UIRule;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:407](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L407)

类型转换：转为规则

#### Parameters

| Parameter | Type                                                                                                                              |
| --------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `item`    | \| [`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md) \| [`UIRuleGroup`](/api/rxio-model-angular/interfaces/UIRuleGroup.md) |

#### Returns

[`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md)

---

### asRuleGroup() \{#asrulegroup\}

```ts
asRuleGroup(item): UIRuleGroup;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:402](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L402)

类型转换：转为规则组

#### Parameters

| Parameter | Type                                                                                                                              |
| --------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `item`    | \| [`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md) \| [`UIRuleGroup`](/api/rxio-model-angular/interfaces/UIRuleGroup.md) |

#### Returns

[`UIRuleGroup`](/api/rxio-model-angular/interfaces/UIRuleGroup.md)

---

### isDragging() \{#isdragging\}

```ts
isDragging(itemId): boolean;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:416](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L416)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `itemId`  | `string` |

#### Returns

`boolean`

---

### isDropInvalid() \{#isdropinvalid\}

```ts
isDropInvalid(itemId): boolean;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:425](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L425)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `itemId`  | `string` |

#### Returns

`boolean`

---

### isDropTarget() \{#isdroptarget\}

```ts
isDropTarget(itemId, mode): boolean;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:420](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L420)

#### Parameters

| Parameter | Type                                                                     |
| --------- | ------------------------------------------------------------------------ |
| `itemId`  | `string`                                                                 |
| `mode`    | [`QueryDropMode`](/api/rxio-model-angular/type-aliases/QueryDropMode.md) |

#### Returns

`boolean`

---

### isRuleGroup() \{#isrulegroup\}

```ts
isRuleGroup(item): item is UIRuleGroup;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:397](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L397)

类型守卫：是否为规则组

#### Parameters

| Parameter | Type                                                                                                                              |
| --------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `item`    | \| [`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md) \| [`UIRuleGroup`](/api/rxio-model-angular/interfaces/UIRuleGroup.md) |

#### Returns

`item is UIRuleGroup`

---

### onAddGroup() \{#onaddgroup\}

```ts
onAddGroup(): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:375](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L375)

添加子组

#### Returns

`void`

---

### onAddRule() \{#onaddrule\}

```ts
onAddRule(): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:357](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L357)

添加规则

#### Returns

`void`

---

### onItemDragEnd() \{#onitemdragend\}

```ts
onItemDragEnd(): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:496](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L496)

#### Returns

`void`

---

### onItemDragLeave() \{#onitemdragleave\}

```ts
onItemDragLeave(event): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:457](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L457)

#### Parameters

| Parameter | Type        |
| --------- | ----------- |
| `event`   | `DragEvent` |

#### Returns

`void`

---

### onItemDragOver() \{#onitemdragover\}

```ts
onItemDragOver(
   event,
   item,
   index,
   isGroup
): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:444](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L444)

#### Parameters

| Parameter | Type                                                                                                                              |
| --------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `event`   | `DragEvent`                                                                                                                       |
| `item`    | \| [`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md) \| [`UIRuleGroup`](/api/rxio-model-angular/interfaces/UIRuleGroup.md) |
| `index`   | `number`                                                                                                                          |
| `isGroup` | `boolean`                                                                                                                         |

#### Returns

`void`

---

### onItemDragStart() \{#onitemdragstart\}

```ts
onItemDragStart(event, item): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:430](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L430)

#### Parameters

| Parameter | Type                                                                                                                              |
| --------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `event`   | `DragEvent`                                                                                                                       |
| `item`    | \| [`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md) \| [`UIRuleGroup`](/api/rxio-model-angular/interfaces/UIRuleGroup.md) |

#### Returns

`void`

---

### onItemDrop() \{#onitemdrop\}

```ts
onItemDrop(
   event,
   targetItem,
   targetIndex,
   isGroup
): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:465](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L465)

#### Parameters

| Parameter     | Type                                                                                                                              |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `event`       | `DragEvent`                                                                                                                       |
| `targetItem`  | \| [`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md) \| [`UIRuleGroup`](/api/rxio-model-angular/interfaces/UIRuleGroup.md) |
| `targetIndex` | `number`                                                                                                                          |
| `isGroup`     | `boolean`                                                                                                                         |

#### Returns

`void`

---

### onRemove() \{#onremove\}

```ts
onRemove(): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:382](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L382)

删除此组

#### Returns

`void`

---

### onRuleRemove() \{#onruleremove\}

```ts
onRuleRemove(id): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:392](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L392)

删除规则

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `id`      | `string` |

#### Returns

`void`

---

### onRuleUpdate() \{#onruleupdate\}

```ts
onRuleUpdate(event): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:387](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L387)

规则更新

#### Parameters

| Parameter       | Type                                                                                                        |
| --------------- | ----------------------------------------------------------------------------------------------------------- |
| `event`         | \{ `id`: `string`; `updates`: `Partial`&lt;[`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md)&gt;; \} |
| `event.id`      | `string`                                                                                                    |
| `event.updates` | `Partial`&lt;[`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md)&gt;                                   |

#### Returns

`void`

---

### toggleCollapse() \{#togglecollapse\}

```ts
toggleCollapse(): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:345](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L345)

#### Returns

`void`

---

### toggleCombinator() \{#togglecombinator\}

```ts
toggleCombinator(combinator): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:350](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L350)

切换组合器

#### Parameters

| Parameter    | Type              |
| ------------ | ----------------- |
| `combinator` | `"and"` \| `"or"` |

#### Returns

`void`

---

### trackByItem() \{#trackbyitem\}

```ts
trackByItem(item): string;
```

Defined in: [rxio-model-angular/src/query-builder/query-group/query-group.component.ts:412](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/query-builder/query-group/query-group.component.ts#L412)

追踪函数

#### Parameters

| Parameter | Type                                                                                                                              |
| --------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `item`    | \| [`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md) \| [`UIRuleGroup`](/api/rxio-model-angular/interfaces/UIRuleGroup.md) |

#### Returns

`string`
