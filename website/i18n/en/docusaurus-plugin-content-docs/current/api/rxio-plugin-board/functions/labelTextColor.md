# labelTextColor()

```ts
function labelTextColor(color): '#000000' | '#ffffff';
```

Defined in: [rxio-plugin-board/src/label-text-color.ts:34](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/label-text-color.ts#L34)

按标签底色选择文字色（黑或白）。

## Parameters

| Parameter | Type     | Description                   |
| --------- | -------- | ----------------------------- |
| `color`   | `string` | 标签颜色，`#rgb` 或 `#rrggbb` |

## Returns

`"#000000"` \| `"#ffffff"`

`#000000`（浅底黑字）或 `#ffffff`（深底白字）

## Throws

颜色格式不合法时（`invalid_color`）
