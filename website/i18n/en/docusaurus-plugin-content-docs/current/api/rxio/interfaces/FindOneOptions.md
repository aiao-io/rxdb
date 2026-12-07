---
sidebar_label: 'FindOneOptions⟨T, U, W⟩'
---

# FindOneOptions`<T, U, W>`

Defined in: [rxio/src/repository/query-options.interface.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/repository/query-options.interface.ts#L23)

FindOne 查询选项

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

Defined in: [rxio/src/repository/query-options.interface.ts:29](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/repository/query-options.interface.ts#L29)

---

### where \{#where\}

```ts
where: U;
```

Defined in: [rxio/src/repository/query-options.interface.ts:28](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/repository/query-options.interface.ts#L28)
