# isRuleGroup()

```ts
function isRuleGroup<T>(item): item is QueryBuilderRuleGroup<T>;
```

Defined in: [rxio-model/src/query-builder/models/query-builder-state.ts:205](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/models/query-builder-state.ts#L205)

类型守卫：判断是否为规则组

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                                                                                                                                              | Description          |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `item`    | \| [`QueryBuilderRule`](/api/rxio-model/type-aliases/QueryBuilderRule.md)&lt;`T`&gt; \| [`QueryBuilderRuleGroup`](/api/rxio-model/interfaces/QueryBuilderRuleGroup.md)&lt;`T`&gt; | 待判断的规则或规则组 |

## Returns

`item is QueryBuilderRuleGroup<T>`

若为规则组则返回 true，否则返回 false
