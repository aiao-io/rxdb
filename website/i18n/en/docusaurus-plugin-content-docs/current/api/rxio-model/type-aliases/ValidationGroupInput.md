# ValidationGroupInput

```ts
type ValidationGroupInput = object;
```

Defined in: [rxio-model/src/query-builder/services/validation.service.ts:26](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/services/validation.service.ts#L26)

校验规则组输入（宽松递归结构）

## Properties

| Property                                      | Type                                                | Description            | Defined in                                                              |
| --------------------------------------------- | --------------------------------------------------- | ---------------------- | ----------------------------------------------------------------------- |
| <a id="property-combinator"></a> `combinator` | `"and"` \| `"or"`                                   | 逻辑组合符             | packages/rxio-model/src/query-builder/services/validation.service.ts:35 |
| <a id="property-id"></a> `id`                 | `string`                                            | 规则组唯一标识符       | packages/rxio-model/src/query-builder/services/validation.service.ts:30 |
| <a id="property-rules"></a> `rules`           | (`ValidationRuleInput` \| `ValidationGroupInput`)[] | 子规则列表（支持嵌套） | packages/rxio-model/src/query-builder/services/validation.service.ts:40 |
