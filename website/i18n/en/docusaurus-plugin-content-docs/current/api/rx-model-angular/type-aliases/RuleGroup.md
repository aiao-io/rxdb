---
sidebar_label: 'RuleGroup⟨T, K, RT⟩'
---

# RuleGroup`<T, K, RT>`

```ts
type RuleGroup<T, K, RT> = RuleGroupBase<T, K, RT>;
```

Defined in: [rx/dist/repository/query.interface.d.ts:88](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/dist/repository/query.interface.d.ts#L88)

查询规则组（自动计算类型）

## Type Parameters

| Type Parameter                                                     | Default type                                                         |
| ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T`                                  | [`EntityData`](/api/rx/type-aliases/EntityData.md)                   |
| <a id="type-parameter-k"></a> `K` _extends_ `StringKey`&lt;`T`&gt; | `StringKey`&lt;`T`&gt;                                               |
| <a id="type-parameter-rt"></a> `RT`                                | [`Rule`](/api/rx-model-angular/type-aliases/Rule.md)&lt;`T`, `K`&gt; |
