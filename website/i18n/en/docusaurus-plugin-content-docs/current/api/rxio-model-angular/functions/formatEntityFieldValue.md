# formatEntityFieldValue()

```ts
function formatEntityFieldValue(type, value, format?): string;
```

Defined in: [rxio-model/dist/entity-value.utils.d.ts:40](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-value.utils.d.ts#L40)

将字段值格式化为展示用字符串

## Parameters

| Parameter | Type                                                   | Description          |
| --------- | ------------------------------------------------------ | -------------------- |
| `type`    | `string`                                               | 字段类型             |
| `value`   | `unknown`                                              | 字段值               |
| `format?` | [`FieldFormat`](/api/rxio/type-aliases/FieldFormat.md) | 字段语义标注（可选） |

## Returns

`string`

格式化后的字符串

## Remarks

日期按本地格式展示，数组以逗号加空格连接，JSON 类值序列化为 JSON 字符串。
`format` 只影响展示形态：货币/百分比/评分/时长/日期显示模式
