# getOperatorsForType()

```ts
function getOperatorsForType(type, operators?): OperatorDefinition[];
```

Defined in: [rxio-model/src/query-builder/models/operator.interface.ts:210](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/models/operator.interface.ts#L210)

根据字段类型获取适用的操作符

## Parameters

| Parameter    | Type                                                                       | Default value       | Description                                            |
| ------------ | -------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------ |
| `type`       | [`PropertyType`](/api/rxio-model/type-aliases/PropertyType.md)             | `undefined`         | 字段类型                                               |
| `operators?` | [`OperatorDefinition`](/api/rxio-model/interfaces/OperatorDefinition.md)[] | `DEFAULT_OPERATORS` | 操作符定义列表（默认使用内置操作符 DEFAULT_OPERATORS） |

## Returns

[`OperatorDefinition`](/api/rxio-model/interfaces/OperatorDefinition.md)[]

适用于该字段类型的操作符数组
