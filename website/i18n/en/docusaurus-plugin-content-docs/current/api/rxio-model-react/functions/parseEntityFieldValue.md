# parseEntityFieldValue()

```ts
function parseEntityFieldValue(type, raw): unknown;
```

Defined in: [rxio-model/dist/entity-value.utils.d.ts:20](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-value.utils.d.ts#L20)

将原始值解析为指定字段类型的目标值

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `type`    | `string`  | 字段类型    |
| `raw`     | `unknown` | 原始值      |

## Returns

`unknown`

解析后的值

## Remarks

空值（null / undefined / 空字符串）统一返回 null，未识别的类型原样返回
