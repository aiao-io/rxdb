# isRule()

```ts
function isRule<T>(item): item is QueryBuilderRule<T>;
```

Defined in: [rxio-model/dist/query-builder/models/query-builder-state.d.ts:183](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/query-builder-state.d.ts#L183)

类型守卫：判断是否为规则

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                                                                                                                                                              | Description          |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `item`    | \| [`QueryBuilderRule`](/api/rxio-model-angular/type-aliases/QueryBuilderRule.md)&lt;`T`&gt; \| [`QueryBuilderRuleGroup`](/api/rxio-model-angular/interfaces/QueryBuilderRuleGroup.md)&lt;`T`&gt; | 待判断的规则或规则组 |

## Returns

`item is QueryBuilderRule<T>`

若为规则则返回 true，否则返回 false
