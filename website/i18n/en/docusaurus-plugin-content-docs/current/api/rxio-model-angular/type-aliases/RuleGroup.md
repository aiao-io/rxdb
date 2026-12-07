---
sidebar_label: 'RuleGroup⟨T, K, RT⟩'
---

# RuleGroup`<T, K, RT>`

```ts
type RuleGroup<T, K, RT> = RuleGroupBase<T, K, RT>;
```

Defined in: [rxio/dist/repository/query.interface.d.ts:88](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/repository/query.interface.d.ts#L88)

查询规则组（自动计算类型）

## Type Parameters

| Type Parameter                                                     | Default type                                                           |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T`                                  | [`EntityData`](/api/rxio/type-aliases/EntityData.md)                   |
| <a id="type-parameter-k"></a> `K` _extends_ `StringKey`&lt;`T`&gt; | `StringKey`&lt;`T`&gt;                                                 |
| <a id="type-parameter-rt"></a> `RT`                                | [`Rule`](/api/rxio-model-angular/type-aliases/Rule.md)&lt;`T`, `K`&gt; |
