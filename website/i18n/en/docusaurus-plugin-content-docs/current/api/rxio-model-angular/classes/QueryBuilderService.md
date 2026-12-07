---
sidebar_label: 'QueryBuilderService⟨T⟩'
---

# QueryBuilderService`<T>`

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:49](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L49)

QueryBuilder 核心服务
基于 RxJS 的响应式状态管理

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Constructors

### Constructor

```ts
new QueryBuilderService<T>(options?): QueryBuilderService<T>;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:79](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L79)

#### Parameters

| Parameter  | Type                                                                                                        | Description                                          |
| ---------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `options?` | [`QueryBuilderServiceOptions`](/api/rxio-model-angular/interfaces/QueryBuilderServiceOptions.md)&lt;`T`&gt; | 查询构建器配置（schema / initialQuery / 嵌套上限等） |

#### Returns

`QueryBuilderService`&lt;`T`&gt;

## Properties

### query$ \{#query\}

```ts
readonly query$: Observable<RuleGroup<T>>;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:77](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L77)

RxDB Query 格式的 Observable

---

### rootGroup$ \{#rootgroup\}

```ts
readonly rootGroup$: Observable<QueryBuilderRuleGroup<T>>;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:69](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L69)

根规则组的 Observable

---

### state$ \{#state\}

```ts
readonly state$: Observable<QueryBuilderState<T>>;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:65](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L65)

状态变更的 Observable 流

---

### validation$ \{#validation\}

```ts
readonly validation$: Observable<ValidationResult>;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:73](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L73)

校验结果的 Observable（规则或字段元数据变化都会重算，结论不变时不重复发射）

## Methods

### addGroup() \{#addgroup\}

```ts
addGroup(parentGroupId?, combinator?): string;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:116](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L116)

添加规则组

#### Parameters

| Parameter        | Type               |
| ---------------- | ------------------ |
| `parentGroupId?` | `string` \| `null` |
| `combinator?`    | `"and"` \| `"or"`  |

#### Returns

`string`

---

### addRule() \{#addrule\}

```ts
addRule(parentGroupId?, rule?): string;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:112](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L112)

添加规则

#### Parameters

| Parameter        | Type                                                                                            |
| ---------------- | ----------------------------------------------------------------------------------------------- |
| `parentGroupId?` | `string` \| `null`                                                                              |
| `rule?`          | `Partial`&lt;`Omit`&lt;[`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md), `"id"`&gt;&gt; |

#### Returns

`string`

---

### clear() \{#clear\}

```ts
clear(): void;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:136](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L136)

清空所有规则

#### Returns

`void`

---

### destroy() \{#destroy\}

```ts
destroy(): void;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:140](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L140)

销毁服务

#### Returns

`void`

---

### fromRxDBQuery() \{#fromrxdbquery\}

```ts
fromRxDBQuery(query): void;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:151](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L151)

从 RxDB Query 加载

同时接受 RuleGroup（无 id）和 QueryBuilderRuleGroup（有 id）。
内部会重新分配 id，原始 id 会被忽略。

#### Parameters

| Parameter | Type                                                                                                                                                                                |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `query`   | \| [`QueryBuilderRuleGroup`](/api/rxio-model-angular/interfaces/QueryBuilderRuleGroup.md)&lt;`T`&gt; \| [`RuleGroup`](/api/rxio-model-angular/type-aliases/RuleGroup.md)&lt;`T`&gt; |

#### Returns

`void`

---

### getConfig() \{#getconfig\}

```ts
getConfig(): QueryBuilderConfig<T>;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:87](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L87)

获取当前配置

#### Returns

[`QueryBuilderConfig`](/api/rxio-model-angular/interfaces/QueryBuilderConfig.md)&lt;`T`&gt;

---

### getFields() \{#getfields\}

```ts
getFields(): FieldMetadata[];
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:99](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L99)

获取字段列表

#### Returns

[`FieldMetadata`](/api/rxio-model-angular/interfaces/FieldMetadata.md)[]

---

### getMaxNestingLevel() \{#getmaxnestinglevel\}

```ts
getMaxNestingLevel(): number;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:91](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L91)

获取最大嵌套层级

#### Returns

`number`

---

### getOperatorRegistry() \{#getoperatorregistry\}

```ts
getOperatorRegistry(): OperatorRegistry;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:108](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L108)

获取操作符注册表

#### Returns

[`OperatorRegistry`](/api/rxio-model-angular/classes/OperatorRegistry.md)

---

### getState() \{#getstate\}

```ts
getState(): QueryBuilderState<T>;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:83](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L83)

获取当前状态快照

#### Returns

[`QueryBuilderState`](/api/rxio-model-angular/interfaces/QueryBuilderState.md)&lt;`T`&gt;

---

### isValid() \{#isvalid\}

```ts
isValid(): boolean;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:159](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L159)

检查当前状态是否有效

#### Returns

`boolean`

---

### moveItem() \{#moveitem\}

```ts
moveItem(
   itemId,
   targetGroupId,
   targetIndex
): void;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:132](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L132)

移动规则或组到目标分组的指定位置

#### Parameters

| Parameter       | Type     |
| --------------- | -------- |
| `itemId`        | `string` |
| `targetGroupId` | `string` |
| `targetIndex`   | `number` |

#### Returns

`void`

---

### remove() \{#remove\}

```ts
remove(itemId): void;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:128](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L128)

删除规则或组

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `itemId`  | `string` |

#### Returns

`void`

---

### setFields() \{#setfields\}

```ts
setFields(fields): void;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:104](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L104)

设置字段列表（空列表同样生效：已有规则引用的字段随即按「不存在」校验）。
已订阅的 validation$ 立即按新字段重算；查询本身不变，rootGroup$ / query$ 不发射。

#### Parameters

| Parameter | Type                                                                     |
| --------- | ------------------------------------------------------------------------ |
| `fields`  | [`FieldMetadata`](/api/rxio-model-angular/interfaces/FieldMetadata.md)[] |

#### Returns

`void`

---

### setMaxNestingLevel() \{#setmaxnestinglevel\}

```ts
setMaxNestingLevel(level): void;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:95](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L95)

动态更新最大嵌套层级

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `level`   | `number` |

#### Returns

`void`

---

### toRxDBQuery() \{#torxdbquery\}

```ts
toRxDBQuery(): RuleGroup<T>;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:144](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L144)

获取 RxDB Query 格式

#### Returns

[`RuleGroup`](/api/rxio-model-angular/type-aliases/RuleGroup.md)&lt;`T`&gt;

---

### updateGroupCombinator() \{#updategroupcombinator\}

```ts
updateGroupCombinator(groupId, combinator): void;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:124](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L124)

更新组的组合器

#### Parameters

| Parameter    | Type              |
| ------------ | ----------------- |
| `groupId`    | `string`          |
| `combinator` | `"and"` \| `"or"` |

#### Returns

`void`

---

### updateRule() \{#updaterule\}

```ts
updateRule(ruleId, updates): void;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:120](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L120)

更新规则

#### Parameters

| Parameter | Type                                                                                            |
| --------- | ----------------------------------------------------------------------------------------------- |
| `ruleId`  | `string`                                                                                        |
| `updates` | `Partial`&lt;`Omit`&lt;[`UIRule`](/api/rxio-model-angular/interfaces/UIRule.md), `"id"`&gt;&gt; |

#### Returns

`void`

---

### validate() \{#validate\}

```ts
validate(): ValidationResult;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:155](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L155)

执行校验并返回结果

#### Returns

[`ValidationResult`](/api/rxio-model-angular/interfaces/ValidationResult.md)
