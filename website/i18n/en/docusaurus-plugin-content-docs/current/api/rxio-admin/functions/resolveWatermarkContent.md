# resolveWatermarkContent()

```ts
function resolveWatermarkContent(content, fallback): string;
```

Defined in: [widgets/watermark.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/widgets/watermark.ts#L30)

水印文案：显式内容优先，空白则使用宿主提供的默认文案。

## Parameters

| Parameter  | Type     | Description                  |
| ---------- | -------- | ---------------------------- |
| `content`  | `string` | 偏好里的水印内容。           |
| `fallback` | `string` | 默认文案（用户名、应用名）。 |

## Returns

`string`

最终文案，可能为空串。
