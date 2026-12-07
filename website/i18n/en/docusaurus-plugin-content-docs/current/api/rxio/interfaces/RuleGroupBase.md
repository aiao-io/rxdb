---
sidebar_label: 'RuleGroupBase⟨T, K, RT⟩'
---

# RuleGroupBase`<T, K, RT>`

Defined in: [rxio/src/repository/query.interface.ts:123](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/repository/query.interface.ts#L123)

查询规则组（基础）
用于生成的类型文件，可以组合出更多复杂的类型

## Type Parameters

| Type Parameter                      |
| ----------------------------------- |
| <a id="type-parameter-t"></a> `T`   |
| <a id="type-parameter-k"></a> `K`   |
| <a id="type-parameter-rt"></a> `RT` |

## Properties

### combinator \{#combinator\}

```ts
combinator: 'and' | 'or';
```

Defined in: [rxio/src/repository/query.interface.ts:124](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/repository/query.interface.ts#L124)

---

### rules \{#rules\}

```ts
rules: (RuleGroupBase<T, K, RT> | RT)[];
```

Defined in: [rxio/src/repository/query.interface.ts:125](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/repository/query.interface.ts#L125)
