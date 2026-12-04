# watermarkBackground()

```ts
function watermarkBackground(content): string;
```

Defined in: [widgets/watermark.ts:57](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/widgets/watermark.ts#L57)

生成可直接用作 `background-image` 的 CSS `url(...)`。

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `content` | `string` | 水印文案。  |

## Returns

`string`

CSS 值；文案为空返回空串。
