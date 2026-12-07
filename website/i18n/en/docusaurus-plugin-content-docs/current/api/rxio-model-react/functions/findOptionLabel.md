# findOptionLabel()

```ts
function findOptionLabel(options, selected, placeholder): string;
```

Defined in: [rxio-model/dist/query-builder/utils/popover-position.d.ts:32](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/utils/popover-position.d.ts#L32)

在弹出层选项列表中查找匹配项的 label。

## Parameters

| Parameter     | Type                | Description                                  |
| ------------- | ------------------- | -------------------------------------------- |
| `options`     | readonly `object`[] | 选项列表（value 为选中值、label 为显示文本） |
| `selected`    | `string`            | 当前选中的 value                             |
| `placeholder` | `string`            | 未找到匹配项时返回的占位文本                 |

## Returns

`string`

匹配项的 label；未找到时返回 placeholder
