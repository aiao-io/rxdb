# buildWatermarkSvg()

```ts
function buildWatermarkSvg(content, options?): string;
```

Defined in: [widgets/watermark.ts:41](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/widgets/watermark.ts#L41)

生成一个平铺单元的 SVG（内嵌旋转文本）。纯函数，不触碰 DOM；文本经 XML 转义。

## Parameters

| Parameter  | Type                                                                 | Default value               | Description |
| ---------- | -------------------------------------------------------------------- | --------------------------- | ----------- |
| `content`  | `string`                                                             | `undefined`                 | 水印文案。  |
| `options?` | [`WatermarkOptions`](/api/rxio-admin/interfaces/WatermarkOptions.md) | `DEFAULT_WATERMARK_OPTIONS` | 单元参数。  |

## Returns

`string`

SVG 文本。
