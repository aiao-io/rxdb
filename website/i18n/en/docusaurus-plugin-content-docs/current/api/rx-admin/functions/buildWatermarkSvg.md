# buildWatermarkSvg()

```ts
function buildWatermarkSvg(content, options?): string;
```

Defined in: [packages/rx-admin/src/widgets/watermark.ts:41](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/widgets/watermark.ts#L41)

生成一个平铺单元的 SVG（内嵌旋转文本）。纯函数，不触碰 DOM；文本经 XML 转义。

## Parameters

| Parameter  | Type                                                               | Default value               | Description |
| ---------- | ------------------------------------------------------------------ | --------------------------- | ----------- |
| `content`  | `string`                                                           | `undefined`                 | 水印文案。  |
| `options?` | [`WatermarkOptions`](/api/rx-admin/interfaces/WatermarkOptions.md) | `DEFAULT_WATERMARK_OPTIONS` | 单元参数。  |

## Returns

`string`

SVG 文本。
