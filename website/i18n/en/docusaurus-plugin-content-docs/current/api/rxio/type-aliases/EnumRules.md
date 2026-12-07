---
sidebar_label: 'EnumRules⟨T, K, VT⟩'
---

# EnumRules`<T, K, VT>`

```ts
type EnumRules<T, K, VT> = RuleOperatorNullable<T, K> | RuleEqualNullable<T, K, VT> | RuleIn<T, K, VT>;
```

Defined in: [rxio/src/repository/query.interface.ts:266](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/repository/query.interface.ts#L266)

枚举
枚举类型查询规则
支持：等于、不等于、为空、不为空、in、notIn

## Type Parameters

| Type Parameter                                                     | Default type           |
| ------------------------------------------------------------------ | ---------------------- |
| <a id="type-parameter-t"></a> `T`                                  | -                      |
| <a id="type-parameter-k"></a> `K` _extends_ `StringKey`&lt;`T`&gt; | `StringKey`&lt;`T`&gt; |
| <a id="type-parameter-vt"></a> `VT`                                | `T`\[`K`\]             |
