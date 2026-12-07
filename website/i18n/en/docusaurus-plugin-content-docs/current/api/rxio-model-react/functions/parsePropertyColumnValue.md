# parsePropertyColumnValue()

```ts
function parsePropertyColumnValue(type, raw): unknown;
```

Defined in: [rxio-model/dist/entity-table/columns/column-utils.d.ts:128](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/columns/column-utils.d.ts#L128)

将 input-editor 输入的字符串值解析回属性原始类型

在 cellChanged 事件处理器中调用此函数，将用户输入转成正确的 JS 类型后再保存。

## Parameters

| Parameter | Type      | Description        |
| --------- | --------- | ------------------ |
| `type`    | `string`  | 属性类型           |
| `raw`     | `unknown` | 编辑器输入的原始值 |

## Returns

`unknown`

解析后的属性值
