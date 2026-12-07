---
sidebar_label: 'QueryBuilderRuleGroup⟨T⟩'
---

# QueryBuilderRuleGroup`<T>`

Defined in: [rxio-model/src/query-builder/models/query-builder-state.ts:81](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/models/query-builder-state.ts#L81)

规则组（复用 RxDB RuleGroup 类型 + UI 元数据）

## Type Parameters

| Type Parameter                    | Default type                        | Description |
| --------------------------------- | ----------------------------------- | ----------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; | 实体类型    |

## Properties

### combinator \{#combinator\}

```ts
combinator: 'and' | 'or';
```

Defined in: [rxio-model/src/query-builder/models/query-builder-state.ts:90](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/models/query-builder-state.ts#L90)

逻辑组合符

---

### id \{#id\}

```ts
id: string;
```

Defined in: [rxio-model/src/query-builder/models/query-builder-state.ts:85](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/models/query-builder-state.ts#L85)

规则组唯一标识符

---

### rules \{#rules\}

```ts
rules: (
  | QueryBuilderRuleGroup<T>
  | QueryBuilderRule<T>)[];
```

Defined in: [rxio-model/src/query-builder/models/query-builder-state.ts:95](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/models/query-builder-state.ts#L95)

子规则列表（支持嵌套）
