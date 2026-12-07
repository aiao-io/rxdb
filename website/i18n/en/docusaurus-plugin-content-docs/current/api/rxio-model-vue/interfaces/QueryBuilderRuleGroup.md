---
sidebar_label: 'QueryBuilderRuleGroup⟨T⟩'
---

# QueryBuilderRuleGroup`<T>`

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:73](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L73)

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

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:81](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L81)

逻辑组合符

---

### id \{#id\}

```ts
id: string;
```

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:77](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L77)

规则组唯一标识符

---

### rules \{#rules\}

```ts
rules: (
  | QueryBuilderRuleGroup<T>
  | QueryBuilderRule<T>)[];
```

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:85](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L85)

子规则列表（支持嵌套）
