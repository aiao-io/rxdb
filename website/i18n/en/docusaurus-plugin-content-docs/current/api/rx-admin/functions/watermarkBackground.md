# watermarkBackground()

```ts
function watermarkBackground(content): string;
```

Defined in: [packages/rx-admin/src/widgets/watermark.ts:57](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/widgets/watermark.ts#L57)

生成可直接用作 `background-image` 的 CSS `url(...)`。

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `content` | `string` | 水印文案。  |

## Returns

`string`

CSS 值；文案为空返回空串。
