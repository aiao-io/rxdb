# isRule()

```ts
function isRule<T>(item): item is QueryBuilderRule<T>;
```

Defined in: [rx-model/dist/query-builder/models/query-builder-state.d.ts:183](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/models/query-builder-state.d.ts#L183)

类型守卫：判断是否为规则

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                                                                                                                                                          | Description          |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `item`    | \| [`QueryBuilderRule`](/api/rx-model-angular/type-aliases/QueryBuilderRule.md)&lt;`T`&gt; \| [`QueryBuilderRuleGroup`](/api/rx-model-angular/interfaces/QueryBuilderRuleGroup.md)&lt;`T`&gt; | 待判断的规则或规则组 |

## Returns

`item is QueryBuilderRule<T>`

若为规则则返回 true，否则返回 false
