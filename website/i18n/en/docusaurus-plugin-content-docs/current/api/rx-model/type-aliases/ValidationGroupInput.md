# ValidationGroupInput

```ts
type ValidationGroupInput = object;
```

Defined in: [packages/rx-model/src/query-builder/services/validation.service.ts:26](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/services/validation.service.ts#L26)

校验规则组输入（宽松递归结构）

## Properties

| Property                                      | Type                                                | Description            | Defined in                                                                                                                                                                                                                    |
| --------------------------------------------- | --------------------------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="property-combinator"></a> `combinator` | `"and"` \| `"or"`                                   | 逻辑组合符             | [packages/rx-model/src/query-builder/services/validation.service.ts:35](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/services/validation.service.ts#L35) |
| <a id="property-id"></a> `id`                 | `string`                                            | 规则组唯一标识符       | [packages/rx-model/src/query-builder/services/validation.service.ts:30](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/services/validation.service.ts#L30) |
| <a id="property-rules"></a> `rules`           | (`ValidationRuleInput` \| `ValidationGroupInput`)[] | 子规则列表（支持嵌套） | [packages/rx-model/src/query-builder/services/validation.service.ts:40](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/services/validation.service.ts#L40) |
