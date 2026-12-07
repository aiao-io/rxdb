# parseEntityFieldValue()

```ts
function parseEntityFieldValue(type, raw): unknown;
```

Defined in: [rxio-model/src/entity-value.utils.ts:112](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-value.utils.ts#L112)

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
