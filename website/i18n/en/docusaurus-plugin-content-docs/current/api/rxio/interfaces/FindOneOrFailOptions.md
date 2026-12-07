---
sidebar_label: 'FindOneOrFailOptions⟨T, U, W⟩'
---

# FindOneOrFailOptions`<T, U, W>`

Defined in: [rxio/src/repository/query-options.interface.ts:35](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/repository/query-options.interface.ts#L35)

FindOneOrFail 查询选项

## Type Parameters

| Type Parameter                                                                                   | Default type                                                                        |
| ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) | [`EntityType`](/api/rxio/type-aliases/EntityType.md)                                |
| <a id="type-parameter-u"></a> `U`                                                                | [`RuleGroup`](/api/rxio/type-aliases/RuleGroup.md)&lt;`InstanceType`&lt;`T`&gt;&gt; |
| <a id="type-parameter-w"></a> `W` _extends_ `string`                                             | `string`                                                                            |

## Properties

### orderBy? \{#orderby\}

```ts
orderBy?: OrderBy<W>[];
```

Defined in: [rxio/src/repository/query-options.interface.ts:41](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/repository/query-options.interface.ts#L41)

---

### where \{#where\}

```ts
where: U;
```

Defined in: [rxio/src/repository/query-options.interface.ts:40](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/repository/query-options.interface.ts#L40)
