# watermarkBackground()

```ts
function watermarkBackground(content): string;
```

Defined in: [widgets/watermark.ts:57](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/widgets/watermark.ts#L57)

生成可直接用作 `background-image` 的 CSS `url(...)`。

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `content` | `string` | 水印文案。  |

## Returns

`string`

CSS 值；文案为空返回空串。
