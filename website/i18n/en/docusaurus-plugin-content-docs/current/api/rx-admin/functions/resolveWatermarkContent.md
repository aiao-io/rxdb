# resolveWatermarkContent()

```ts
function resolveWatermarkContent(content, fallback): string;
```

Defined in: [widgets/watermark.ts:30](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/widgets/watermark.ts#L30)

水印文案：显式内容优先，空白则使用宿主提供的默认文案。

## Parameters

| Parameter  | Type     | Description                  |
| ---------- | -------- | ---------------------------- |
| `content`  | `string` | 偏好里的水印内容。           |
| `fallback` | `string` | 默认文案（用户名、应用名）。 |

## Returns

`string`

最终文案，可能为空串。
